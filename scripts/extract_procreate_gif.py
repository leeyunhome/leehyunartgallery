"""
Procreate 타임랩스 → GIF / WebP / MP4 변환 스크립트

백업에서 각 Procreate 작품의 타임랩스 MP4 세그먼트를 추출하고
ffmpeg로 이어붙인 뒤 지정한 포맷으로 변환합니다.

사용법:
    python extract_procreate_gif.py                        # GIF (기본)
    python extract_procreate_gif.py --format webp          # 웹 업로드 권장
    python extract_procreate_gif.py --format mp4           # 포트폴리오/SNS
    python extract_procreate_gif.py --format gif --fps 8 --width 480
    python extract_procreate_gif.py --list-only            # 목록만 출력
    python extract_procreate_gif.py --limit 5              # 처음 5개만

포맷별 권장 옵션:
    gif  : --fps 8  --width 480  (파일 크기 절충)
    webp : --fps 15 --width 800  (고품질, 웹 최적)
    mp4  : --fps 30 --width 1080 (최고품질)
"""

import re
import sqlite3
import argparse
import subprocess
import tempfile
from pathlib import Path

BACKUP_DIR = Path(r"C:\Users\neuez\Apple\MobileSync\Backup\00008112-001A21DA1E3BC01E")
MANIFEST_DB = BACKUP_DIR / "Manifest.db"
DOMAIN = "AppDomain-au.com.savageinteractive.procreate"

# 포맷별 기본값
FORMAT_DEFAULTS = {
    "gif":  {"fps": 8,  "width": 480},
    "webp": {"fps": 15, "width": 800},
    "mp4":  {"fps": 30, "width": 1080},
}


def get_backup_file_path(file_id: str) -> Path:
    return BACKUP_DIR / file_id[:2] / file_id


def get_artworks(conn) -> dict:
    c = conn.cursor()
    c.execute("""
        SELECT fileID, relativePath
        FROM Files
        WHERE domain = ?
          AND flags = 1
          AND relativePath LIKE '%/video/segments/segment-%.mp4'
        ORDER BY relativePath
    """, (DOMAIN,))

    artworks = {}
    pattern = re.compile(r"Library/Application Support/([^/]+)/video/segments/segment-(\d+)\.mp4")

    for file_id, rel_path in c.fetchall():
        m = pattern.match(rel_path)
        if not m:
            continue
        uuid, seg_num = m.group(1), int(m.group(2))
        artworks.setdefault(uuid, []).append((seg_num, file_id, rel_path))

    for uuid in artworks:
        artworks[uuid].sort(key=lambda x: x[0])

    return artworks


def concat_segments(segments, tmpdir: Path) -> Path | None:
    """세그먼트를 하나의 mp4로 이어붙임. 실패 시 None 반환."""
    valid = [
        (n, get_backup_file_path(fid))
        for n, fid, _ in segments
        if get_backup_file_path(fid).exists()
    ]
    if not valid:
        return None

    concat_list = tmpdir / "concat.txt"
    concat_list.write_text("\n".join(f"file '{src}'" for _, src in valid))

    merged = tmpdir / "merged.mp4"
    r = subprocess.run([
        "ffmpeg", "-y", "-f", "concat", "-safe", "0",
        "-i", str(concat_list), "-c", "copy", str(merged)
    ], capture_output=True)

    return merged if r.returncode == 0 else None


def to_gif(merged: Path, output_path: Path, fps: int, width: int) -> bool:
    tmpdir = merged.parent
    palette = tmpdir / "palette.png"
    scale = f"fps={fps},scale={width}:-1:flags=lanczos"

    r = subprocess.run([
        "ffmpeg", "-y", "-i", str(merged),
        "-vf", f"{scale},palettegen", str(palette)
    ], capture_output=True)
    if r.returncode != 0:
        return False

    r = subprocess.run([
        "ffmpeg", "-y", "-i", str(merged), "-i", str(palette),
        "-lavfi", f"{scale}[x];[x][1:v]paletteuse",
        str(output_path)
    ], capture_output=True)
    return r.returncode == 0


