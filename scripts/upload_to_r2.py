"""
Procreate 작품 WebP → Cloudflare R2 업로드 스크립트

사전 준비:
    pip install boto3 Pillow python-dotenv

사용법:
    # .env.local 또는 환경변수에 R2 설정 후:
    python scripts/upload_to_r2.py
    python scripts/upload_to_r2.py --dry-run   # 실제 업로드 없이 목록만 출력
    python scripts/upload_to_r2.py --format mp4  # WebP 대신 MP4 업로드
"""

import os
import re
import sys
import json
import sqlite3
import argparse
import mimetypes
from pathlib import Path
from datetime import datetime

try:
    import boto3
    from botocore.config import Config
except ImportError:
    sys.exit("boto3가 필요합니다: pip install boto3")

try:
    from dotenv import load_dotenv
    load_dotenv(".env.local")
    load_dotenv(".env")
except ImportError:
    pass

BACKUP_DIR = Path(r"C:\Users\neuez\Apple\MobileSync\Backup\00008112-001A21DA1E3BC01E")
MANIFEST_DB = BACKUP_DIR / "Manifest.db"
DOMAIN = "AppDomain-au.com.savageinteractive.procreate"


def get_r2_client():
    account_id = os.environ["R2_ACCOUNT_ID"]
    return boto3.client(
        "s3",
        endpoint_url=f"https://{account_id}.r2.cloudflarestorage.com",
        aws_access_key_id=os.environ["R2_ACCESS_KEY_ID"],
        aws_secret_access_key=os.environ["R2_SECRET_ACCESS_KEY"],
        config=Config(signature_version="s3v4"),
        region_name="auto",
    )


def get_backup_file_path(file_id: str) -> Path:
    return BACKUP_DIR / file_id[:2] / file_id


def get_thumbnail_paths(conn) -> dict[str, str]:
    """uuid → thumbnail fileID 매핑"""
    c = conn.cursor()
    c.execute("""
        SELECT fileID, relativePath FROM Files
        WHERE domain = ? AND flags = 1
          AND relativePath LIKE '%/QuickLook/Thumbnail.png'
    """, (DOMAIN,))
    pattern = re.compile(r"Library/Application Support/([^/]+)/QuickLook/Thumbnail\.png")
    result = {}
    for file_id, rel_path in c.fetchall():
        m = pattern.match(rel_path)
        if m:
            result[m.group(1)] = file_id
    return result


def build_manifest(artworks: list[dict], r2_public_url: str) -> dict:
    return {
        "artworks": artworks,
        "updatedAt": datetime.utcnow().isoformat() + "Z",
    }


def upload_file(client, bucket: str, key: str, path: Path, content_type: str, dry_run: bool):
    if dry_run:
        size_kb = path.stat().st_size // 1024
        print(f"  [DRY] s3://{bucket}/{key} ({size_kb} KB)")
        return
    client.upload_file(
        str(path),
        bucket,
        key,
        ExtraArgs={"ContentType": content_type, "CacheControl": "public, max-age=31536000"},
    )
    print(f"  OK {key}")


def main():
    parser = argparse.ArgumentParser(description="Procreate 작품을 R2에 업로드합니다")
    parser.add_argument("--format", choices=["webp", "mp4", "gif"], default="webp")
    parser.add_argument("--input-dir", default=None, help="WebP/MP4 파일 폴더 (기본: output/procreate_{format})")
    parser.add_argument("--dry-run", action="store_true", help="실제 업로드 없이 목록만 출력")
    args = parser.parse_args()

    fmt = args.format
    input_dir = Path(args.input_dir or f"output/procreate_{fmt}")

    if not input_dir.exists():
        sys.exit(f"입력 폴더가 없습니다: {input_dir}\n먼저 extract_procreate_gif.py --format {fmt} 를 실행하세요.")

    bucket = os.environ.get("R2_BUCKET_NAME", "leehyunartgallery")
    r2_public_url = os.environ.get("NEXT_PUBLIC_R2_PUBLIC_URL", "").rstrip("/")

    if not args.dry_run:
        if not all([os.environ.get(k) for k in ["R2_ACCOUNT_ID", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY"]]):
            sys.exit(".env.local에 R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY를 설정하세요.")
        client = get_r2_client()
    else:
        client = None

    conn = sqlite3.connect(str(MANIFEST_DB))
    thumbnails = get_thumbnail_paths(conn)
    conn.close()

    artwork_files = sorted(input_dir.glob(f"*.{fmt}"))
    print(f"발견된 {fmt.upper()} 파일: {len(artwork_files)}개\n")

    content_types = {"webp": "image/webp", "mp4": "video/mp4", "gif": "image/gif"}
    artworks = []
    uploaded = skipped = 0

    for f in artwork_files:
        uuid = f.stem
        print(f"[{uuid[:8]}...]")

        # 작품 파일 업로드
        artwork_key = f"artworks/{uuid}.{fmt}"
        if not args.dry_run and client:
            upload_file(client, bucket, artwork_key, f, content_types[fmt], False)
        else:
            upload_file(client, bucket, artwork_key, f, content_types[fmt], True)

        # 썸네일 업로드 (백업에서 QuickLook 이미지 사용)
        thumb_url = f"{r2_public_url}/thumbnails/{uuid}.jpg" if r2_public_url else ""
        thumb_file_id = thumbnails.get(uuid)
        if thumb_file_id:
            thumb_src = get_backup_file_path(thumb_file_id)
            if thumb_src.exists():
                thumb_key = f"thumbnails/{uuid}.jpg"
                if not args.dry_run and client:
                    upload_file(client, bucket, thumb_key, thumb_src, "image/png", False)
                else:
                    upload_file(client, bucket, thumb_key, thumb_src, "image/png", True)

        artworks.append({
            "id": uuid,
            "title": f"작품 {uuid[:6]}",  # manifest에서 수동 편집 가능
            "url": f"{r2_public_url}/artworks/{uuid}.{fmt}" if r2_public_url else f"/artworks/{uuid}.{fmt}",
            "thumbnailUrl": thumb_url or f"{r2_public_url}/artworks/{uuid}.{fmt}",
            "category": "기타",  # manifest에서 수동 편집 가능
            "tags": [],
            "createdAt": datetime.utcnow().date().isoformat(),
        })
        uploaded += 1

    # manifest.json 업로드
    manifest = build_manifest(artworks, r2_public_url)
    manifest_path = input_dir / "manifest.json"
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2))
    print(f"\nmanifest.json 생성 → {manifest_path}")

    if not args.dry_run and client:
        client.put_object(
            Bucket=bucket,
            Key="manifest.json",
            Body=json.dumps(manifest, ensure_ascii=False).encode(),
            ContentType="application/json",
            CacheControl="public, max-age=300",
        )
        print("manifest.json R2 업로드 완료")

    print(f"\n완료: {uploaded}개 업로드, {skipped}개 건너뜀")
    print("\n다음 단계:")
    print(f"  1. {manifest_path} 열어서 각 작품의 title, category, tags 수정")
    print(f"  2. python scripts/upload_to_r2.py 재실행으로 manifest 갱신")


if __name__ == "__main__":
    main()
