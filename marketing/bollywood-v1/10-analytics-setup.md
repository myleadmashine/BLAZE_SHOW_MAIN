# 10. Настройка аналитики

**Страница:** `/campaigns/bollywood-test/`
**Принцип:** IDs и endpoint пока пустые. Код подключения готов, но счётчики не запускаются без согласия и без реальных идентификаторов.

---

## 1. Где заполнять

Файл: `assets/js/config.js` (центральный, копируется в сборку).

```js
analytics: {
  ga4MeasurementId: "",          // G-XXXXXXXXXX
  googleAdsId: "",               // AW-XXXXXXXXX
  googleAdsConversionLabel: "",  // метка конверсии
  yandexMetricaId: "",           // только цифры
  clarityProjectId: ""
},
leadDelivery: {
  endpoint: "",                  // защищённый backend
  timeoutMs: 12000,
  telegram: { enabled: false, botToken: "", chatId: "" }
}
```

**Не** вставляйте Telegram bot token в публичный `config.js` и в файлы кампании. Отправка уведомлений — только через защищённый endpoint.

---

## 2. Согласие

- Баннер показывается, только если хотя бы один ID заполнен.
- «Разрешить аналитику» → `localStorage.blaze_consent_v1 = granted`.
- «Только необходимые» → `denied`.
- До согласия события не отправляются.
- После согласия: GA4, Google Ads, Яндекс Метрика, Clarity.

---

## 3. События

| Событие | Когда | Параметры |
|---|---|---|
| `page_view` | загрузка страницы | `campaign`, `ab_variant` |
| `video_play` | пользователь запустил видео | `player`, `provider`, `media_id` |
| `video_select` | переключил ролик | `player`, `index`, `media_id` |
| `bg_video_toggle` | включил/выключил фон | `state`, `media_id` |
| `gallery_filter` | выбрал категорию | `filter` |
| `gallery_open` | открыл фото | `index`, `category` |
| `quiz_view` | квиз отрисован | `step` |
| `quiz_start` | первое открытие квиза | `source`, `entry_interest` |
| `quiz_step` | переход по шагам | `step`, `step_id` |
| `lead_submit` | заявка сформирована | `method`, `delivery`, `event_type`, `guests`, `interactives` |
| `quiz_complete` | квиз завершён | `event_type`, `interactives` |
| `lead_whatsapp_open` | нажал кнопку WhatsApp | `delivery`, `event_type`, `interactives` |
| `consent_update` | решение по cookie | `analytics` |

Во все события автоматически добавляются `campaign` и `ab_variant`.

---

## 4. GA4

1. Создать свойство и поток для `myleadmashine.github.io`.
2. Вставить `ga4MeasurementId`.
3. В GA4 Admin → Events создать ключевые события: `lead_submit`, `lead_whatsapp_open`, `quiz_complete`.
4. Зарегистрировать пользовательское измерение `ab_variant` (scope: event) и `campaign`.
5. Проверить DebugView: открыть страницу с `?variant=A` и `?variant=B`, пройти квиз.

## 5. Google Ads

1. Вставить `googleAdsId` и `googleAdsConversionLabel`.
2. Импортировать конверсии из GA4 или настроить отдельный тег на `lead_submit`.
3. Не оптимизировать на `page_view`.
4. Включить отслеживание кликов по телефону и WhatsApp как микро-конверсии.

## 6. Яндекс Метрика

1. Вставить номер счётчика в `yandexMetricaId`.
2. Создать цели типа «JavaScript-событие» с именами: `lead_submit`, `lead_whatsapp_open`, `quiz_complete`, `quiz_start`.
3. Включить карту кликов и вебвизор только после согласия (сейчас вебвизор выключен).
4. Проверить, что цель `lead_submit` срабатывает один раз на заявку.

## 7. Microsoft Clarity

1. Вставить `clarityProjectId`.
2. Проверить маскирование персональных данных в записях (имя, телефон).
3. Не передавать в Clarity текстовые значения полей.

---

## 8. UTM и A/B

- UTM сохраняются в `sessionStorage` (`blaze_bollywood_utm_v1`).
- Если UTM нет, используется общий `blaze_utm` с основного сайта.
- `variant` сохраняется в `blaze_bollywood_variant_v1`.
- В заявку попадают UTM, вариант и `pageUrl`.
- Canonical всегда без query-параметров.

---

## 9. Endpoint заявок

Ожидаемый контракт:

```http
POST {endpoint}
Content-Type: application/json

{
  "lead": {
    "id": "...",
    "campaign": "bollywood-test",
    "name": "...",
    "phone": "...",
    "whatsapp": "...",
    "eventType": "...",
    "eventDate": "...",
    "guestCount": "...",
    "interactives": ["bollywood"],
    "interactiveLabels": ["Звёзды Болливуда"],
    "venue": { "unknown": false, "city": "...", "hall": "...", "address": "..." },
    "utm": {},
    "variant": "A",
    "pageUrl": "...",
    "consent": true
  },
  "site": "blaze-show",
  "campaign": "bollywood-test"
}
```

Ответ: любой `2xx` — успех. Остальное — ошибка; интерфейс предложит WhatsApp.

**Безопасность:** endpoint должен проверять origin, валидировать поля, ограничивать частоту и не логировать лишние персональные данные. Токены мессенджеров хранятся только на сервере.

---

## 10. Проверка перед запуском

- [ ] Заполнены реальные ID (или баннер скрыт).
- [ ] Нет токенов в публичных файлах.
- [ ] `?variant=A` и `?variant=B` дают одинаковый canonical.
- [ ] События видны в GA4 DebugView / Метрике.
- [ ] `lead_submit` не дублируется.
- [ ] WhatsApp открывается с текстом, начинающимся с `ЗАЯВКА BLAZE SHOW`.
- [ ] В заявке есть UTM и вариант.
- [ ] Endpoint отвечает 2xx на тестовую заявку.
- [ ] При ошибке endpoint показывается корректное сообщение.
- [ ] Персональные данные не уходят в рекламные пиксели.