def to_webp(merged: Path, output_path: Path, fps: int, width: int) -> bool:
    r = subprocess.run([
        "ffmpeg", "-y", "-i", str(merged),
        "-vf", f"fps={fps},scale={width}:-1:flags=lanczos",
        "-vcodec", "libwebp", "-lossless", "0", "-quality", "80",
        "-loop", "0", "-preset", "picture",
        str(output_path)
    ], capture_output=True)
    return r.returncode == 0


def to_mp4(merged: Path, output_path: Path, fps: int, width: int) -> bool:
    r = subprocess.run([
        "ffmpeg", "-y", "-i", str(merged),
        "-vf", f"fps={fps},scale={width}:-1:flags=lanczos",
        "-vcodec", "libx264", "-crf", "23", "-preset", "fast",
        "-pix_fmt", "yuv420p", "-movflags", "+faststart",
        str(output_path)
    ], capture_output=True)
    return r.returncode == 0


CONVERTERS = {"gif": to_gif, "webp": to_webp, "mp4": to_mp4}


def convert(segments, output_path: Path, fmt: str, fps: int, width: int) -> bool:
    with tempfile.TemporaryDirectory() as tmpdir:
        merged = concat_segments(segments, Path(tmpdir))
        if merged is None:
            print("  [SKIP] 세그먼트 파일 없음")
            return False
        ok = CONVERTERS[fmt](merged, output_path, fps, width)
        if not ok:
            print(f"  [ERROR] {fmt} 변환 실패")
        return ok


def main():
    parser = argparse.ArgumentParser(description="Procreate 타임랩스 변환기")
    parser.add_argument("--format", choices=["gif", "webp", "mp4"], default="gif",
                        help="출력 포맷 (기본: gif)")
    parser.add_argument("--output", default=None,
                        help="저장 폴더 (기본: output/procreate_{format})")
    parser.add_argument("--fps", type=int, default=None,
                        help="프레임 수 (포맷별 기본값 사용)")
    parser.add_argument("--width", type=int, default=None,
                        help="출력 너비 px (포맷별 기본값 사용)")
    parser.add_argument("--list-only", action="store_true", help="목록만 출력")
    parser.add_argument("--limit", type=int, default=0, help="변환할 최대 개수 (0=전체)")
    args = parser.parse_args()

    fmt = args.format
    fps = args.fps or FORMAT_DEFAULTS[fmt]["fps"]
    width = args.width or FORMAT_DEFAULTS[fmt]["width"]
    output_dir = Path(args.output or f"output/procreate_{fmt}")

    conn = sqlite3.connect(str(MANIFEST_DB))
    artworks = get_artworks(conn)

    print(f"발견된 작품 수: {len(artworks)}개")
    print(f"총 MP4 세그먼트: {sum(len(v) for v in artworks.values())}개")
    print(f"출력 포맷: {fmt.upper()} | FPS: {fps} | 너비: {width}px")

    if args.list_only:
        for i, (uuid, segs) in enumerate(artworks.items(), 1):
            print(f"  {i:3d}. {uuid[:8]}... ({len(segs)}개 세그먼트)")
        conn.close()
        return

    output_dir.mkdir(parents=True, exist_ok=True)
    print(f"저장 폴더: {output_dir.resolve()}\n")

    success = skip = 0
    limit = args.limit if args.limit > 0 else len(artworks)

    for i, (uuid, segs) in enumerate(list(artworks.items())[:limit], 1):
        out_file = output_dir / f"{uuid}.{fmt}"

        if out_file.exists():
            print(f"[{i}/{limit}] {uuid[:8]}... 이미 존재, 건너뜀")
            skip += 1
            continue

        print(f"[{i}/{limit}] {uuid[:8]}... ({len(segs)}개 세그먼트) → {out_file.name}")
        ok = convert(segs, out_file, fmt, fps, width)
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
