/*
 * BLAZE SHOW — единый источник правды.
 * Меняйте тексты, медиа, цены, контакты и аналитику только здесь.
 * Этот файл автоматически копируется в опубликованную сборку GitHub Pages.
 */
window.BLAZE_CONFIG = {
  site: {
    name: "BLAZE SHOW",
    tagline: "Событие, которое запомнят",
    url: "https://myleadmashine.github.io/blaze-show-site/",
    city: "Алматы",
    country: "Казахстан",
    instagramUrl: "https://www.instagram.com/blaze.kz/",
    instagramLabel: "@blaze.kz",
    locale: "ru",
    lang: "ru",
    themeColor: "#101010"
  },

  contacts: {
    /* ВАЖНО: публикуйте только подтверждённый рабочий номер. Пока он не заполнен,
       сайт честно предлагает скопировать заявку и не подменяет отправку. */
    phoneDisplay: "",
    phoneLink: "",
    whatsappNumber: "",
    telegramUrl: "",
    email: ""
  },

  leadDelivery: {
    /* URL Cloudflare Worker / Apps Script, который принимает POST { lead }.
       Пока endpoint пуст, заявка формируется локально и передаётся в WhatsApp
       только после того, как whatsappNumber будет заполнен. */
    endpoint: "",
    producerLabel: "Продюсер BLAZE SHOW",
    timeoutMs: 12000
  },

  texts: {
    hero: {
      eyebrow: "BLAZE SHOW · АЛМАТЫ",
      title: "Событие,<br>которое <em>запомнят.</em>",
      lead: "Создаём яркие шоу, интерактивы и торжественные выходы, которые превращают гостей праздника в участников незабываемого события.",
      sub: "Не просто выступление артистов — эмоции, музыка и общая энергия вашего праздника.",
      proof: "99% гостей становятся частью праздника",
      proofEnabled: false,
      cta: "Узнать подробнее",
      secondary: "Смотреть видео",
      carouselLabel: "Видео Blaze Show"
    },
    batyr: {
      eyebrow: "ТОРЖЕСТВЕННЫЙ ВЫХОД",
      title: "Батыры — встречаем гостей с размахом!",
      subtitle: "Торжественный выход, национальный колорит и сопровождение кудалар — момент, который задаёт атмосферу всему празднику.",
      lead: "Батыры встречают гостей, создают эффектное появление, сопровождают кудалар и становятся частью главного торжественного момента.",
      accents: [
        "Встреча гостей",
        "Торжественный выход",
        "Сопровождение кудалар",
        "Национальные костюмы",
        "Согласованный сценарий и тайминг"
      ],
      cta: "Узнать подробнее",
      note: "Батыры — часть комплексной программы Blaze Show, а не отдельная услуга.",
      carouselLabel: "Видео батыров"
    },
    packages: {
      eyebrow: "ПРОГРАММЫ",
      title: "Три масштаба.<br><em>Один стандарт впечатления.</em>",
      note: "Открытые цены и понятный состав. Итоговый тайминг, доступность даты и детали фиксируются в коммерческом предложении.",
      discountNote: "После прохождения квиза — скидка до 10%.",
      silverCta: "Узнать подробнее",
      goldCta: "Узнать подробнее",
      platinumCta: "Обсудить Platinum"
    },
    extras: {
      eyebrow: "ДОПОЛНИТЕЛЬНО",
      title: "Усилить программу<br><em>можно отдельно.</em>",
      note: "Стоимость дополнительных форматов согласовывается индивидуально и не входит в фиксированные пакеты.",
      empty: "Дополнительные форматы появятся после подтверждения состава и стоимости."
    },
    gallery: {
      eyebrow: "ФОТОГАЛЕРЕЯ",
      title: "Blaze Show<br><em>на сцене и среди гостей.</em>",
      note: "Реальные кадры выступлений. Выберите направление или откройте фотографию на весь экран."
    },
    reviews: {
      eyebrow: "ВПЕЧАТЛЕНИЯ",
      title: "Эмоции, которые<br><em>остаются после вечера.</em>",
      note: "Видеоотзывы гостей и фрагменты мероприятий. Мы не публикуем вымышленные цитаты и имена."
    },
    shorts: {
      eyebrow: "ВИДЕО",
      title: "Blaze Show в движении.",
      subtitle: "Посмотрите, как проходят наши выступления на настоящих мероприятиях.",
      note: "Ролики открываются прямо на странице. Плеер YouTube может показывать собственные элементы платформы."
    },
    quiz: {
      eyebrow: "ПОДБОР ПРОГРАММЫ",
      title: "Подберите программу<br><em>для своего праздника.</em>",
      subtitle: "Всего 5 вопросов. За каждый ответ мы добавляем 2% скидки. В финале вы получите персональное предложение Blaze Show.",
      discountLabel: "Ваша скидка",
      next: "Далее",
      back: "Назад",
      finish: "Получить предложение",
      startsAt: "0%"
    },
    final: {
      eyebrow: "BLAZE SHOW",
      title: "Пусть этот вечер<br><em>будет не как все.</em>",
      cta: "Узнать подробнее",
      note: "Алматы · Казахстан"
    }
  },

  packages: {
    currency: "₸",
    discountPercent: 10,
    twoBatyrsOptionEnabled: false,
    twoBatyrsDiscountKzt: 50000,
    items: [
      {
        id: "silver",
        name: "BLAZE SILVER",
        badge: "ЛЁГКИЙ АКЦЕНТ",
        price: 299000,
        priceFrom: false,
        description: "Три танцевальных номера для яркого акцента в программе вечера.",
        features: [
          "3 танцевальных номера",
          "Согласование последовательности",
          "Подбор выступлений под тайминг мероприятия"
        ],
        quizDescription: "3 танцевальных номера",
        cta: "Узнать подробнее",
        featured: false,
        enabled: true
      },
      {
        id: "gold",
        name: "BLAZE GOLD",
        badge: "ГЛАВНОЕ ПРЕДЛОЖЕНИЕ",
        price: 899900,
        priceFrom: false,
        description: "Торжественное начало праздника и готовая шоу-программа в одном решении.",
        features: [
          "4 батыра",
          "Торжественный выход кудалар",
          "Сопровождение кудалар",
          "2 танцевальных номера",
          "1 интерактив",
          "Согласование сценария и тайминга"
        ],
        quizDescription: "2 танцевальных номера + 1 интерактив + 4 батыра + выход и сопровождение кудалар",
        cta: "Узнать подробнее",
        featured: true,
        enabled: true
      },
      {
        id: "platinum",
        name: "BLAZE PLATINUM",
        badge: "ПОД КЛЮЧ",
        price: 2500000,
        priceFrom: true,
        description: "Полноценная организация шоу-программы под ключ.",
        features: [
          "Индивидуальная концепция",
          "Сценарий и режиссура шоу",
          "Подбор артистов",
          "Несколько интерактивов",
          "Координация команды",
          "Дополнительные подрядчики и техническое обеспечение по утверждённой смете"
        ],
        quizDescription: "Индивидуальная программа под ключ",
        cta: "Обсудить Platinum",
        featured: false,
        enabled: true
      }
    ]
  },

  extras: {
    enabled: true,
    items: [
      {
        id: "flash-table-1",
        name: "Flash Table — формат 1",
        description: "Интерактив за столами, который вовлекает гостей в действие без длинной подготовки.",
        priceLabel: "Стоимость по запросу",
        media: "assets/media/poster-hero-07.webp",
        alt: "Flash Table Blaze Show",
        enabled: true
      },
      {
        id: "flash-table-2",
        name: "Flash Table — формат 2",
        description: "Другой сценарий застольного интерактива под ритм и настроение вечера.",
        priceLabel: "Стоимость по запросу",
        media: "assets/media/poster-hero-03.webp",
        alt: "Интерактив Flash Table на мероприятии",
        enabled: true
      },
      {
        id: "carnival",
        name: "Карнавал",
        description: "Яркий костюмированный блок с музыкой и вовлечением гостей в общее действие.",
        priceLabel: "Стоимость по запросу",
        media: "assets/media/poster-hero-05.webp",
        alt: "Карнавал Blaze Show с гостями",
        enabled: true
      },
      {
        id: "extra-interactives",
        name: "Дополнительные интерактивы",
        description: "Подбираются под формат события и сценарий ведущего.",
        priceLabel: "Стоимость по запросу",
        media: "",
        alt: "",
        enabled: false
      },
      {
        id: "ceremony",
        name: "Церемониальные услуги",
        description: "Регистрация и церемониальные форматы — после подтверждения состава.",
        priceLabel: "Стоимость по запросу",
        media: "",
        alt: "",
        enabled: false
      }
    ]
  },

  videos: {
    heroBackground: {
      provider: "youtube",
      id: "xv1-sr-89ms",
      title: "Blaze Show — атмосфера праздника",
      poster: "assets/media/bg-hero.webp",
      loop: true,
      muted: true,
      autoplay: true,
      enabled: true
    },
    heroCarousel: [
      { provider: "wistia", id: "fh3sidioha", title: "Звёзды Болливуда", caption: "Флешмоб с гостями", poster: "assets/media/poster-hero-01.webp", aspectRatio: "9 / 16", enabled: true },
      { provider: "wistia", id: "sx1i8mpjne", title: "Видеоотзыв гостей", caption: "Флешмоб Индия", poster: "assets/media/poster-hero-02.webp", aspectRatio: "9 / 16", enabled: true },
      { provider: "wistia", id: "oisn3re9ac", title: "Flash Table на Чимбулаке", caption: "Интерактив с гостями", poster: "assets/media/poster-hero-03.webp", aspectRatio: "9 / 16", enabled: true },
      { provider: "wistia", id: "7bjmxjnqsf", title: "Видеоотзыв гостей", caption: "Флешмоб Индия", poster: "assets/media/poster-hero-04.webp", aspectRatio: "9 / 16", enabled: true },
      { provider: "wistia", id: "altx9zuxu2", title: "Карнавал", caption: "Интерактив с гостями", poster: "assets/media/poster-hero-05.webp", aspectRatio: "9 / 16", enabled: true },
      { provider: "wistia", id: "ormmw7bfpu", title: "Видеоотзыв гостей", caption: "Флешмоб Индия", poster: "assets/media/poster-hero-06.webp", aspectRatio: "9 / 16", enabled: true },
      { provider: "wistia", id: "90274gzmlr", title: "Flash Table", caption: "Интерактив за столом", poster: "assets/media/poster-hero-07.webp", aspectRatio: "9 / 16", enabled: true },
      { provider: "wistia", id: "ioph7lksed", title: "Видеоотзыв гостей", caption: "Флешмоб Индия", poster: "assets/media/poster-hero-08.webp", aspectRatio: "9 / 16", enabled: true }
    ],
    batyrBackground: {
      provider: "youtube",
      id: "wMjaOZtEwvs",
      title: "Батыры Blaze Show",
      poster: "assets/media/bg-batyr.webp",
      loop: true,
      muted: true,
      autoplay: true,
      enabled: true
    },
    batyrCarousel: [
      { provider: "youtube", id: "wMjaOZtEwvs", title: "Торжественный выход батыров", caption: "Встреча гостей и выход кудалар", poster: "assets/media/bg-batyr.webp", aspectRatio: "16 / 9", enabled: true },
      { provider: "wistia", id: "owz7uufpqn", title: "Торжественный выход", caption: "Фрагмент программы Blaze Show", poster: "assets/media/poster-batyr-01.webp", aspectRatio: "9 / 16", enabled: true },
      { provider: "wistia", id: "4nnek73dvf", title: "Батыры и хостес", caption: "Встреча гостей", poster: "assets/media/poster-batyr-02.webp", aspectRatio: "16 / 9", enabled: true }
    ],
    shortsCarousel: [
      { provider: "youtube", id: "pZo7mJaDQDQ", title: "Blaze Show на мероприятии", caption: "Фрагмент выступления", poster: "assets/media/poster-shorts-01.webp", aspectRatio: "9 / 16", enabled: true },
      { provider: "youtube", id: "z63ufxM4-88", title: "Blaze Show на мероприятии", caption: "Фрагмент выступления", poster: "assets/media/poster-shorts-02.webp", aspectRatio: "9 / 16", enabled: true },
      { provider: "youtube", id: "icBP08MTgcc", title: "Blaze Show на мероприятии", caption: "Фрагмент выступления", poster: "assets/media/poster-shorts-03.webp", aspectRatio: "9 / 16", enabled: true },
      { provider: "youtube", id: "nt9EcNetZx0", title: "Blaze Show на мероприятии", caption: "Фрагмент выступления", poster: "assets/media/poster-shorts-04.webp", aspectRatio: "9 / 16", enabled: true },
      { provider: "youtube", id: "B9cH29uOoBE", title: "Blaze Show на мероприятии", caption: "Фрагмент выступления", poster: "assets/media/poster-shorts-05.webp", aspectRatio: "9 / 16", enabled: true },
      { provider: "youtube", id: "p9tWCo7qDT0", title: "Blaze Show на мероприятии", caption: "Фрагмент выступления", poster: "assets/media/poster-shorts-06.webp", aspectRatio: "9 / 16", enabled: true }
    ]
  },

  gallery: {
    enabled: true,
    categories: [
      { id: "all", label: "Все" },
      { id: "antre", label: "Антре" },
      { id: "batyrs", label: "Батыры" },
      { id: "kazakh", label: "Казахские" },
      { id: "latina", label: "Латина" },
      { id: "spanish", label: "Испанский" },
      { id: "lezginka", label: "Лезгинка" },
      { id: "classic", label: "Классика" },
      { id: "boogie", label: "Буги-вуги" }
    ],
    items: [
      { src: "assets/media/gallery/antre-01.webp", category: "antre", alt: "Антре Blaze Show на сцене", caption: "Антре", enabled: true },
      { src: "assets/media/gallery/antre-02.webp", category: "antre", alt: "Костюмированное антре Blaze Show", caption: "Антре", enabled: true },
      { src: "assets/media/gallery/batyrs-01.webp", category: "batyrs", alt: "Батыры Blaze Show в национальных костюмах", caption: "Батыры", enabled: true },
      { src: "assets/media/gallery/batyrs-02.webp", category: "batyrs", alt: "Торжественный выход батыров", caption: "Батыры", enabled: true },
      { src: "assets/media/gallery/batyrs-03.webp", category: "batyrs", alt: "Батыры и хостес на мероприятии", caption: "Батыры", enabled: true },
      { src: "assets/media/gallery/kazakh-01.webp", category: "kazakh", alt: "Казахский танец Blaze Show", caption: "Казахский танец", enabled: true },
      { src: "assets/media/gallery/kazakh-02.webp", category: "kazakh", alt: "Казахский костюм Blaze Show", caption: "Казахский танец", enabled: true },
      { src: "assets/media/gallery/kazakh-03.webp", category: "kazakh", alt: "Казахский сценический образ Blaze Show", caption: "Казахский танец", enabled: true },
      { src: "assets/media/gallery/latina-01.webp", category: "latina", alt: "Латина Blaze Show", caption: "Латина", enabled: true },
      { src: "assets/media/gallery/latina-02.webp", category: "latina", alt: "Латиноамериканский номер Blaze Show", caption: "Латина", enabled: true },
      { src: "assets/media/gallery/spanish-01.webp", category: "spanish", alt: "Испанский номер Blaze Show", caption: "Испанский", enabled: true },
      { src: "assets/media/gallery/spanish-02.webp", category: "spanish", alt: "Испанский танец Blaze Show", caption: "Испанский", enabled: true },
      { src: "assets/media/gallery/lezginka-01.webp", category: "lezginka", alt: "Лезгинка Blaze Show", caption: "Лезгинка", enabled: true },
      { src: "assets/media/gallery/lezginka-02.webp", category: "lezginka", alt: "Лезгинка на сцене", caption: "Лезгинка", enabled: true },
      { src: "assets/media/gallery/classic-01.webp", category: "classic", alt: "Классический номер Blaze Show на сцене", caption: "Классика", enabled: true },
      { src: "assets/media/gallery/classic-02.webp", category: "classic", alt: "Классический номер Blaze Show", caption: "Классика", enabled: true },
      { src: "assets/media/gallery/boogie-01.webp", category: "boogie", alt: "Буги-вуги Blaze Show", caption: "Буги-вуги", enabled: true },
      { src: "assets/media/gallery/boogie-02.webp", category: "boogie", alt: "Буги-вуги на мероприятии", caption: "Буги-вуги", enabled: true }
    ]
  },

  reviews: {
    enabled: true,
    items: [
      { type: "video", provider: "wistia", mediaId: "sx1i8mpjne", title: "Видеоотзыв гостей", caption: "Флешмоб Индия", poster: "assets/media/poster-review-01.webp", name: "", event: "", enabled: true },
      { type: "video", provider: "wistia", mediaId: "7bjmxjnqsf", title: "Видеоотзыв гостей", caption: "Флешмоб Индия", poster: "assets/media/poster-review-02.webp", name: "", event: "", enabled: true },
      { type: "video", provider: "wistia", mediaId: "ormmw7bfpu", title: "Видеоотзыв гостей", caption: "Флешмоб Индия", poster: "assets/media/poster-review-03.webp", name: "", event: "", enabled: true },
      { type: "video", provider: "wistia", mediaId: "ioph7lksed", title: "Видеоотзыв гостей", caption: "Флешмоб Индия", poster: "assets/media/poster-review-04.webp", name: "", event: "", enabled: true }
    ]
  },

  quiz: {
    enabled: true,
    discountPerStep: 2,
    maxDiscount: 10,
    title: "Подберите программу для своего праздника и получите скидку до 10%",
    subtitle: "Всего 5 вопросов. За каждый ответ мы добавляем 2% скидки. В финале вы получите персональное предложение Blaze Show.",
    steps: [
      {
        id: "eventType",
        type: "single",
        title: "Какой праздник мы сделаем незабываемым?",
        hint: "Выберите формат мероприятия.",
        options: ["Свадьба", "Корпоратив", "Частное мероприятие", "Қыз ұзату", "Құдалық", "Тұсаукесер", "Юбилей", "День рождения", "Тимбилдинг", "Тематический вечер", "Другое"]
      },
      {
        id: "eventDate",
        type: "date",
        title: "Выберите дату вашего праздника",
        hint: "Если дата ещё не определена — это не помешает пройти квиз.",
        unknownLabel: "Дата пока неизвестна"
      },
      {
        id: "guestCount",
        type: "single",
        title: "Сколько гостей разделят с вами этот праздник?",
        hint: "Достаточно примерного масштаба.",
        options: ["До 50 человек", "50–99 человек", "100–199 человек", "200–299 человек", "300+ человек"]
      },
      {
        id: "package",
        type: "package",
        title: "Выберите масштаб вашего шоу",
        hint: "Можно изменить ответ на предыдущих шагах — скидка и стоимость пересчитаются."
      },
      {
        id: "venue",
        type: "venue",
        title: "На какой площадке будем создавать праздник?",
        hint: "Если площадка ещё выбирается, отметьте этот вариант.",
        cityOptions: ["Алматы", "Пригород Алматы", "Другой город", "Площадка ещё выбирается"],
        cityLabel: "Город",
        hallLabel: "Название ресторана / банкетного зала",
        addressLabel: "Адрес (необязательно)",
        unknownLabel: "Площадка ещё выбирается"
      }
    ],
    contacts: {
      title: "Поздравляем! Вы заработали скидку 10%!",
      subtitle: "Оставьте контакты, и мы подготовим для вас персональное предложение.",
      nameLabel: "Ваше имя",
      phoneLabel: "Номер телефона",
      methodLabel: "Способ связи",
      consentLabel: "Согласен(на) на обработку персональных данных согласно",
      consentLink: "политике конфиденциальности",
      submit: "Получить предложение со скидкой 10%",
      whatsapp: "WhatsApp",
      telegram: "Telegram"
    },
    result: {
      title: "Ваша скидка 10% зафиксирована в персональном предложении!",
      subtitle: "Проверьте ответы и отправьте заявку удобным способом.",
      copy: "Скопировать заявку",
      download: "Скачать .txt",
      reset: "Заполнить заново",
      whatsapp: "Открыть WhatsApp с заявкой",
      telegram: "Отправить в Telegram",
      instagram: "Написать в Instagram",
      noContact: "Контакт для автоматической отправки пока не настроен. Скопируйте заявку или скачайте её — ответы не потеряются."
    }
  },

  analytics: {
    ga4MeasurementId: "",
    googleAdsId: "",
    googleAdsConversionLabel: "",
    yandexMetricaId: "",
    clarityProjectId: ""
  },

  seo: {
    title: "BLAZE SHOW — шоу-программы, танцы и интерактивы на свадьбу и корпоратив в Алматы.",
    description: "BLAZE SHOW — премиальные шоу-программы, батыры, индийский флешмоб, танцевальные интерактивы и организация праздников в Алматы. Выберите программу и получите персональное предложение со скидкой до 10%."
  }
};
