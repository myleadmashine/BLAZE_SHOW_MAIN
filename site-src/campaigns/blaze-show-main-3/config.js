/*
 * BLAZE SHOW — кампания BLAZE_SHOW_MAIN_3 «Звёзды Болливуда в Алматы».
 *
 * Все цены, тексты, медиа, контакты, ссылки, свободные слоты и ID аналитики
 * этой страницы редактируются только здесь. Основной сайт и его конфиг
 * (../../assets/js/config.js) не меняются.
 *
 * Контакты и аналитика берутся из канонического конфига сайта, чтобы номер
 * телефона и счётчики не расходились между страницами.
 */
window.BLAZE_MAIN3_CONFIG = {
  campaign: {
    id: "blaze-show-main-3",
    name: "Звёзды Болливуда в Алматы",
    sourceLabel: "BLAZE_SHOW_MAIN_3",
    baseUrl: "https://myleadmashine.github.io/BLAZE_SHOW_MAIN/campaigns/blaze-show-main-3/",
    canonical: "https://myleadmashine.github.io/BLAZE_SHOW_MAIN/campaigns/blaze-show-main-3/",
    city: "Алматы",
    currency: "₸",
    storageKey: "blaze_main3_quiz_v2",
    utmStorageKey: "blaze_main3_utm_v1"
  },

  seo: {
    title: "BLAZE SHOW — Звёзды Болливуда, батыры и шоу-программы на свадьбу в Алматы",
    description: "Звёзды Болливуда, интерактивы с гостями, Флеш-стол, Карнавал, батыры и танцевальные шоу на свадьбы, Құдалық, юбилеи и корпоративы в Алматы. Подберите программу Blaze Show для своего праздника."
  },

  hero: {
    eyebrow: "BLAZE SHOW · АЛМАТЫ",
    title: "ЗВЁЗДЫ БОЛЛИВУДА",
    titleAccent: "В АЛМАТЫ",
    utp: "Пригласите шоу болливудских звёзд на свой праздник — и превратите гостей в участников яркого индийского шоу!",
    lead: "Живая индийская атмосфера, яркое сценическое выступление и интерактив, к которому хочется присоединиться. Вечер, где гости не просто наблюдают за шоу, а становятся частью происходящего.",
    formats: "Для свадеб, Құдалық, юбилеев, дней рождения и корпоративов.",
    primaryCta: "Подобрать программу для моего праздника",
    secondaryCta: "Посмотреть выступление",
    note: "6 вопросов · 2 минуты · без обязательного звонка. Участие гостей добровольное.",
    bgVideo: false
  },

  monthly: {
    enabled: true,
    /*
     * remainingSlots — только реальное число, синхронизированное с расписанием.
     * null = блок ограниченности не показывается. Не ставьте сюда «примерное»
     * число: страница не должна создавать искусственный дефицит.
     */
    remainingSlots: null,
    slotsUpdatedAt: "",
    monthTemplate: "Планируете праздник в {month}? Проверим время под вашу дату — без обязательств.",
    slotsTemplate: "На этот месяц осталось {count} свободных временных слотов."
  },

  /* Блок 1. Главный оффер */
  offer: {
    eyebrow: "ГЛАВНЫЙ ПРОДУКТ · ЗВЁЗДЫ БОЛЛИВУДА",
    title: "Пусть ваш праздник<br><em>превратится в настоящий Болливуд!</em>",
    lead: "Представьте: начинается яркое индийское выступление, артисты захватывают внимание зала, музыка задаёт настроение, а затем гости сами начинают повторять движения и подключаться к общей танцевальной сцене.",
    lead2: "Не нужно иметь танцевальный опыт. Движения показывают на месте, участие добровольное, а механика подстраивается под формат мероприятия.",
    points: [
      { title: "Яркое начало", text: "Выход артистов сразу переключает внимание зала с телефонов и разговоров на сцену." },
      { title: "Вовлечение гостей", text: "Гости не остаются зрителями: кто-то выходит в круг, кто-то подключается со своего места." },
      { title: "Понятные движения", text: "Никакой хореографии наизусть. Артисты показывают простые движения в ритме." },
      { title: "Участие со своих мест", text: "Не нужно выходить на сцену или вставать перед всем залом — формат комфортен и для старших." },
      { title: "Совместный финал", text: "Обе стороны праздника танцуют вместе — момент, который объединяет гостей." },
      { title: "Фото и видео", text: "Общий круг, эмоции и финал остаются в качественных кадрах на память." }
    ],
    cta: "Хочу такой праздник",
    secondary: "Сначала посмотреть",
    note: "Мы не обещаем, что выйдут танцевать все. Формат строится так, чтобы участие было добровольным и комфортным — и для гостей, и для вас."
  },

  stages: {
    eyebrow: "КАК ЭТО ПРОИСХОДИТ",
    title: "Три шага —<br><em>и зал уже ваш.</em>",
    lead: "Без репетиций и давления. Гости проходят путь от «что происходит?» до общего финала — в своём темпе.",
    items: [
      {
        number: "01",
        title: "Артисты забирают внимание",
        text: "Выход, костюмы и музыка. Первые секунды решают: гости откладывают телефоны и смотрят.",
        image: "../../assets/media/blaze-main-3/01-bollywood/bollywood-stage.webp",
        alt: "Артисты Blaze Show начинают индийское выступление в банкетном зале",
        position: "center 38%"
      },
      {
        number: "02",
        title: "Гости пробуют без риска",
        text: "Артисты показывают движения, которые повторяются на месте. Ошибиться невозможно — все двигаются в одном ритме.",
        image: "../../assets/media/blaze-main-3/01-bollywood/bollywood-guests.webp",
        alt: "Гости повторяют простые движения индийского флешмоба",
        position: "center 42%"
      },
      {
        number: "03",
        title: "Вечер получает общий финал",
        text: "Кто хочет — выходит в круг, кто нет — поддерживает из зала. В финале празднуют обе стороны.",
        image: "../../assets/media/blaze-main-3/01-bollywood/bollywood-finale.webp",
        alt: "Гости и артисты танцуют в общем финале индийского флешмоба",
        position: "center 35%"
      }
    ],
    note: "Момент выхода и продолжительность согласуем с ведущим, организатором и площадкой — тайминг банкета не ломается.",
    cta: "Хочу такой финал"
  },

  videos: {
    heroBackground: {
      provider: "youtube",
      id: "xv1-sr-89ms",
      title: "Индийский Болливуд — атмосфера праздника",
      poster: "../../assets/media/blaze-main-3/01-bollywood/hero-horizontal.webp",
      enabled: false,
      aspectRatio: "16 / 9"
    },
    main: [
      {
        provider: "wistia",
        id: "fh3sidioha",
        title: "Звёзды Болливуда: индийский флешмоб с гостями",
        caption: "Артисты начинают — гости присоединяются к общему финалу",
        poster: "../../assets/media/blaze-main-3/01-bollywood/bollywood-vertical.webp",
        aspectRatio: "9 / 16",
        duration: 63,
        enabled: true
      },
      {
        provider: "wistia",
        id: "7bjmxjnqsf",
        title: "Индийское шоу: реакция гостей",
        caption: "Гости после выступления делятся впечатлениями",
        poster: "../../assets/media/blaze-main-3/01-bollywood/bollywood-01.webp",
        aspectRatio: "9 / 16",
        duration: 15,
        enabled: true
      },
      {
        provider: "youtube",
        id: "xv1-sr-89ms",
        title: "Индийский флешмоб Blaze Show",
        caption: "Главный индийский ролик",
        poster: "../../assets/media/blaze-main-3/01-bollywood/hero-horizontal.webp",
        aspectRatio: "16 / 9",
        duration: 30,
        enabled: true
      }
    ],
    interactive: [
      {
        provider: "wistia",
        id: "oisn3re9ac",
        title: "Флеш-стол на выезде",
        caption: "Гости в общем кругу на открытой площадке",
        poster: "../../assets/media/blaze-main-3/02-flash-table/flash-table-01.webp",
        aspectRatio: "9 / 16",
        duration: 57,
        enabled: true
      },
      {
        provider: "wistia",
        id: "90274gzmlr",
        title: "Флеш-стол в банкетном зале",
        caption: "Гости за разными столами включаются одновременно",
        poster: "../../assets/media/blaze-main-3/02-flash-table/flash-table-02.webp",
        aspectRatio: "9 / 16",
        duration: 55,
        enabled: true
      },
      {
        provider: "wistia",
        id: "altx9zuxu2",
        title: "Карнавал с гостями",
        caption: "Общий праздник, в котором гости раскрываются",
        poster: "../../assets/media/blaze-main-3/03-carnival/carnival-01.webp",
        aspectRatio: "9 / 16",
        duration: 70,
        enabled: true
      }
    ],
    batyr: [
      {
        provider: "youtube",
        id: "wMjaOZtEwvs",
        title: "Батыры: встреча гостей",
        caption: "Четыре батыра в национальных костюмах",
        poster: "../../assets/media/blaze-main-3/04-batyrs/batyrs-01.webp",
        aspectRatio: "9 / 16",
        enabled: true
      },
      {
        provider: "wistia",
        id: "owz7uufpqn",
        title: "Батыры: торжественный выход",
        caption: "Сопровождение молодожёнов и кудалар",
        poster: "../../assets/media/blaze-main-3/04-batyrs/batyrs-02.webp",
        aspectRatio: "9 / 16",
        enabled: true
      },
      {
        provider: "wistia",
        id: "4nnek73dvf",
        title: "Батыры: фрагмент программы",
        caption: "Национальные костюмы и постановка выхода",
        poster: "../../assets/media/blaze-main-3/04-batyrs/batyrs-03.webp",
        aspectRatio: "9 / 16",
        enabled: true
      },
      {
        provider: "wistia",
        id: "3qq20rqm23",
        title: "Полное шоу: вывод невесты, батыры и танцы",
        caption: "Полная запись фрагмента свадебной программы",
        poster: "../../assets/media/blaze-main-3/04-batyrs/batyrs-01.webp",
        aspectRatio: "9 / 16",
        enabled: true
      }
    ],
    general: [
      {
        provider: "drive",
        id: "1wIopZJnrHW4vJkCV2DdThWB-oyhYEKcn",
        title: "Общий индийский флешмоб",
        caption: "Артисты и гости в общем круге",
        poster: "../../assets/media/blaze-main-3/01-bollywood/bollywood-01.webp",
        aspectRatio: "9 / 16",
        enabled: true
      },
      {
        provider: "drive",
        id: "1Zy_EC280N6vYqJextPMl5JFDxu0Qenal",
        title: "Тайны Индии с участием гостей вечера",
        caption: "Bollywood Show: гости включаются в программу",
        poster: "../../assets/media/blaze-main-3/01-bollywood/bollywood-guests.webp",
        aspectRatio: "16 / 9",
        enabled: true
      },
      {
        provider: "drive",
        id: "1icfYY_yil5xXlDEQp5OZ8QBkO2TU3Gue",
        title: "Праздник «Звёзды Болливуда», ресторан",
        caption: "Фрагмент выступления на банкетной площадке",
        poster: "../../assets/media/blaze-main-3/01-bollywood/bollywood-stage.webp",
        aspectRatio: "16 / 9",
        enabled: true
      },
      {
        provider: "drive",
        id: "1Ct2NSd6WSC_hZtoOzpjM1EELlfqHXZb1",
        title: "Индийский батл вживую",
        caption: "Энергия зала и реакция гостей",
        poster: "../../assets/media/blaze-main-3/01-bollywood/bollywood-finale.webp",
        aspectRatio: "9 / 16",
        enabled: true
      }
    ]
  },

  /* Блок 2. Флеш-стол */
  flashTable: {
    eyebrow: "ИНТЕРАКТИВ · ФЛЕШ-СТОЛ",
    title: "Две стороны праздника.<br><em>Одна большая команда!</em>",
    lead: "Знакомая ситуация: гости со стороны жениха сидят отдельно, гости со стороны невесты — отдельно. Многие знакомятся только за столом.",
    lead2: "Флеш-стол меняет эту атмосферу. Мы запускаем интерактив, в котором участники разных сторон включаются в игровое соперничество и показывают, кто зажжёт ярче. Формат «стенка на стенку»: гости соревнуются, поддерживают друг друга и становятся частью общего веселья.",
    note: "Показываем реальные видео именно этого интерактива. Формат и момент выхода согласуем с ведущим и площадкой.",
    variants: [
      { name: "Выездной формат", text: "Для площадки, где гости в одном пространстве: двор, терраса, зона перед сценой. Движение идёт по кругу — включаться удобно." },
      { name: "Формат за столами", text: "Для классического банкета: гости участвуют со своих мест, рассадку менять не нужно." }
    ],
    cta: "Хочу, чтобы стороны подружились"
  },

  /* Блок 3. Карнавал */
  carnival: {
    eyebrow: "ИНТЕРАКТИВ · КАРНАВАЛ",
    title: "Раскрепостите гостей —<br><em>пусть праздник оживёт!</em>",
    lead: "Карнавал помогает гостям раскрыться, познакомиться друг с другом и почувствовать себя частью общего события.",
    lead2: "Добавьте в программу момент, когда люди не просто сидят за столами, а общаются, двигаются и получают удовольствие от происходящего.",
    note: "Только реальные фото и видео Карнавала. Продолжительность и место в программе согласуем с таймингом вечера.",
    cta: "Хочу Карнавал"
  },

  /* Блок 4. Батыры */
  batyrs: {
    eyebrow: "БАТЫРЫ",
    title: "Как встретить гостей так,<br><em>чтобы они сразу почувствовали масштаб праздника?</em>",
    lead: "Четыре батыра в выразительных национальных костюмах встречают гостей за час до начала мероприятия. Образы напоминают национальных героев и создают торжественную атмосферу ещё до того, как гости займут свои места.",
    points: [
      "4 батыра в национальных костюмах",
      "Встреча гостей за 1 час до мероприятия",
      "Обозначение ру рода жениха и невесты",
      "Торжественный выход молодожёнов",
      "Сопровождение кудалар",
      "Символическая передача семейного очага в свадебном сценарии"
    ],
    scenarios: [
      { label: "Свадьба", text: "Встреча гостей, выход молодожёнов, сопровождение кудалар и символическая передача очага. Старшее поколение видит уважение к традиции, гости — масштаб." },
      { label: "Юбилей", text: "Торжественный выход юбиляра и встреча гостей. Главный человек вечера сразу оказывается в центре внимания." },
      { label: "Детский праздник", text: "Появление именинника в центре внимания. Формат адаптируем под возраст и сценарий." },
      { label: "Корпоратив", text: "Выход руководителя или главного героя вечера. Национальный колорит добавляет событию статус." }
    ],
    note: "Сценарий выхода согласуем заранее. Для свадьбы ру рода жениха и невесты указываются отдельно.",
    cta: "Хочу встретить гостей по-казахски"
  },

  /* Блок 5. Танцевальные программы */
  dances: {
    eyebrow: "ТАНЦЕВАЛЬНЫЕ ПРОГРАММЫ",
    title: "От эффектного открытия<br><em>до финального акцента вечера</em>",
    lead: "Один номер открывает вечер, другой делает паузу ярче, третий ставит финальный акцент. Собираем программу не по прайсу, а по сценарию вашего вечера.",
    items: [
      { name: "Антре", benefit: "Первый выход, который собирает внимание зала и задаёт темп вечеру.", category: "antre" },
      { name: "Казахский танец", benefit: "Дань традиции и уважение к старшему поколению — без пафоса.", category: "kazakh" },
      { name: "Латина", benefit: "Добавляет огня и движения в момент, когда вечеру нужен новый ритм.", category: "latina" },
      { name: "Испанский танец", benefit: "Темперамент и элегантность для момента, который хочется снять на видео.", category: "spanish" },
      { name: "Лезгинка", benefit: "Энергия, после которой гостям сложно усидеть на месте.", category: "lezginka" },
      { name: "Классика", benefit: "Изящная пауза и ощущение торжества — для церемониальной части.", category: "classical" },
      { name: "Буги-вуги", benefit: "Драйв и юмор, чтобы разрядить зал перед продолжением банкета.", category: "boogie-woogie" }
    ],
    note: "Это именно буги-вуги, не рок-н-ролл. В программу берём только номера и материалы, права на которые подтверждены.",
    cta: "Собрать программу под мой вечер"
  },

  /* Блок 6. Международный опыт */
  international: {
    eyebrow: "МЕЖДУНАРОДНЫЙ ОПЫТ",
    title: "Артисты, которые<br><em>представляли Казахстан за рубежом.</em>",
    lead: "Профессиональный состав Blaze Show участвовал в культурных мероприятиях за пределами Казахстана: Китай, Германия, Австрия, Украина. В 2023 году артисты выступили в Индии, в Нью-Дели. Для вас это не обещание, а опыт работы на разных площадках и с разной публикой.",
    facts: [
      { value: "Китай", label: "культурные мероприятия" },
      { value: "Германия", label: "культурные мероприятия" },
      { value: "Австрия", label: "культурные мероприятия" },
      { value: "Украина", label: "культурные мероприятия" },
      { value: "Индия", label: "выступление, 2023 год" }
    ],
    note: "Имена, дипломы и награды публикуем только после подтверждения. На фото — реальные кадры из Индии: сцена, площадка и поездка артистов.",
    india: {
      eyebrow: "ИНДИЯ · 2023 · РЕАЛЬНЫЕ КАДРЫ",
      title: "Мы были там.<br><em>Вот доказательства.</em>",
      lead: "Это реальные кадры, а не обещания «когда-нибудь». Видео и фотографии с выступления в Нью-Дели: сцена, костюмы, посольская площадка и поездка к Тадж-Махалу.",
      video: {
        provider: "drive",
        id: "1o_d0E2IVHksaGbW5eYLikg1r8ZJB58qn",
        title: "Blaze Show в Индии: выступление в Нью-Дели",
        caption: "Фрагмент выступления, 2023",
        poster: "../../assets/media/blaze-main-3/12-india/india-flag.webp",
        aspectRatio: "16 / 9",
        enabled: true
      },
      photos: [
        { src: "../../assets/media/blaze-main-3/12-india/india-flag.webp", caption: "Нью-Дели · мероприятие посольства Казахстана в Индии", alt: "Артисты Blaze Show и гости на сцене с флагом Индии, Нью-Дели", orientation: "wide" },
        { src: "../../assets/media/blaze-main-3/12-india/india-new-delhi.webp", caption: "Выступление на сцене · Нью-Дели, 2023", alt: "Артисты Blaze Show в национальных костюмах на сцене в Нью-Дели", orientation: "wide" },
        { src: "../../assets/media/blaze-main-3/12-india/india-taj-mahal.webp", caption: "Тадж-Махал · поездка в Индию", alt: "Артисты Blaze Show на фоне Тадж-Махала", orientation: "tall" },
        { src: "../../assets/media/blaze-main-3/12-india/india-itc-maurya.webp", caption: "Отель ITC Maurya · Нью-Дели", alt: "Артисты Blaze Show у отеля ITC Maurya в Нью-Дели", orientation: "tall" }
      ]
    },
    cta: "Обсудить программу"
  },

  /* Пакеты */
  pricing: {
    eyebrow: "ПАКЕТЫ",
    title: "Три состава.<br><em>Один понятный счёт.</em>",
    lead: "Без скрытых доплат и «уточним позже»: вы видите, что входит в каждый пакет. Если сомневаетесь — продюсер соберёт состав под ваш вечер и назовёт итоговую стоимость.",
    currency: "₸",
    silverFrom: 125000,
    silverInteractiveFrom: 125000,
    danceNumberPrice: 125000,
    minimumDanceCount: 3,
    silverDanceBundle: 375000,
    goldPrice: 899000,
    platinumFrom: 2500000,
    note: "Стоимость окончательного состава фиксируется в коммерческом предложении после проверки даты и площадки.",
    depositTitle: "Как закрепляется дата",
    depositText: "Время выступления согласовывается заранее. Мы учитываем площадку, логистику и время перемещения команды между мероприятиями, чтобы прибыть к согласованному временному слоту.",
    depositNote: "После подтверждения даты, состава программы и условий договора предоплата 10% закрепляет за вами согласованный временной слот. Дата не считается забронированной до подтверждения условий и получения предоплаты.",
    packages: [
      {
        id: "silver",
        name: "BLAZE SILVER",
        kicker: "ЛЁГКИЙ АКЦЕНТ",
        price: "от 125 000 ₸",
        priceNote: "Три танцевальных номера — 375 000 ₸",
        description: "Выберите яркий акцент для своего вечера: полноценную танцевальную подборку или один из трёх интерактивов, которые вовлекают гостей в происходящее.",
        includes: [
          "3 танцевальных номера или один интерактив на выбор",
          "Интерактив 1 — «Звёзды Болливуда»",
          "Интерактив 2 — «Флеш-стол»",
          "Интерактив 3 — «Карнавал»",
          "Согласование последовательности и тайминга"
        ],
        footnote: "При заказе только танцевальных номеров действует минимальный заказ — 3 номера. Ориентир стоимости номера — 125 000 ₸.",
        cta: "Подобрать Silver"
      },
      {
        id: "gold",
        name: "BLAZE GOLD",
        kicker: "ГЛАВНОЕ ПРЕДЛОЖЕНИЕ",
        badge: "ВЫГОДНЫЙ ПАКЕТ",
        price: "899 000 ₸",
        priceNote: "Батыры + 2 танца + интерактив в подарок",
        description: "Вам не нужно отдельно искать исполнителей для встречи гостей, торжественного выхода и интерактивной части. В одном пакете объединены батыры, танцевальные номера и дополнительный интерактив.",
        includes: [
          "Четыре батыра в национальных костюмах",
          "Встреча гостей за час до начала мероприятия",
          "Торжественное появление и сопровождение молодожёнов / кудалар",
          "Два танцевальных номера",
          "Один интерактив на выбор в подарок"
        ],
        footnote: "Ру рода стороны жениха и стороны невесты обозначаются отдельно. В свадебном сценарии используется символическая передача семейного очага.",
        cta: "Выбрать выгодный Gold"
      },
      {
        id: "platinum",
        name: "BLAZE PLATINUM",
        kicker: "ПОД КЛЮ",
        price: "от 2 500 000 ₸",
        priceNote: "Полная шоу-программа под ключ",
        description: "Для тех, кто хочет не просто заказать отдельные номера, а получить целостную шоу-программу для большого события. Мы разрабатываем концепцию, формируем состав артистов, объединяем танцевальные выступления и интерактивы в единый сценарий и координируем программу.",
        includes: [
          "Разработка концепции",
          "Индивидуальный сценарий",
          "Подбор артистов",
          "Танцевальные выступления",
          "Интерактивные блоки",
          "Постановка и режиссура",
          "Координация команды",
          "Технические и организационные задачи по утверждённой спецификации"
        ],
        footnote: "Итоговая смета и состав согласуются индивидуально. Цена указана как «от».",
        cta: "Обсудить Platinum"
      }
    ]
  },

  gallery: {
    eyebrow: "ФОТОГАЛЕРЕЯ",
    title: "Посмотрите<br><em>как это выглядит.</em>",
    lead: "Кадры программы: костюмы, эмоции гостей, общий круг. Откройте категорию, чтобы понять, как это будет выглядеть у вас.",
    note: "Часть фотографий содержит прежний логотип Blaze Show. Новый логотип на них не накладывается.",
    cta: "Хочу так же",
    categories: [
      { id: "all", label: "Все" },
      { id: "bollywood", label: "01 · Звёзды Болливуда" },
      { id: "flash-table", label: "02 · Флеш-стол" },
      { id: "carnival", label: "03 · Карнавал" },
      { id: "batyrs", label: "04 · Батыры" },
      { id: "antre", label: "05 · Антре" },
      { id: "kazakh", label: "06 · Казахский танец" },
      { id: "latina", label: "07 · Латина" },
      { id: "spanish", label: "08 · Испанский танец" },
      { id: "lezginka", label: "09 · Лезгинка" },
      { id: "classical", label: "10 · Классика" },
      { id: "boogie-woogie", label: "11 · Буги-вуги" }
    ],
    items: [
      { src: "../../assets/media/blaze-main-3/01-bollywood/hero-horizontal.webp", category: "bollywood", caption: "«Звёзды Болливуда» — общий кадр программы", alt: "Артисты и гости на шоу «Звёзды Болливуда» Blaze Show", orientation: "wide", enabled: true },
      { src: "../../assets/media/blaze-main-3/01-bollywood/bollywood-vertical.webp", category: "bollywood", caption: "Афиша «Звёзды Болливуда»", alt: "Вертикальная афиша шоу «Звёзды Болливуда в Алматы»", orientation: "tall", enabled: true },
      { src: "../../assets/media/blaze-main-3/01-bollywood/bollywood-01.webp", category: "bollywood", caption: "Индийский флешмоб в зале", alt: "Гости и артисты на индийском флешмобе Blaze Show", orientation: "tall", enabled: true },
      { src: "../../assets/media/blaze-main-3/01-bollywood/bollywood-guests.webp", category: "bollywood", caption: "Гости повторяют движения", alt: "Гости повторяют простые движения индийского флешмоба", orientation: "tall", enabled: true },
      { src: "../../assets/media/blaze-main-3/01-bollywood/bollywood-finale.webp", category: "bollywood", caption: "Финальный круг", alt: "Участники индийского флешмоба в финальном круге", orientation: "tall", enabled: true },
      { src: "../../assets/media/blaze-main-3/01-bollywood/bollywood-stage.webp", category: "bollywood", caption: "Начало выступления", alt: "Артисты Blaze Show начинают индийское выступление", orientation: "tall", enabled: true },
      { src: "../../assets/media/blaze-main-3/02-flash-table/flash-table-01.webp", category: "flash-table", caption: "Флеш-стол: команда ведущих", alt: "Артисты флеш-стола Blaze Show в красных костюмах", orientation: "tall", enabled: true },
      { src: "../../assets/media/blaze-main-3/02-flash-table/flash-table-02.webp", category: "flash-table", caption: "Флеш-стол на площадке", alt: "Команда флеш-стола перед выступлением", orientation: "tall", enabled: true },
      { src: "../../assets/media/blaze-main-3/02-flash-table/flash-table-03.webp", category: "flash-table", caption: "Флеш-стол с гостями", alt: "Гости участвуют во флеш-столе на мероприятии", orientation: "tall", enabled: true },
      { src: "../../assets/media/blaze-main-3/03-carnival/carnival-01.webp", category: "carnival", caption: "Карнавал с гостями", alt: "Гости танцуют в карнавальном интерактиве Blaze Show", orientation: "tall", enabled: true },
      { src: "../../assets/media/blaze-main-3/03-carnival/carnival-02.webp", category: "carnival", caption: "Гости раскрываются", alt: "Гости и артисты в карнавальном танце", orientation: "tall", enabled: true },
      { src: "../../assets/media/blaze-main-3/03-carnival/carnival-03.webp", category: "carnival", caption: "Общее веселье", alt: "Общий карнавальный танец с гостями", orientation: "tall", enabled: true },
      { src: "../../assets/media/blaze-main-3/03-carnival/carnival-04.webp", category: "carnival", caption: "Финал карнавала", alt: "Финальный момент карнавала с участием гостей", orientation: "tall", enabled: true },
      { src: "../../assets/media/blaze-main-3/04-batyrs/batyrs-01.webp", category: "batyrs", caption: "Батыры: встреча гостей", alt: "Четыре батыра в национальных костюмах встречают гостей", orientation: "tall", enabled: true },
      { src: "../../assets/media/blaze-main-3/04-batyrs/batyrs-02.webp", category: "batyrs", caption: "Батыры: встреча гостей у входа", alt: "Батыры с щитом и национальным реквизитом", orientation: "tall", enabled: true },
      { src: "../../assets/media/blaze-main-3/04-batyrs/batyrs-03.webp", category: "batyrs", caption: "Батыры на свадебном выходе", alt: "Батыры сопровождают свадебный выход", orientation: "tall", enabled: true },
      { src: "../../assets/media/blaze-main-3/05-antre/antre-01.webp", category: "antre", caption: "Антре: открытие вечера", alt: "Артисты исполняют зажигательное антре", orientation: "tall", enabled: true },
      { src: "../../assets/media/blaze-main-3/05-antre/antre-02.webp", category: "antre", caption: "Антре: сценический номер", alt: "Сценический номер антре Blaze Show", orientation: "tall", enabled: true },
      { src: "../../assets/media/blaze-main-3/05-antre/antre-03.webp", category: "antre", caption: "Антре: артисты программы", alt: "Артисты Blaze Show в костюмах для антре", orientation: "tall", enabled: true },
      { src: "../../assets/media/blaze-main-3/06-kazakh/kazakh-01.webp", category: "kazakh", caption: "Казахский танец", alt: "Артисты в казахских национальных костюмах", orientation: "tall", enabled: true },
      { src: "../../assets/media/blaze-main-3/06-kazakh/kazakh-02.webp", category: "kazakh", caption: "Казахский танец на выезде", alt: "Казахский танец на открытой площадке", orientation: "tall", enabled: true },
      { src: "../../assets/media/blaze-main-3/06-kazakh/kazakh-03.webp", category: "kazakh", caption: "Национальный характер", alt: "Выступление в казахских национальных костюмах", orientation: "tall", enabled: true },
      { src: "../../assets/media/blaze-main-3/07-latina/latina-01.webp", category: "latina", caption: "Латина", alt: "Пара исполняет латиноамериканский танец", orientation: "tall", enabled: true },
      { src: "../../assets/media/blaze-main-3/07-latina/latina-02.webp", category: "latina", caption: "Латина: сценический образ", alt: "Артисты в костюмах для латины", orientation: "tall", enabled: true },
      { src: "../../assets/media/blaze-main-3/07-latina/latina-03.webp", category: "latina", caption: "Латина: ритм вечера", alt: "Латиноамериканский танец на мероприятии", orientation: "tall", enabled: true },
      { src: "../../assets/media/blaze-main-3/08-spanish/spanish-01.webp", category: "spanish", caption: "Испанский танец", alt: "Испанский танец в красном платье", orientation: "tall", enabled: true },
      { src: "../../assets/media/blaze-main-3/08-spanish/spanish-02.webp", category: "spanish", caption: "Испанский танец: темперамент", alt: "Артистка исполняет испанский танец", orientation: "tall", enabled: true },
      { src: "../../assets/media/blaze-main-3/08-spanish/spanish-03.webp", category: "spanish", caption: "Испанский танец: движение", alt: "Движение испанского танца на сцене", orientation: "tall", enabled: true },
      { src: "../../assets/media/blaze-main-3/09-lezginka/lezginka-01.webp", category: "lezginka", caption: "Лезгинка", alt: "Артисты исполняют лезгинку", orientation: "tall", enabled: true },
      { src: "../../assets/media/blaze-main-3/09-lezginka/lezginka-02.webp", category: "lezginka", caption: "Лезгинка: энергия", alt: "Энергичный фрагмент лезгинки", orientation: "tall", enabled: true },
      { src: "../../assets/media/blaze-main-3/10-classical/classical-01.webp", category: "classical", caption: "Классика", alt: "Классический танец в голубом костюме", orientation: "tall", enabled: true },
      { src: "../../assets/media/blaze-main-3/10-classical/classical-02.webp", category: "classical", caption: "Классика: изящество", alt: "Артистки исполняют классический танец", orientation: "tall", enabled: true },
      { src: "../../assets/media/blaze-main-3/10-classical/classical-03.webp", category: "classical", caption: "Классика: торжественный момент", alt: "Классический номер на празднике", orientation: "tall", enabled: true },
      { src: "../../assets/media/blaze-main-3/11-boogie-woogie/boogie-01.webp", category: "boogie-woogie", caption: "Буги-вуги", alt: "Артист исполняет буги-вуги", orientation: "tall", enabled: true },
      { src: "../../assets/media/blaze-main-3/11-boogie-woogie/boogie-02.webp", category: "boogie-woogie", caption: "Буги-вуги: драйв", alt: "Буги-вуги в ярком костюме", orientation: "tall", enabled: true }
    ]
  },

  reviews: {
    eyebrow: "ОТЗЫВЫ И ИНДИЯ",
    title: "Пять видео.<br><em>Без сценария.</em>",
    lead: "Реальные отзывы гостей и кадры из Индии — в одной карусели. Мы не публикуем вымышленные имена и тексты: только видео с разрешением.",
    note: "Листайте стрелками или свайпом. Видео останавливается при закрытии.",
    items: [
      { provider: "wistia", id: "sx1i8mpjne", title: "Видеоотзыв гостей", caption: "Индийский флешмоб", poster: "../../assets/media/blaze-main-3/01-bollywood/bollywood-01.webp", aspectRatio: "9 / 16", duration: 15, enabled: true },
      { provider: "wistia", id: "ioph7lksed", title: "Видеоотзыв гостей", caption: "Индийский флешмоб", poster: "../../assets/media/blaze-main-3/01-bollywood/bollywood-stage.webp", aspectRatio: "9 / 16", duration: 15, enabled: true },
      { provider: "wistia", id: "ormmw7bfpu", title: "Видеоотзыв гостей", caption: "Индийский флешмоб", poster: "../../assets/media/blaze-main-3/01-bollywood/bollywood-finale.webp", aspectRatio: "9 / 16", duration: 15, enabled: true },
      { provider: "drive", id: "1Uwgw4H63icdAyCDCQTN-lrHfWUQ8jTlC", title: "Отзыв гостя с тоя", caption: "Реальный отзыв участника", poster: "../../assets/media/blaze-main-3/01-bollywood/bollywood-01.webp", aspectRatio: "9 / 16", duration: 0, enabled: true },
      { provider: "drive", id: "1o_d0E2IVHksaGbW5eYLikg1r8ZJB58qn", title: "Blaze Show в Индии", caption: "Нью-Дели, 2023", poster: "../../assets/media/blaze-main-3/12-india/india-flag.webp", aspectRatio: "16 / 9", duration: 0, enabled: true }
    ]
  },

  quiz: {
    enabled: true,
    eyebrow: "ПОДБОР ПРОГРАММЫ",
    title: "6 вопросов —<br><em>и у вас будет предложение, а не прайс.</em>",
    lead: "Здравствуйте! Меня зовут Юрий, я продюсер Blaze Show. Ответьте на несколько вопросов — я проверю вашу дату, соберу подходящий состав и пришлю в WhatsApp предложение с ценой. Без звонка сразу после отправки.",
    host: {
      name: "Юрий",
      role: "продюсер BLAZE SHOW",
      photo: "../../assets/media/blaze-main-3/00-host/yuri-producer.webp"
    },
    consentNote: "Без спама и автоматических звонков. Контакты нужны, чтобы продюсер проверил дату и вернулся с предложением.",
    steps: [
      {
        id: "eventType",
        type: "single",
        title: "Какое мероприятие планируете?",
        hint: "Выберите один вариант — уточним детали после заявки.",
        options: [
          { value: "Свадьба", image: "../../assets/media/blaze-main-3/04-batyrs/batyrs-01.webp", alt: "Свадебный выход с батырами" },
          { value: "Құдалық", image: "../../assets/media/blaze-main-3/04-batyrs/batyrs-03.webp", alt: "Батыры на свадебном мероприятии" },
          { value: "Қыз ұзату", image: "../../assets/media/blaze-main-3/06-kazakh/kazakh-01.webp", alt: "Казахский национальный костюм" },
          { value: "Юбилей", image: "../../assets/media/blaze-main-3/10-classical/classical-02.webp", alt: "Классический номер на юбилее" },
          { value: "День рождения", image: "../../assets/media/blaze-main-3/03-carnival/carnival-01.webp", alt: "Карнавал на дне рождения" },
          { value: "Корпоратив", image: "../../assets/media/blaze-main-3/05-antre/antre-01.webp", alt: "Антре на корпоративе" },
          { value: "Тимбилдинг", image: "../../assets/media/blaze-main-3/02-flash-table/flash-table-02.webp", alt: "Флеш-стол на тимбилдинге" },
          { value: "Детский праздник", image: "../../assets/media/blaze-main-3/11-boogie-woogie/boogie-01.webp", alt: "Буги-вуги на детском празднике" },
          { value: "Тематический вечер", image: "../../assets/media/blaze-main-3/01-bollywood/bollywood-vertical.webp", alt: "Индийская тематическая программа" },
          { value: "Другое", image: "../../assets/media/blaze-main-3/07-latina/latina-02.webp", alt: "Танцевальная программа" }
        ]
      },
      {
        id: "guestCount",
        type: "single",
        title: "Сколько гостей ожидается?",
        hint: "Подберём масштаб выступления и интерактивов под количество гостей.",
        options: ["До 50", "50–99", "100–199", "200–299", "300+", "500+"]
      },
      {
        id: "eventDate",
        type: "date",
        title: "Когда состоится мероприятие?",
        hint: "Если дата ещё не выбрана, отметьте вариант ниже.",
        unknownLabel: "Дата пока неизвестна",
        startTimeLabel: "Время начала мероприятия",
        showTimeLabel: "Примерное время желаемого выступления"
      },
      {
        id: "package",
        type: "package",
        title: "Какой пакет вас заинтересовал?",
        hint: "Можно выбрать интерактивы, если они нужны в одной программе.",
        unknownLabel: "Помогите определиться",
        interactives: [
          { id: "bollywood", label: "«Звёзды Болливуда»", note: "Главный продукт" },
          { id: "flash-table", label: "«Флеш-стол»", note: "Формат 1 или 2" },
          { id: "carnival", label: "«Карнавал»", note: "Общее веселье" },
          { id: "help", label: "Помогите определиться", note: "Подскажем под площадку", exclusive: true }
        ]
      },
      {
        id: "venue",
        type: "venue",
        title: "Где состоится мероприятие?",
        hint: "Адрес улицы на первом этапе необязателен.",
        cityOptions: ["Алматы", "Пригород Алматы", "Другой город"],
        cityLabel: "Город",
        hallLabel: "Название ресторана или банкетного зала",
        districtLabel: "Район",
        unknownLabel: "Площадка пока выбирается"
      },
      {
        id: "decision",
        type: "single",
        title: "Когда планируете определиться с заказом?",
        hint: "Это поможет правильно определить приоритет заявки и время повторного контакта.",
        options: ["В ближайшие 3 дня", "В течение недели", "В течение 2–4 недель", "Пока изучаю варианты"]
      }
    ],
    contacts: {
      title: "Остался последний шаг — куда отправить предложение?",
      subtitle: "Вы получите состав программы, предварительную стоимость и ответ по вашей дате. Без спама и навязчивых звонков.",
      nameLabel: "Имя",
      phoneLabel: "Телефон",
      emailLabel: "Email — необязательно",
      methodLabel: "Предпочтительный способ связи",
      methods: ["WhatsApp", "Telegram", "Email"],
      batyrTitle: "Для пакета Gold: ру рода",
      batyrHint: "Эти данные нужны, чтобы подготовить батыров и обозначить стороны жениха и невесты.",
      groomRuLabel: "Ру рода жениха",
      brideRuLabel: "Ру рода невесты",
      consentLabel: "Согласен(на) на обработку персональных данных согласно",
      consentLink: "политике конфиденциальности",
      submit: "Получить предложение в WhatsApp",
      back: "Назад",
      next: "Далее"
    },
    result: {
      title: "Спасибо! Ваши ответы сохранены",
      subtitle: "Мы свяжемся с вами выбранным способом, чтобы уточнить детали и подтвердить доступность даты.",
      whatsapp: "Открыть WhatsApp с заявкой",
      reset: "Пройти заново",
      endpointOk: "Заявка также принята сервером Blaze Show.",
      endpointFail: "Сервер не принял заявку. Отправьте её через WhatsApp, чтобы не потерять дату.",
      noEndpoint: "Заявка сформирована на этой странице. Отправьте её через WhatsApp — кнопка ниже откроет чат с готовым текстом.",
      bookedNote: "Дата не считается забронированной до подтверждения продюсером и предоплаты."
    }
  },

  faq: {
    eyebrow: "ВОПРОСЫ",
    title: "Коротко<br><em>о важном.</em>",
    items: [
      { q: "У нас свадьба в казахских традициях. Индийское шоу не будет чужеродным?", a: "Индийский блок — яркий акцент, а не замена традициям. В программе могут быть батыры, казахский танец и национальные моменты. Состав и очерёдность согласуем со сценарием свадьбы и ведущим." },
      { q: "Гости старшего возраста будут участвовать?", a: "Не обязательно. Кто-то выходит в круг, кто-то смотрит и поддерживает. Мы не вытаскиваем гостей на сцену и учитываем, что за столом могут быть старшие родственники." },
      { q: "А если гости не захотят выходить?", a: "Шоу работает и без массового выхода: артисты держат внимание, а присоединиться можно со своего места. Для этого движения и показываем простыми." },
      { q: "Сколько стоит и будут ли доплаты?", a: "Ориентиры: Silver — от 125 000 ₸, Gold — 899 000 ₸, Platinum — от 2 500 000 ₸. Итоговый состав, выезд за город, техническое обеспечение и логистика фиксируются в предложении до договора." },
      { q: "Можно заказать только один танец?", a: "Минимальный заказ танцевальной программы — 3 номера. Вместо трёх номеров можно выбрать один интерактив: «Звёзды Болливуда», «Флеш-стол» или «Карнавал»." },
      { q: "Как проверить, свободна ли дата?", a: "Оставьте дату в квизе. Продюсер проверит время и логистику. Пока условия не подтверждены и не внесена предоплата, дата не считается забронированной." },
      { q: "Предоплата 10% — это скидка?", a: "Нет. Это предоплата, которая закрепляет за вами согласованный временной слот после утверждения программы, времени и условий договора." },
      { q: "Вы работаете только в Алматы?", a: "Основной регион — Алматы и пригород. Выезд в другой город обсуждаем отдельно: продюсер проверяет дорогу, время в пути и загрузку команды." }
    ]
  },

  final: {
    eyebrow: "BLAZE SHOW",
    title: "Меню забудут.<br><em>Этот вечер — нет.</em>",
    lead: "Проверим вашу дату, предложим состав под формат и бюджет. Дальше решаете вы — без давления и обязательств.",
    cta: "Хочу такой вечер"
  },

  contacts: {
    heading: "Связаться с продюсером",
    whatsapp: "WhatsApp",
    telegram: "Telegram",
    phone: "Позвонить",
    email: "Email",
    note: "WhatsApp открывает чат с готовым текстом. Telegram и Email подключаются после подтверждения рабочего адреса и username."
  },

  lead: {
    heading: "ЗАЯВКА BLAZE SHOW",
    sourceLabel: "BLAZE_SHOW_MAIN_3",
    campaignLabel: "Кампания: BLAZE_SHOW_MAIN_3",
    whatsappNote: "Проверьте текст и нажмите «Отправить» в WhatsApp. Автоматической отправки без вашего действия нет."
  }
};

