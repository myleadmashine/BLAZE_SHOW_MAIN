# BLAZE SHOW — сайт и публикация

**Репозиторий:** https://github.com/myleadmashine/BLAZE_SHOW_MAIN  
**Публичный адрес:** https://myleadmashine.github.io/BLAZE_SHOW_MAIN/

Премиальный тёмно-золотой сайт шоу-программ BLAZE SHOW: hero-видео, батыры, пакеты, галерея, видеоотзывы, квиз на 5 вопросов и Shorts.

## Структура проекта

| Путь | Назначение |
| --- | --- |
| `site-src/` | Исходники страницы: HTML, CSS, JS, `privacy.html`, `404.html`, локальные медиа. |
| `assets/js/config.js` | **Единственный источник настроек**: медиа, цены, квиз, галерея, отзывы, ссылки, контакты, аналитика. |
| `campaign-files/` | Рекламные страницы-редиректы на разделы основного сайта. |
| `scripts/build_site.py` | Собирает `site/`, копирует конфиг и рекламные страницы, создаёт XZ-архив и Base64-части. |
| `scripts/verify_site.py` | Проверяет обязательные файлы, медиа, запрещённый контент, цены, ссылки и формат архива. |
| `deploy-parts/` | Отсортированные Base64-части `part-0001.txt` … `part-NNNN.txt` (каждая ≤ 10 000 символов). |
| `tests/blaze.test.mjs` | Тесты конфига, контента и целостности архива. |
| `site/` | **Сгенерированная сборка.** Не редактировать вручную. |

## Сборка и проверка

Требуется Python 3.11+ (используется только стандартная библиотека) и Node.js 20+.

```powershell
C:\Python314\python.exe scripts\build_site.py
C:\Python314\python.exe scripts\verify_site.py
npm test
```

`build_site.py`:

1. собирает `site/` из `site-src/`;
2. копирует канонический `assets/js/config.js` и `campaign-files/`;
3. упаковывает всё в детерминированный `tar.xz`;
4. кодирует архив в Base64 и режет его на части ≤ 10 000 символов;
5. удаляет старые части, пишет новые и проверяет обратную распаковку.

После изменений в `site-src/` или `assets/js/config.js` всегда запускайте сборку: workflow публикует именно `deploy-parts/`.

## Локальный просмотр

```powershell
C:\Python314\python.exe -m http.server 8765 --bind 127.0.0.1 --directory site
```

Откройте http://127.0.0.1:8765/.

## Публикация

Workflow `.github/workflows/pages.yml` на каждый push в `main`:

1. собирает части `deploy-parts/part-*.txt` в один Base64-файл;
2. декодирует и распаковывает XZ-архив;
3. копирует поверх актуальные `assets/js/config.js` и `campaign-files/`;
4. запускает `scripts/verify_site.py`;
5. публикует результат на GitHub Pages.

Pages должен быть включён один раз: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

## Пакеты

| Пакет | Стоимость | Состав |
| --- | --- | --- |
| **BLAZE SILVER** | 299 000 ₸ | 3 танцевальных номера **или** 1 интерактив на выбор: Flash Table (формат 1), Flash Table (формат 2) или «Карнавал»; согласование последовательности и тайминга. |
| **BLAZE GOLD** | 899 900 ₸ | 4 батыра, торжественный выход и сопровождение кудалар, 2 танцевальных номера, **1 интерактив в подарок**, согласование сценария. |
| **BLAZE PLATINUM** | от 2 500 000 ₸ | Индивидуальная концепция, сценарий и режиссура, подбор артистов, интерактивы, координация, подрядчики и техобеспечение по смете. |

## Квиз и заявка

- 5 шагов: мероприятие → дата → гостей → пакет → площадка.
- За каждый ответ +2%, максимум 10%.
- Скидка и итоговая цена пересчитываются сразу.
- Ответы сохраняются в `localStorage` и восстанавливаются при возврате.
- Пока контакт для доставки не настроен, квиз **честно** формирует заявку локально: её можно скопировать, скачать в `.txt` или открыть Instagram. Автоматическая отправка не имитируется.

