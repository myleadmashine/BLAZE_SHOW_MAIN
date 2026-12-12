# Tracking plan — BLAZE_SHOW_MAIN_3

Краткая рабочая версия. Полный план: `06-tracking-plan.md`.

## ID и статус

| Инструмент | Поле | Значение | Статус |
|---|---|---|---|
| GA4 | `ga4MeasurementId` | — | ожидает ID |
| Google Ads | `googleAdsId`, `googleAdsConversionLabel` | — | ожидает ID + label |
| Яндекс Метрика | `yandexMetricaId` | — | ожидает ID |
| Meta Pixel | `metaPixelId` | — | ожидает ID |
| Clarity | `clarityProjectId` | — | ожидает ID |
| Telegram | `contacts.telegramUrl` | — | ссылка скрыта |
| Email / endpoint | `contacts.email`, `leadDelivery.endpoint` | — | приём честно отключён |
| WhatsApp | `contacts.whatsappNumber` | +7 700 262 64 25 | работает |

Все ID добавляются только в `site-src/assets/js/config.js`. Не коммитить вымышленные значения.

## События

`page_view`, `quiz_view`, `quiz_start`, `quiz_step`, `lead_submit`, `quiz_complete`, `lead_whatsapp_open`, `whatsapp_click`, `phone_click`, `video_play`, `video_select`, `gallery_filter`, `gallery_open`, `consent_update`.

## Конверсии

1. `quiz_start` — вход в квиз.
2. `lead_submit` — заявка сформирована.
3. `lead_whatsapp_open` — переход в WhatsApp (основная).
4. `whatsapp_click` / `phone_click` — контакт.

## Приватность

- Consent: `localStorage.blaze_consent_v1` (`granted` / `denied`).
- До согласия трекинг не работает.
- PII (имя, телефон, email, ру рода, адрес) в аналитику не передаётся.
- UTM хранятся в `sessionStorage.blaze_main3_utm_v1`, в текст WhatsApp не попадают.
- В заявке остаётся только `Источник: BLAZE_SHOW_MAIN_3`.

## Проверка после подключения

- [ ] Баннер появляется только при наличии ID.
- [ ] Нет запросов к счётчикам до согласия.
- [ ] `page_view` — один раз после согласия.
- [ ] `quiz_step` показывает отвал по шагам.
- [ ] `lead_submit` и `lead_whatsapp_open` видны в GA4 DebugView и целях Метрики.
- [ ] В WhatsApp-сообщении нет UTM.
