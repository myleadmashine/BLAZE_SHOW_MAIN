#!/usr/bin/env python3
"""Build the BLAZE SHOW GitHub Pages artifact.

The deployment workflow keeps the original transport format:
XZ-compressed tar archive -> Base64 -> sortable deploy-parts/part-NNNN.txt.

Sources:
  site-src/                 static site (HTML, CSS, app JS, media)
  assets/js/config.js       canonical editable settings (copied over the site)
  campaign-files/           redirect pages overlaid as site/campaigns/
"""
from __future__ import annotations

import base64
import hashlib
import io
import lzma
import shutil
import sys
import tarfile
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SITE_SRC = ROOT / "site-src"
SITE = ROOT / "site"
PARTS = ROOT / "deploy-parts"
CONFIG = ROOT / "assets" / "js" / "config.js"
CAMPAIGNS = ROOT / "campaign-files"
PART_SIZE = 10_000

REQUIRED = [
    "index.html",
    "privacy.html",
    "404.html",
    "assets/css/styles.css",
    "assets/js/config.js",
    "assets/js/app.js",
    "assets/js/quiz.js",
    "assets/media/blaze-logo.webp",
    "assets/media/bg-hero.webp",
    "assets/media/bg-batyr.webp",
]

CAMPAIGN_FILES = [
    "blaze-packages.html",
    "bollywood.html",
    "campaign.css",
    "campaign.js",
    "campaign-settings.js",
]


def fail(message: str) -> None:
    print(f"BUILD FAILED: {message}", file=sys.stderr)
    raise SystemExit(1)


def copy_source() -> None:
    if not SITE_SRC.is_dir():
        fail(f"missing source directory: {SITE_SRC}")
    if not CONFIG.is_file():
        fail(f"missing canonical config: {CONFIG}")
    if not CAMPAIGNS.is_dir():
        fail(f"missing campaign files: {CAMPAIGNS}")

    if SITE.exists():
        shutil.rmtree(SITE)
    shutil.copytree(SITE_SRC, SITE)

    config_target = SITE / "assets" / "js" / "config.js"
    config_target.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(CONFIG, config_target)
    if config_target.read_bytes() != CONFIG.read_bytes():
        fail("config.js copy diverged from canonical source")

    campaign_target = SITE / "campaigns"
    campaign_target.mkdir(parents=True, exist_ok=True)
    for name in CAMPAIGN_FILES:
        source = CAMPAIGNS / name
        if not source.is_file():
            fail(f"missing campaign file: {source}")
        shutil.copy2(source, campaign_target / name)

    (SITE / ".nojekyll").write_bytes(b"")

    for relative in REQUIRED:
        target = SITE / relative
        if not target.is_file() or target.stat().st_size == 0:
            fail(f"required file missing or empty: {relative}")


def archive_bytes() -> bytes:
    files = sorted(
        path for path in SITE.rglob("*")
        if path.is_file() and "__pycache__" not in path.parts and path.suffix != ".pyc"
    )
    buffer = io.BytesIO()
    with tarfile.open(fileobj=buffer, mode="w", format=tarfile.PAX_FORMAT) as archive:
        for path in files:
            relative = path.relative_to(SITE).as_posix()
            info = archive.gettarinfo(str(path), arcname=relative)
            info.uid = 0
            info.gid = 0
            info.uname = ""
            info.gname = ""
            info.mtime = 1_700_000_000
            with path.open("rb") as handle:
                archive.addfile(info, handle)
    raw_tar = buffer.getvalue()
    return lzma.compress(raw_tar, format=lzma.FORMAT_XZ, preset=9)


def verify_archive(blob: bytes) -> None:
    """Decode and unpack the exact archive and compare file hashes."""
    expected = {
        path.relative_to(SITE).as_posix(): hashlib.sha256(path.read_bytes()).hexdigest()
        for path in SITE.rglob("*") if path.is_file()
    }
    with tempfile.TemporaryDirectory(prefix="blaze-build-") as temporary:
        target = Path(temporary)
        with tarfile.open(fileobj=io.BytesIO(blob), mode="r:xz") as archive:
            archive.extractall(target, filter="data")
        actual = {
            path.relative_to(target).as_posix(): hashlib.sha256(path.read_bytes()).hexdigest()
            for path in target.rglob("*") if path.is_file()
        }
    if expected != actual:
        missing = sorted(set(expected) - set(actual))
        extra = sorted(set(actual) - set(expected))
        fail(f"archive roundtrip mismatch; missing={missing[:5]} extra={extra[:5]}")


def write_parts(blob: bytes) -> None:
    encoded = base64.b64encode(blob).decode("ascii")
    PARTS.mkdir(parents=True, exist_ok=True)
    for old in PARTS.glob("part-*.txt"):
        old.unlink()

    chunks = [encoded[i:i + PART_SIZE] for i in range(0, len(encoded), PART_SIZE)]
    if not chunks:
        fail("empty archive")
    width = max(4, len(str(len(chunks))))
    for index, chunk in enumerate(chunks, start=1):
        path = PARTS / f"part-{index:0{width}d}.txt"
        path.write_text(chunk, encoding="ascii", newline="")
        if len(chunk) > PART_SIZE:
            fail(f"part exceeds {PART_SIZE} characters: {path.name}")
    print(f"parts: {len(chunks)} x <= {PART_SIZE} chars")


def verify_parts() -> None:
    parts = sorted(PARTS.glob("part-*.txt"))
    if not parts:
        fail("no deploy parts written")
    combined = "".join(path.read_text(encoding="ascii") for path in parts)
    try:
        decoded = base64.b64decode(combined, validate=True)
    except Exception as error:  # noqa: BLE001
        fail(f"parts are not valid base64: {error}")
    if not decoded.startswith(b"\xfd7zXZ\x00"):
        fail("decoded bundle is not an XZ archive")
    verify_archive(decoded)


def main() -> None:
    copy_source()
    blob = archive_bytes()
    digest = hashlib.sha256(blob).hexdigest()
    write_parts(blob)
    verify_parts()

    size = (SITE / "assets" / "js" / "app.js").stat().st_size
    print(f"archive: {len(blob):,} bytes, sha256={digest}")
    print(f"site: {sum(1 for p in SITE.rglob('*') if p.is_file())} files, app.js={size:,} bytes")
    print("build OK")


if __name__ == "__main__":
    main()
