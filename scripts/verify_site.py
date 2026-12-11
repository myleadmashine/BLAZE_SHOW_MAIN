#!/usr/bin/env python3
"""Static checks for the assembled BLAZE SHOW site and deploy parts."""
from __future__ import annotations

import base64
import json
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

CAMPAIGN_DIR = SITE / "campaigns" / "bollywood-test"
CAMPAIGN_VIDEO_IDS = [
    "xv1-sr-89ms",
    "fh3sidioha",
    "7bjmxjnqsf",
    "gq4wfwzs3AQ",
    "Ssp64sYjEYU",
    "zLb2h7RiM5g",
    "qLxbHz4wwEg",
    "oisn3re9ac",
    "90274gzmlr",
    "altx9zuxu2",
    "sx1i8mpjne",
    "ioph7lksed",
    "ormmw7bfpu",
]
CAMPAIGN_SEO_TITLE = "Индийский флешмоб «Звёзды Болливуда» на свадьбу и праздник в Алматы | Blaze Show"
CAMPAIGN_SEO_DESCRIPTION = "Закажите индийский флешмоб «Звёзды Болливуда» в Алматы. Яркое интерактивное шоу, участие гостей, Флеш-стол и Карнавал для свадьбы, Құдалық, юбилея и корпоратива."

