# 06. План аналитики и трекинга — BLAZE_SHOW_MAIN_3

Кампания: `blaze-show-main-3`  
Метка источника: `BLAZE_SHOW_MAIN_3`  
Маршрут: `/campaigns/blaze-show-main-3/`

## 1. Статус интеграций

Все ID хранятся в `site-src/assets/js/config.js` → `analytics` и `contacts`. На момент публикации значения пустые — счётчики не загружаются, событие `page_view` уходит в очередь только после согласия и при наличии хотя бы одного ID.

| Система | Поле конфига | Статус | Условие запуска |
|---|---|---|---|
| GA4 | `ga4MeasurementId` | не задан | не загружается |
| Google Ads | `googleAdsId` + `googleAdsConversionLabel` | не задан | не загружается |
| Яндекс Метрика | `yandexMetricaId` | не задан | не загружается |
| Microsoft Clarity | `clarityProjectId` | не задан | не загружается |
| Meta Pixel | `metaPixelId` | не задан | не загружается |
| Telegram-уведомления | `contacts.telegramUrl` | не задан | ссылка скрыта |
| Email-приём заявок | `contacts.email` / `leadDelivery.endpoint` | не задан | честно отключён |
| WhatsApp | `contacts.whatsappNumber` | задан: +7 700 262 64 25 | основной канал заявки |

**Правило:** не подставлять вымышленные ID, не включать «заглушки» и не отправлять заявки в несуществующий endpoint.

## 2. Согласие и приватность

- Consent хранится в `localStorage` под ключом `blaze_consent_v1`: `granted` / `denied`.
- Баннер показывается только если есть хотя бы один аналитический ID.
- До согласия `track()` ничего не отправляет.
- `anonymize_ip: true` для GA4.
- В аналитику **не передаются**: имя, телефон, email, ру рода, адрес площадки, текст заявки, UTM в открытом виде как текст сообщения.
- UTM читаются из URL и sessionStorage (`blaze_main3_utm_v1`), используются как параметры аналитики; в WhatsApp-сообщение не попадают.
- В тексте заявки остаётся только метка источника `BLAZE_SHOW_MAIN_3`.

## 3. События

| Событие | Когда | Параметры | Назначение |
|---|---|---|---|
| `page_view` | загрузка и после согласия | `page`, `after_consent` | трафик |
| `quiz_view` | открытие квиза / шаг | `step` | воронка квиза |
| `quiz_start` | первый ответ | `source`, `entry_interest` | вход в квиз по CTA |
| `quiz_step` | переход вперёд/назад | `step`, `step_id`, `direction` | отвал по шагам |
| `lead_submit` | заявка сформирована, показан результат | `method`, `delivery`, `event_type`, `guests`, `package`, `interactives` | конверсия формы |
| `quiz_complete` | успешное завершение | `event_type`, `package` | завершение |
| `lead_whatsapp_open` | клик «Открыть WhatsApp с заявкой» | `method`, `delivery` | фактический переход в чат |
| `whatsapp_click` | клик по контакту WhatsApp | `source` | контактная конверсия |
| `phone_click` | клик по телефону | `source` | контактная конверсия |
| `video_play` | запуск видео | `player`, `provider`, `media_id` | вовлечение |
| `video_select` | переключение видео | `player`, `index`, `media_id` | вовлечение |
| `gallery_filter` | фильтр галереи | `filter` | интерес к категории |
| `gallery_open` | открытие фото | `index`, `category` | интерес к галерее |
| `consent_update` | согласие на аналитику | `analytics` | комплаенс |
| `bg_video_toggle` | фон hero (выключен по умолчанию) | `state`, `media_id` | не используется |

## 4. Ключевые конверсии

1. **Микроконверсия:** открытие квиза (`quiz_start`).
2. **Основная:** заявка сформирована (`lead_submit`).
3. **Подтверждённая:** переход в WhatsApp (`lead_whatsapp_open`).
4. **Контактная:** `whatsapp_click` / `phone_click`.

В GA4 назначить `lead_submit` и `lead_whatsapp_open` ключевыми событиями. В Метрике — цели `reachGoal` с теми же именами. В Google Ads использовать `lead_whatsapp_open` как основную конверсию, `lead_submit` — как промежуточную.

## 5. UTM-схема

```
utm_source=instagram|google|telegram|whatsapp|offline
utm_medium=cpc|social|referral|qr
utm_campaign=blaze_show_main_3
utm_content=<creative>
utm_term=<audience>
```

Сохраняются в `sessionStorage` и передаются в события. В тексте WhatsApp — только `Источник: BLAZE_SHOW_MAIN_3`.

## 6. Что проверить после подключения ID

- [ ] Cookie-баннер появляется только при наличии ID.
- [ ] До согласия сетевых запросов к аналитике нет.
- [ ] `page_view` уходит один раз после согласия.
- [ ] `quiz_start` содержит источник CTA.
- [ ] `lead_submit` не содержит PII.
- [ ] `lead_whatsapp_open` срабатывает до перехода в WhatsApp.
- [ ] В GA4 DebugView видны параметры, в Метрике — цели.
- [ ] В WhatsApp-сообщении нет UTM-строки.

## 7. Ограничения текущей версии

- Заявка не отправляется на сервер: endpoint пуст, результат честно сообщает, что заявка сформирована на странице.
- Telegram-ссылка скрыта, пока владелец не передаст реальный URL.
- Email скрыт, пока не задан реальный адрес.
- Рекламные кабинеты не связаны: нет ID и conversion label.
