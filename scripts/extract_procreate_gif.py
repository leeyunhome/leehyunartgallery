"""
Procreate 타임랩스 → GIF 변환 스크립트

백업에서 각 Procreate 작품의 타임랩스 MP4 세그먼트를 추출하고
ffmpeg로 이어붙인 뒤 GIF로 변환합니다.

사용법:
    python extract_procreate_gif.py
    python extract_procreate_gif.py --output D:/output --fps 10 --width 480
    python extract_procreate_gif.py --list-only        # 변환 없이 목록만 출력
    python extract_procreate_gif.py --limit 5          # 처음 5개만 변환
"""

import os
import re
import sys
import shutil
import sqlite3
import argparse
import subprocess
import tempfile
from pathlib import Path

BACKUP_DIR = Path(r"C:\Users\neuez\Apple\MobileSync\Backup\00008112-001A21DA1E3BC01E")
MANIFEST_DB = BACKUP_DIR / "Manifest.db"
DOMAIN = "AppDomain-au.com.savageinteractive.procreate"


def get_backup_file_path(file_id: str) -> Path:
    return BACKUP_DIR / file_id[:2] / file_id


def get_artworks(conn) -> dict[str, list[tuple[int, str, str]]]:
    """artwork UUID별로 세그먼트 목록을 반환. {uuid: [(segment_num, fileID, path), ...]}"""
    c = conn.cursor()
    c.execute("""
        SELECT fileID, relativePath
        FROM Files
        WHERE domain = ?
          AND flags = 1
          AND relativePath LIKE '%/video/segments/segment-%.mp4'
        ORDER BY relativePath
    """, (DOMAIN,))

    artworks: dict[str, list] = {}
    pattern = re.compile(r"Library/Application Support/([^/]+)/video/segments/segment-(\d+)\.mp4")

    for file_id, rel_path in c.fetchall():
        m = pattern.match(rel_path)
        if not m:
            continue
        uuid = m.group(1)
        seg_num = int(m.group(2))
        artworks.setdefault(uuid, []).append((seg_num, file_id, rel_path))

    for uuid in artworks:
        artworks[uuid].sort(key=lambda x: x[0])

    return artworks


def get_thumbnail_name(conn, uuid: str) -> str | None:
    """QuickLook 썸네일이 있으면 해당 이름 반환 (작품명 힌트용)"""
    c = conn.cursor()
    c.execute("""
        SELECT fileID FROM Files
        WHERE domain = ?
          AND flags = 1
          AND relativePath = ?
        LIMIT 1
    """, (DOMAIN, f"Library/Application Support/{uuid}/QuickLook/Thumbnail.png"))
    row = c.fetchone()
    return row[0] if row else None


def convert_to_gif(segments: list[tuple[int, str, str]], output_path: Path,
                   fps: int = 15, width: int = 640) -> bool:
    """세그먼트 mp4들을 이어붙여 GIF로 변환. 성공하면 True."""
    with tempfile.TemporaryDirectory() as tmpdir:
        tmpdir = Path(tmpdir)

        # 존재하는 세그먼트만 필터링
        valid = []
        for seg_num, file_id, rel_path in segments:
            src = get_backup_file_path(file_id)
            if src.exists():
                valid.append((seg_num, src))

        if not valid:
            print("  [SKIP] 세그먼트 파일 없음")
            return False

        # concat 목록 파일 생성
        concat_list = tmpdir / "concat.txt"
        with open(concat_list, "w") as f:
            for _, src in valid:
                f.write(f"file '{src}'\n")

        # ffmpeg: concat → GIF (팔레트 2-pass)
        palette = tmpdir / "palette.png"
        merged = tmpdir / "merged.mp4"

        # 1단계: 세그먼트 이어붙이기
        r = subprocess.run([
            "ffmpeg", "-y", "-f", "concat", "-safe", "0",
            "-i", str(concat_list),
            "-c", "copy", str(merged)
        ], capture_output=True)
        if r.returncode != 0:
            print(f"  [ERROR] concat 실패: {r.stderr.decode(errors='replace')[-200:]}")
            return False

        # 2단계: 팔레트 생성 (고품질 GIF)
        r = subprocess.run([
            "ffmpeg", "-y", "-i", str(merged),
            "-vf", f"fps={fps},scale={width}:-1:flags=lanczos,palettegen",
            str(palette)
        ], capture_output=True)
        if r.returncode != 0:
            print(f"  [ERROR] palettegen 실패")
            return False

        # 3단계: GIF 생성
        r = subprocess.run([
            "ffmpeg", "-y", "-i", str(merged), "-i", str(palette),
            "-lavfi", f"fps={fps},scale={width}:-1:flags=lanczos[x];[x][1:v]paletteuse",
            str(output_path)
        ], capture_output=True)
        if r.returncode != 0:
            print(f"  [ERROR] GIF 생성 실패: {r.stderr.decode(errors='replace')[-200:]}")
            return False

    return True


def main():
    parser = argparse.ArgumentParser(description="Procreate 타임랩스 → GIF 변환")
    parser.add_argument("--output", default="output/procreate_gifs",
                        help="GIF 저장 폴더 (기본: output/procreate_gifs)")
    parser.add_argument("--fps", type=int, default=15, help="GIF FPS (기본: 15)")
    parser.add_argument("--width", type=int, default=640, help="GIF 너비 px (기본: 640)")
    parser.add_argument("--list-only", action="store_true", help="목록만 출력, 변환 안 함")
    parser.add_argument("--limit", type=int, default=0, help="변환할 최대 개수 (0=전체)")
    args = parser.parse_args()

    output_dir = Path(args.output)

    conn = sqlite3.connect(str(MANIFEST_DB))
    artworks = get_artworks(conn)

    print(f"발견된 작품 수: {len(artworks)}개")
    print(f"총 MP4 세그먼트: {sum(len(v) for v in artworks.values())}개")

    if args.list_only:
        for i, (uuid, segs) in enumerate(artworks.items(), 1):
            print(f"  {i:3d}. {uuid[:8]}... ({len(segs)}개 세그먼트)")
        conn.close()
        return

    output_dir.mkdir(parents=True, exist_ok=True)
    print(f"출력 폴더: {output_dir.resolve()}\n")

    success = 0
    skip = 0
    limit = args.limit if args.limit > 0 else len(artworks)

    for i, (uuid, segs) in enumerate(list(artworks.items())[:limit], 1):
        out_file = output_dir / f"{uuid}.gif"

        if out_file.exists():
            print(f"[{i}/{limit}] {uuid[:8]}... 이미 존재, 건너뜀")
            skip += 1
            continue

        print(f"[{i}/{limit}] {uuid[:8]}... ({len(segs)}개 세그먼트) → {out_file.name}")
        ok = convert_to_gif(segs, out_file, fps=args.fps, width=args.width)
        if ok:
            size_mb = out_file.stat().st_size / 1024 / 1024
            print(f"  완료 ({size_mb:.1f} MB)")
            success += 1
        else:
            skip += 1

    conn.close()
    print(f"\n완료: {success}개 변환, {skip}개 건너뜀")


if __name__ == "__main__":
    main()