MAIN3_DIR = SITE / "campaigns" / "blaze-show-main-3"
MAIN3_SEO_TITLE = "BLAZE SHOW — Звёзды Болливуда, батыры и шоу-программы на свадьбу в Алматы"
MAIN3_SEO_DESCRIPTION = "Звёзды Болливуда, интерактивы с гостями, Флеш-стол, Карнавал, батыры и танцевальные шоу на свадьбы, Құдалық, юбилеи и корпоративы в Алматы. Подберите программу Blaze Show для своего праздника."
MAIN3_CANONICAL = "https://myleadmashine.github.io/BLAZE_SHOW_MAIN/campaigns/blaze-show-main-3/"
MAIN3_GALLERY_ORDER = [
    "bollywood", "flash-table", "carnival", "batyrs", "antre", "kazakh",
    "latina", "spanish", "lezginka", "classical", "boogie-woogie",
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

    check_campaign()
    check_main3()
    report()


def check_campaign() -> None:
    page = CAMPAIGN_DIR / "index.html"
    config = CAMPAIGN_DIR / "assets" / "bollywood-config.js"
    script = CAMPAIGN_DIR / "assets" / "bollywood.js"
    quiz = CAMPAIGN_DIR / "assets" / "quiz.js"
    styles = CAMPAIGN_DIR / "assets" / "bollywood.css"
    tribes = CAMPAIGN_DIR / "data" / "ru-tribes.json"

    check(page.is_file(), "campaign page is missing: campaigns/bollywood-test/index.html")
    check(config.is_file(), "campaign config is missing: assets/bollywood-config.js")
    check(script.is_file(), "campaign UI script is missing: assets/bollywood.js")
    check(quiz.is_file(), "campaign quiz script is missing: assets/quiz.js")
    check(styles.is_file(), "campaign stylesheet is missing: assets/bollywood.css")
    check(tribes.is_file(), "campaign tribe schema is missing: data/ru-tribes.json")
    if not page.is_file() or not config.is_file() or not quiz.is_file():
        return

    html = page.read_text(encoding="utf-8")
    cfg = config.read_text(encoding="utf-8")
    quiz_text = quiz.read_text(encoding="utf-8")
    campaign_text = "\n".join(
        path.read_text(encoding="utf-8", errors="ignore")
        for path in CAMPAIGN_DIR.rglob("*")
        if path.is_file() and path.suffix.lower() in {".html", ".css", ".js", ".json", ".txt", ".md"}
    )

    check(CAMPAIGN_SEO_TITLE in html, "campaign SEO title is not exact")
    check(CAMPAIGN_SEO_DESCRIPTION in html, "campaign SEO description is not exact")
    check(
        '<link rel="canonical" href="https://myleadmashine.github.io/BLAZE_SHOW_MAIN/campaigns/bollywood-test/">' in html,
        "campaign canonical URL is missing or contains query parameters",
    )
    check('id="hero-bg-mount"></div>' in html, "hero background video must start empty and load only on user action")
    check("<iframe" not in html, "campaign HTML must not embed autoplaying iframes")
    check("autoplay=1" not in html, "campaign HTML must not autoplay video")

    for identifier in CAMPAIGN_VIDEO_IDS:
        check(identifier in cfg, f"campaign video id missing from config: {identifier}")

    check("hideUnapprovedPrices: true" in cfg, "campaign must hide unapproved prices")
    for field in ("bollywoodPrice", "flashTableVariant1Price", "flashTableVariant2Price", "carnivalPrice"):
        check(f"{field}: null" in cfg, f"unapproved price field must stay null: {field}")
    check("variants: {" in cfg and "A: {" in cfg and "B: {" in cfg, "A/B hero variants are missing")
    check("ЗАЯВКА BLAZE SHOW" in quiz_text, "WhatsApp message must start with the campaign marker")
    check("api.telegram.org" not in campaign_text, "campaign must not call Telegram directly")
    check("botToken" not in campaign_text, "campaign must not contain bot tokens")
    check("77002626425" not in campaign_text, "campaign must read WhatsApp number from central config")
    for phrase in ("скидка 10", "скидку 10", "discountPercent", "discountPerStep"):
        check(phrase not in campaign_text, f"campaign must not contain discount logic: {phrase}")

    check(
        "Перед подтверждением мы проверяем дату, время и логистику между мероприятиями. После согласования программы, времени и условий договора предоплата 10% закрепляет за вами конкретный временной слот." in cfg,
        "required booking text is missing from campaign config",
    )

    for folder in ("bollywood", "flash-table", "carnival"):
        directory = SITE / "assets" / "media" / folder
        check(directory.is_dir(), f"campaign media folder is missing: {folder}")
        check(
            directory.is_dir() and any(directory.glob("*.webp")),
            f"campaign media folder has no WebP photos: {folder}",
        )

    if tribes.is_file():
        try:
            data = json.loads(tribes.read_text(encoding="utf-8"))
            check("groomTribe" in data.get("fields", {}), "groom tribe field is missing")
            check("brideTribe" in data.get("fields", {}), "bride tribe field is missing")
            check(data.get("options") == [], "tribe options must stay empty until producer approval")
        except json.JSONDecodeError as error:
            errors.append(f"ru-tribes.json is not valid JSON: {error}")



def check_main3() -> None:
    page = MAIN3_DIR / "index.html"
    config = MAIN3_DIR / "config.js"
    script = MAIN3_DIR / "app.js"
    quiz = MAIN3_DIR / "quiz.js"
    styles = MAIN3_DIR / "styles.css"
    manifest = SITE / "assets" / "media" / "blaze-main-3" / "media-manifest.json"

    check(page.is_file(), "main3 campaign page is missing: campaigns/blaze-show-main-3/index.html")
    check(config.is_file(), "main3 campaign config is missing: campaigns/blaze-show-main-3/config.js")
    check(script.is_file(), "main3 campaign UI script is missing: campaigns/blaze-show-main-3/app.js")
    check(quiz.is_file(), "main3 campaign quiz script is missing: campaigns/blaze-show-main-3/quiz.js")
    check(styles.is_file(), "main3 campaign stylesheet is missing: campaigns/blaze-show-main-3/styles.css")
    check(manifest.is_file(), "main3 media manifest is missing: assets/media/blaze-main-3/media-manifest.json")
    if not page.is_file() or not config.is_file() or not quiz.is_file():
        return

    html = page.read_text(encoding="utf-8")
    cfg = config.read_text(encoding="utf-8")
    quiz_text = quiz.read_text(encoding="utf-8")
    campaign_text = "\n".join(
        path.read_text(encoding="utf-8", errors="ignore")
        for path in MAIN3_DIR.rglob("*")
        if path.is_file() and path.suffix.lower() in {".html", ".css", ".js", ".json", ".txt", ".md"}
    )

    check(MAIN3_SEO_TITLE in html, "main3 SEO title is not exact")
    check(MAIN3_SEO_DESCRIPTION in html, "main3 SEO description is not exact")
    check(f'<link rel="canonical" href="{MAIN3_CANONICAL}">' in html, "main3 canonical URL is missing or incorrect")
    check("ЗВЁЗДЫ БОЛЛИВУДА" in html, "main3 H1 copy is missing")
    check("<iframe" not in html, "main3 HTML must not embed autoplaying iframes")
    check("autoplay=1" not in html, "main3 HTML must not autoplay video")

    check('sourceLabel: "BLAZE_SHOW_MAIN_3"' in cfg, "main3 lead source label is missing")
    for price in ("от 125 000 ₸", "375 000 ₸", "899 000 ₸", "от 2 500 000 ₸"):
        check(price in cfg, f"main3 package price is missing: {price}")
    check("ВЫГОДНЫЙ ПАКЕТ" in cfg, "main3 Gold badge is missing")
    check("hideUnapprovedPrices" not in cfg, "main3 must show approved prices")
    for phrase in ("скидка 10", "Стоимость по запросу", "стоимость по запросу"):
        check(phrase not in campaign_text, f"main3 must not contain: {phrase}")

    check('submit: "Получить предложение в WhatsApp"' in cfg, "main3 quiz submit label is not exact")
    check("data-copy" not in quiz_text, "main3 quiz must not offer copy result")
    check("data-download" not in quiz_text, "main3 quiz must not offer download result")
    check("utmText" not in quiz_text and "UTM:" not in quiz_text, "main3 WhatsApp message must not contain UTM")

    for step_id in ("eventType", "guestCount", "eventDate", "package", "venue", "decision"):
        check(f'id: "{step_id}"' in cfg, f"main3 quiz step is missing: {step_id}")
    check("groomRuLabel" in cfg and "brideRuLabel" in cfg, "main3 Gold tribe fields are missing")
    check("Помогите определиться" in cfg, "main3 package uncertainty option is missing")

    positions = [cfg.find(f'id: "{category}"') for category in MAIN3_GALLERY_ORDER]
    check(all(position >= 0 for position in positions), "main3 gallery category ids are missing")
    check(positions == sorted(positions), "main3 gallery categories are out of the required order")

    check("77002626425" not in campaign_text, "main3 must read WhatsApp number from central config")
    check("api.telegram.org" not in campaign_text, "main3 must not call Telegram directly")
    check("botToken" not in campaign_text, "main3 must not contain bot tokens")
    check("дата забронирована" not in campaign_text.lower(), "main3 must not claim the date is booked")

    for folder in (
        "01-bollywood", "02-flash-table", "03-carnival", "04-batyrs", "05-antre",
        "06-kazakh", "07-latina", "08-spanish", "09-lezginka", "10-classical",
        "11-boogie-woogie",
    ):
        directory = SITE / "assets" / "media" / "blaze-main-3" / folder
        check(directory.is_dir(), f"main3 media folder is missing: {folder}")
        check(directory.is_dir() and any(directory.glob("*.webp")), f"main3 media folder has no WebP: {folder}")

    if manifest.is_file():
        try:
            data = json.loads(manifest.read_text(encoding="utf-8"))
            check(data.get("totals", {}).get("driveFiles") == 98, "main3 media manifest must inventory 98 Drive files")
            check(data.get("totals", {}).get("folders") == 12, "main3 media manifest must inventory 12 folders")
        except json.JSONDecodeError as error:
            errors.append(f"main3 media manifest is not valid JSON: {error}")

    sitemap = (SITE / "sitemap.xml")
    if sitemap.is_file():
        check("/campaigns/blaze-show-main-3/" in sitemap.read_text(encoding="utf-8"), "main3 route is missing from sitemap")


def report() -> None:
    if errors:
        print("VERIFY FAILED", file=sys.stderr)
        for error in errors:
            print(f" - {error}", file=sys.stderr)
        raise SystemExit(1)
    print("verify OK")


if __name__ == "__main__":
    main()
