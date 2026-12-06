#!/usr/bin/env python3
"""Static checks for the assembled BLAZE SHOW site and deploy parts."""
from __future__ import annotations

import base64
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "site"
PARTS = ROOT / "deploy-parts"
CONFIG = ROOT / "assets" / "js" / "config.js"
PART_SIZE = 10_000

FORBIDDEN = [
    "The Art of the Moment",
    "Live Show №1",
    "Almaty Event Show Programs",
    "Barocco",
    "Baroque",
    "Рух",
    "Rukh",
    "RUKH",
    "Wistia 01",
    "25 000",
    "375 000",
    "750 000",
    "BLAZE MOMENT",
    "BLAZE SIGNATURE",
    "BLAZE CELEBRATION",
    "Усилить программу",
    "усилить программу",
    "Стоимость по запросу",
    "стоимость по запросу",
]

REQUIRED_IDS = [
    "xv1-sr-89ms",
    "wMjaOZtEwvs",
    "3qq20rqm23",
    "fh3sidioha",
    "sx1i8mpjne",
    "oisn3re9ac",
    "7bjmxjnqsf",
    "altx9zuxu2",
    "ormmw7bfpu",
    "90274gzmlr",
    "ioph7lksed",
    "pZo7mJaDQDQ",
    "z63ufxM4-88",
    "icBP08MTgcc",
    "nt9EcNetZx0",
    "B9cH29uOoBE",
    "p9tWCo7qDT0",
]

errors: list[str] = []


def check(condition: bool, message: str) -> None:
    if not condition:
        errors.append(message)


def text_files() -> list[Path]:
    suffixes = {".html", ".css", ".js", ".json", ".txt", ".md"}
    return [
        path for path in SITE.rglob("*")
        if path.is_file() and path.suffix.lower() in suffixes
    ]


def main() -> None:
    check(SITE.is_dir(), "site/ is missing; run scripts/build_site.py first")
    check(CONFIG.is_file(), "canonical assets/js/config.js is missing")
    if not SITE.is_dir() or not CONFIG.is_file():
        report()
        return

    config = CONFIG.read_text(encoding="utf-8")
    site_config = SITE / "assets" / "js" / "config.js"
    check(site_config.is_file(), "site/assets/js/config.js is missing")
    if site_config.is_file():
        check(site_config.read_bytes() == CONFIG.read_bytes(), "site config diverged from canonical config")

    for identifier in REQUIRED_IDS:
        check(identifier in config, f"required media id missing from config: {identifier}")

    for price in ("299000", "899900", "2500000"):
        check(price in config, f"required package price missing: {price}")
    check("priceFrom: true" in config, "PLATINUM must be marked as price from")
    check('whatsappNumber: "77002626425"' in config, "confirmed WhatsApp number is missing")
    check('phoneLink: "tel:+77002626425"' in config, "confirmed phone link is missing")

    joined = "\n".join(path.read_text(encoding="utf-8", errors="ignore") for path in text_files())
    check('id="extras"' not in joined, "legacy extras section must be removed")
    check("extras-grid" not in joined, "legacy extras grid must be removed")
    for phrase in FORBIDDEN:
        check(phrase not in joined, f"forbidden legacy content found: {phrase}")

    check("youtube.com/channel" not in joined, "direct YouTube channel links must not be used")
    check("youtube.com/watch" not in joined, "direct YouTube watch links must not be used")
    check("instagram.com/p/" not in joined, "direct Instagram post CTAs must not be used")

    # Every local asset reference must resolve inside the assembled site.
    reference = re.compile(r'(?:src|href)="([^"]+)"')
    for page in SITE.rglob("*.html"):
        html = page.read_text(encoding="utf-8")
        for value in reference.findall(html):
            if value.startswith(("http://", "https://", "#", "mailto:", "tel:", "data:", "javascript:")):
                continue
            target = (page.parent / value.split("#", 1)[0].split("?", 1)[0]).resolve()
            check(target.is_file(), f"broken local reference in {page.relative_to(SITE)}: {value}")

    for asset in re.findall(r'"(assets/media/[^"]+)"', config):
        check((SITE / asset).is_file(), f"config references missing media: {asset}")

    parts = sorted(PARTS.glob("part-*.txt"))
    check(bool(parts), "deploy-parts are missing")
    if parts:
        expected_names = [f"part-{index:04d}.txt" for index in range(1, len(parts) + 1)]
        check([path.name for path in parts] == expected_names, "deploy part names are not zero-padded sortable sequence")
        payload = ""
        for part in parts:
            content = part.read_text(encoding="ascii")
            check(len(content) <= PART_SIZE, f"{part.name} exceeds {PART_SIZE} characters")
            payload += content
        try:
            decoded = base64.b64decode(payload, validate=True)
            check(decoded.startswith(b"\xfd7zXZ\x00"), "deploy parts do not decode to an XZ archive")
        except Exception as error:  # noqa: BLE001
            errors.append(f"deploy parts are not valid base64: {error}")

    report()


def report() -> None:
    if errors:
        print("VERIFY FAILED", file=sys.stderr)
        for error in errors:
            print(f" - {error}", file=sys.stderr)
        raise SystemExit(1)
    print("verify OK")


if __name__ == "__main__":
    main()