## Что заполнить перед рекламой

Всё — в `assets/js/config.js`:

- `contacts.phoneDisplay`, `contacts.phoneLink`, `contacts.whatsappNumber`, `contacts.telegramUrl`, `contacts.email` — только подтверждённые данные;
- `leadDelivery.endpoint` — Cloudflare Worker / Apps Script, принимающий `POST { lead }`;
- `analytics.ga4MeasurementId`, `analytics.googleAdsId`, `analytics.googleAdsConversionLabel`, `analytics.yandexMetricaId`, `analytics.clarityProjectId` — реальные ID.

Без `leadDelivery.endpoint` квиз не утверждает, что заявка доставлена автоматически. Аналитика не загружается без настроенных ID и согласия пользователя.

## Медиа

- Hero background: YouTube `xv1-sr-89ms`.
- Батыры background: YouTube `wMjaOZtEwvs`.
- Wistia: 8 роликов в hero-карусели, 3 в карусели батыров (включая полное шоу `3qq20rqm23`), 4 видеоотзыва.
- YouTube Shorts: 6 роликов.
- Галерея: 18 локальных WebP-кадров в `site-src/assets/media/gallery/` — фотографии лежат в репозитории, а не на Google Drive.

Контент танца «Рух» как отдельного номера исключён из видимых подписей, конфига и архива. Длинное видео полного шоу `3qq20rqm23` добавлено в карусель батыров по запросу владельца с нейтральной подписью «Полное шоу: вывод невесты, батыры и танцы». Публикуются только реальные материалы BLAZE SHOW; вымышленные имена, отзывы, даты, цены и контакты не добавляются.

## Где вставлять аналитику

Все идентификаторы — в `assets/js/config.js`, блок `analytics`:

| Поле | Что вставить | Где взять |
| --- | --- | --- |
| `ga4MeasurementId` | `G-XXXXXXXXXX` | Google Analytics → Admin → Data streams → Web |
| `yandexMetricaId` | номер счётчика, только цифры | Яндекс Метрика → Настройки → Счётчик |
| `googleAdsId` | `AW-XXXXXXXXX` | Google Ads → Conversions → Tag setup |
| `googleAdsConversionLabel` | метка конверсии | Google Ads → Conversion action |
| `clarityProjectId` | ID проекта | Microsoft Clarity → Settings |

Код GA4, Яндекс Метрики, Google Ads и Clarity уже подключён в `site-src/assets/js/app.js`. Скрипты загружаются **только после согласия** в cookie-баннере. Пока поля пустые, аналитика не запускается.

## WhatsApp и Telegram

- После отправки телефона квиз открывает WhatsApp **+7 700 262 64 25** с уже заполненным текстом заявки. На мобильном это переход в приложение, на компьютере — WhatsApp Web в новом окне.
- Для копии заявки в Telegram заполните `leadDelivery.telegram.botToken` и `leadDelivery.telegram.chatId`, затем установите `leadDelivery.telegram.enabled: true`. Используйте отдельного бота: токен в публичном `config.js` виден всем.
- Более безопасный вариант — `leadDelivery.endpoint`: Cloudflare Worker или Apps Script, который принимает `POST { lead }` и пересылает заявку в Telegram/WhatsApp. Пока endpoint пуст, автоматическая серверная доставка не заявляется.
- `contacts.telegramUrl` пока пуст: публичная ссылка на Telegram не выдумывается.

## Текущий статус интеграций

- WhatsApp и телефон: **настроены** (`+7 700 262 64 25`).
- Telegram: **код готов**, но токен бота и chat ID не заданы — нужны реальные значения.
- `leadDelivery.endpoint`: **не настроен**.
- Аналитика: **отключена** до заполнения ID и согласия.
- Проверка на реальном домене: выполняется после успешного push и завершения GitHub Actions.
