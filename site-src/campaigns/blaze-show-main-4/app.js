/*
 * BLAZE SHOW — кампания BLAZE_SHOW_MAIN_3.
 * Самостоятельный UI-слой страницы. Не зависит от app.js основного сайта.
 */
(() => {
  'use strict';

  const base = window.BLAZE_CONFIG || {};
  const campaign = window.BLAZE_MAIN4_CONFIG || {};
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = value => String(value == null ? '' : value)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#039;');
  const digits = value => String(value || '').replace(/\D/g, '');
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const money = value => new Intl.NumberFormat('ru-RU').format(Math.round(Number(value) || 0));
  const safeGet = key => { try { return localStorage.getItem(key); } catch (_) { return null; } };
  const safeSet = (key, value) => { try { localStorage.setItem(key, value); } catch (_) {} };

  const consentKey = 'blaze_main4_consent_v1';
  const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];

  const state = {
    galleryFilter: 'all',
    galleryItems: [],
    lightboxIndex: 0,
    lightboxItems: null,
    lastFocus: null,
    analyticsStarted: false,
    backgroundOn: false
  };

  const stages = [];

  /* ---------- A/B variant ---------- */
  const variant = (() => {
    const params = new URLSearchParams(location.search);
    const fromUrl = String(params.get('variant') || '').toUpperCase();
    if (fromUrl === 'A' || fromUrl === 'B') {
      try { sessionStorage.setItem(campaign.campaign?.variantStorageKey || 'blaze_bollywood_variant_v1', fromUrl); } catch (_) {}
      return fromUrl;
    }
    try {
      const stored = String(sessionStorage.getItem(campaign.campaign?.variantStorageKey || 'blaze_bollywood_variant_v1') || '').toUpperCase();
      if (stored === 'A' || stored === 'B') return stored;
    } catch (_) {}
    return String(campaign.campaign?.defaultVariant || 'A').toUpperCase();
  })();

  /* ---------- UTM ---------- */
  const utm = (() => {
    const params = new URLSearchParams(location.search);
    const fromUrl = {};
    UTM_KEYS.forEach(key => { if (params.get(key)) fromUrl[key] = params.get(key); });
    if (Object.keys(fromUrl).length) {
      try { sessionStorage.setItem(campaign.campaign?.utmStorageKey || 'blaze_bollywood_utm_v1', JSON.stringify(fromUrl)); } catch (_) {}
      return fromUrl;
    }
    try {
      const own = JSON.parse(sessionStorage.getItem(campaign.campaign?.utmStorageKey || 'blaze_bollywood_utm_v1') || '{}');
      if (own && Object.keys(own).length) return own;
      const shared = JSON.parse(sessionStorage.getItem('blaze_utm') || '{}');
      return shared && typeof shared === 'object' ? shared : {};
    } catch (_) { return {}; }
  })();

  function getPath(object, path) {
    return String(path).split('.').reduce((acc, key) => (acc == null ? undefined : acc[key]), object);
  }

  function waLink(text) {
    const number = digits(base.contacts?.whatsappNumber);
    if (!number) return '';
    const link = `https://wa.me/${number}`;
    return text ? `${link}?text=${encodeURIComponent(text)}` : link;
  }

  /* ---------- analytics ---------- */
  function analyticsIds() {
    const a = base.analytics || {};
    return {
      ga4: String(a.ga4MeasurementId || '').trim(),
      ads: String(a.googleAdsId || '').trim(),
      adsLabel: String(a.googleAdsConversionLabel || '').trim(),
      metrika: String(a.yandexMetricaId || '').trim(),
      clarity: String(a.clarityProjectId || '').trim(),
      meta: String(a.metaPixelId || '').trim()
    };
  }

  function hasAnalytics() {
    const ids = analyticsIds();
    return Boolean(ids.ga4 || ids.ads || ids.metrika || ids.clarity || ids.meta);
  }

  function startAnalytics() {
    if (state.analyticsStarted) return;
    const ids = analyticsIds();
    state.analyticsStarted = true;

    if (ids.ga4 || ids.ads) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
      if (!document.querySelector('script[data-blaze-gtag]')) {
        const script = document.createElement('script');
        script.async = true;
        script.dataset.blazeGtag = '1';
        script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ids.ga4 || ids.ads)}`;
        document.head.appendChild(script);
      }
      window.gtag('js', new Date());
      if (ids.ga4) window.gtag('config', ids.ga4, { anonymize_ip: true, campaign_variant: variant });
      if (ids.ads) window.gtag('config', ids.ads);
    }

    if (ids.metrika) {
      window.ym = window.ym || function () { (window.ym.a = window.ym.a || []).push(arguments); };
      window.ym.l = Date.now();
      if (!document.querySelector('script[data-blaze-metrika]')) {
        const script = document.createElement('script');
        script.async = true;
        script.dataset.blazeMetrika = '1';
        script.src = 'https://mc.yandex.ru/metrika/tag.js';
        document.head.appendChild(script);
      }
      window.ym(ids.metrika, 'init', { clickmap: true, trackLinks: true, accurateTrackBounce: true, webvisor: false });
    }

    if (ids.clarity) {
      if (!document.querySelector('script[data-blaze-clarity]')) {
        const script = document.createElement('script');
        script.async = true;
        script.dataset.blazeClarity = '1';
        script.src = `https://www.clarity.ms/tag/${encodeURIComponent(ids.clarity)}`;
        document.head.appendChild(script);
      }
    }

    if (ids.meta) {
      window.fbq = window.fbq || function () { (window.fbq.callMethod ? window.fbq.callMethod.apply(window.fbq, arguments) : window.fbq.queue.push(arguments)); };
      if (!window._fbq) window._fbq = window.fbq;
      window.fbq.push = window.fbq;
      window.fbq.loaded = true;
      window.fbq.version = '2.0';
      window.fbq.queue = [];
      if (!document.querySelector('script[data-blaze-meta]')) {
        const script = document.createElement('script');
        script.async = true;
        script.dataset.blazeMeta = '1';
        script.src = 'https://connect.facebook.net/en_US/fbevents.js';
        document.head.appendChild(script);
      }
      window.fbq('init', ids.meta);
      window.fbq('track', 'PageView');
    }
  }

  const metaEvents = {
    page_view: 'PageView',
    view_content: 'ViewContent',
    contact: 'Contact',
    lead_submit: 'Lead',
    quiz_complete: 'Lead',
    generate_lead: 'Lead'
  };

  function track(eventName, params = {}) {
    const payload = {
      campaign: campaign.campaign?.id || 'blaze-show-main-4',
      ...params
    };
    if (!state.analyticsStarted) return;
    try {
      if (typeof window.gtag === 'function') window.gtag('event', eventName, payload);
      const ymId = base.analytics?.yandexMetricaId;
      if (ymId && typeof window.ym === 'function') window.ym(ymId, 'reachGoal', eventName, payload);
      if (typeof window.clarity === 'function') window.clarity('event', eventName);
      if (typeof window.fbq === 'function') {
        const standard = metaEvents[eventName];
        if (standard) window.fbq('track', standard, { content_name: payload.event_type || payload.page || '' });
        else window.fbq('trackCustom', eventName, { content_name: payload.event_type || '' });
      }
    } catch (_) {}
  }

  let toastTimer = 0;
  function toast(message) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-visible'), 3200);
  }

  /* ---------- config text ---------- */
  function applyConfig() {
    $$('[data-cfg]').forEach(el => {
      const value = getPath(campaign, el.dataset.cfg);
      if (value == null) return;
      const string = String(value);
      if (/<[a-z][\s\S]*>/i.test(string)) el.innerHTML = string;
      else el.textContent = string;
    });

    document.body.dataset.variant = 'main3';
    document.documentElement.dataset.variant = 'main3';

    $$('[data-contact="phone"]').forEach(link => {
      if (base.contacts?.phoneDisplay && base.contacts?.phoneLink) {
        link.href = base.contacts.phoneLink;
        link.textContent = base.contacts.phoneDisplay;
        link.classList.remove('is-hidden');
        link.addEventListener('click', () => track('phone_click', { source: 'contacts' }));
      } else link.classList.add('is-hidden');
    });
    $$('[data-contact="whatsapp"]').forEach(link => {
      const href = waLink('');
      if (href) {
        link.href = href;
        link.classList.remove('is-hidden');
        link.addEventListener('click', () => track('whatsapp_click', { source: 'contacts' }));
      } else link.classList.add('is-hidden');
    });
    $$('[data-contact="telegram"]').forEach(link => {
      const href = String(base.contacts?.telegramUrl || '').trim();
      if (href) { link.href = href; link.classList.remove('is-hidden'); }
      else link.classList.add('is-hidden');
    });
    $$('[data-contact="email"]').forEach(link => {
      const email = String(base.contacts?.email || '').trim();
      if (email) { link.href = `mailto:${email}`; link.textContent = email; link.classList.remove('is-hidden'); }
      else link.classList.add('is-hidden');
    });
    $$('[data-instagram]').forEach(link => {
      if (base.site?.instagramUrl) link.href = base.site.instagramUrl;
      else link.classList.add('is-hidden');
    });

    const year = $('#current-year');
    if (year) year.textContent = String(new Date().getFullYear());
  }

  /* ---------- header / navigation ---------- */
  function setupHeader() {
    const header = $('.site-header');
    const toggle = $('.menu-toggle');
    const nav = $('#primary-nav');
    if (!header) return;

    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    if (toggle && nav) {
      const close = () => {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Открыть меню');
      };
      toggle.addEventListener('click', () => {
        const open = nav.classList.toggle('is-open');
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
      });
      nav.addEventListener('click', event => { if (event.target.closest('a')) close(); });
      document.addEventListener('keydown', event => { if (event.key === 'Escape') close(); });
    }
  }

  /* ---------- video stage ---------- */
  function ratioOrientation(item) {
    const parts = String(item.aspectRatio || '9 / 16').split('/').map(part => Number(part.trim()));
    if (parts.length === 2 && parts[0] / parts[1] > 1.15) return 'wide';
    return 'tall';
  }

  function embedMarkup(item) {
    const id = item.id || item.mediaId;
    if (!id) return '';
    if (item.provider === 'wistia') {
      const src = `https://fast.wistia.net/embed/iframe/${encodeURIComponent(id)}?videoFoam=true&autoPlay=true&playsinline=true&silentAutoPlay=false`;
      return `<iframe src="${src}" title="${esc(item.title || 'Видео Blaze Show')}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe>`;
    }
    if (item.provider === 'youtube') {
      const src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0&modestbranding=1&playsinline=1`;
      return `<iframe src="${src}" title="${esc(item.title || 'Видео Blaze Show')}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe>`;
    }
    if (item.provider === 'drive') {
      const src = `https://drive.google.com/file/d/${encodeURIComponent(id)}/preview`;
      return `<iframe src="${src}" title="${esc(item.title || 'Видео Blaze Show')}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe>`;
    }
    return '';
  }

  function frameMarkup(item, label, index, count) {
    const orientation = ratioOrientation(item);
    return `
      <div class="player-frame" data-orientation="${orientation}" style="aspect-ratio:${esc(item.aspectRatio || '9 / 16')}">
        <div class="player-poster">${item.poster ? `<img src="${esc(item.poster)}" alt="" decoding="async">` : ''}</div>
        <div class="player-mount"></div>
        <div class="player-topline"><span>${esc(label)}</span><span>${String(index + 1).padStart(2, '0')} / ${String(count).padStart(2, '0')}</span></div>
        <button class="player-play" type="button" aria-label="Смотреть: ${esc(item.title || 'видео')}">▶<small>PLAY</small></button>
      </div>`;
  }

  function barMarkup(item, index, count) {
    return `
      <div class="player-bar">
        <div class="player-meta">
          <span class="player-count">${String(index + 1).padStart(2, '0')} / ${String(count).padStart(2, '0')}</span>
          <span class="player-title">${esc(item.title || 'Видео')}</span>
          <span class="player-caption">${esc(item.caption || '')}</span>
        </div>
        ${count > 1 ? `<div class="player-controls">
          <button class="player-arrow" type="button" data-prev aria-label="Предыдущее видео">←</button>
          <button class="player-arrow" type="button" data-next aria-label="Следующее видео">→</button>
        </div>` : ''}
      </div>`;
  }

  function thumbsMarkup(items, index) {
    if (items.length < 2) return '';
    return `<div class="player-thumbs">${items.map((item, i) => `
      <button class="player-thumb${i === index ? ' is-active' : ''}" type="button" data-thumb="${i}" aria-label="Видео ${i + 1}: ${esc(item.title || '')}">
        ${item.poster ? `<img src="${esc(item.poster)}" alt="" loading="lazy" decoding="async">` : ''}
        <span>${String(i + 1).padStart(2, '0')}</span>
      </button>`).join('')}</div>`;
  }

  class VideoStage {
    constructor(root, items, label, options = {}) {
      this.root = root;
      this.items = (items || []).filter(item => item.enabled !== false);
      this.label = label || 'Видео';
      this.index = clamp(Number(options.index) || 0, 0, Math.max(0, this.items.length - 1));
      this.variant = options.variant || 'default';
      this.loaded = false;
      if (!this.items.length) { root.classList.add('is-hidden'); return; }
      this.render();
      this.bind();
      this.observe();
      stages.push(this);
    }

    render() {
      if (this.loaded) this.loaded = false;
      const item = this.items[this.index];
      if (!item) return;
      this.root.classList.toggle('playlist-wide', this.variant === 'wide');
      const frame = frameMarkup(item, this.label, this.index, this.items.length);
      const bar = barMarkup(item, this.index, this.items.length);
      if (this.variant === 'wide') {
        this.root.innerHTML = `
          <div class="playlist-primary">${frame}${bar}</div>
          <div class="playlist-side">
            ${this.items.map((entry, i) => `
              <button class="playlist-card${i === this.index ? ' is-active' : ''}" type="button" data-thumb="${i}">
                <b>${String(i + 1).padStart(2, '0')}</b>
                <span>${esc(entry.title || 'Видео')}<small>${esc(entry.caption || '')}</small></span>
              </button>`).join('')}
          </div>`;
      } else {
        this.root.innerHTML = `${frame}${bar}${thumbsMarkup(this.items, this.index)}`;
      }
      const play = $('.player-play', this.root);
      if (play) play.addEventListener('click', () => this.play());
      this.updateControls();
    }

    updateControls() {
      const prev = $('[data-prev]', this.root);
      const next = $('[data-next]', this.root);
      if (prev) prev.disabled = this.index === 0;
      if (next) next.disabled = this.index === this.items.length - 1;
    }

    bind() {
      this.root.addEventListener('click', event => {
        const thumb = event.target.closest('[data-thumb]');
        if (thumb) { this.show(Number(thumb.dataset.thumb), true); return; }
        if (event.target.closest('[data-prev]')) { this.show(this.index - 1, true); return; }
        if (event.target.closest('[data-next]')) { this.show(this.index + 1, true); return; }
      });
      this.root.addEventListener('keydown', event => {
        if (event.target.closest('iframe, input, textarea')) return;
        if (event.key === 'ArrowLeft') { event.preventDefault(); this.show(this.index - 1, true); }
        if (event.key === 'ArrowRight') { event.preventDefault(); this.show(this.index + 1, true); }
      });

      let startX = 0;
      let startY = 0;
      let tracking = false;
      this.root.addEventListener('pointerdown', event => {
        if (event.target.closest('button, iframe')) return;
        tracking = true;
        startX = event.clientX;
        startY = event.clientY;
      });
      this.root.addEventListener('pointerup', event => {
        if (!tracking) return;
        tracking = false;
        const dx = event.clientX - startX;
        const dy = event.clientY - startY;
        if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.3) this.show(dx < 0 ? this.index + 1 : this.index - 1, true);
      });
      this.root.addEventListener('pointercancel', () => { tracking = false; });
    }

    observe() {
      if (!('IntersectionObserver' in window)) return;
      const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => { if (!entry.isIntersecting) this.stop(); });
      }, { threshold: 0.05 });
      observer.observe(this.root);
    }

    show(index, userInitiated) {
      const next = clamp(index, 0, this.items.length - 1);
      if (next === this.index) return;
      const wasPlaying = this.loaded;
      this.stop();
      this.index = next;
      this.render();
      if (userInitiated) {
        track('video_select', { player: this.label, index: this.index, media_id: this.items[this.index].id });
        if (wasPlaying) this.play();
      }
    }

    play() {
      const item = this.items[this.index];
      if (!item || this.loaded) return;
      stopOtherStages(this);
      stopBackground();
      const frame = $('.player-frame', this.root);
      const mount = frame ? $('.player-mount', frame) : null;
      if (!frame || !mount) return;
      mount.innerHTML = embedMarkup(item);
      frame.classList.add('is-playing');
      const play = $('.player-play', frame);
      if (play) play.classList.add('is-hidden');
      this.loaded = true;
      track('video_play', { player: this.label, provider: item.provider, media_id: item.id || item.mediaId });
    }

    stop() {
      if (!this.loaded) return;
      const frame = $('.player-frame', this.root);
      const mount = frame ? $('.player-mount', frame) : null;
      if (mount) mount.innerHTML = '';
      if (frame) {
        frame.classList.remove('is-playing');
        const play = $('.player-play', frame);
        if (play) play.classList.remove('is-hidden');
      }
      this.loaded = false;
    }
  }

  function stopOtherStages(current) {
    stages.forEach(stage => { if (stage !== current) stage.stop(); });
  }

  function stopAllStages() {
    stages.forEach(stage => stage.stop());
  }

  /* ---------- hero background video (manual only) ---------- */
  function stopBackground() {
    const mount = $('#hero-bg-mount');
    const button = $('#bg-video-toggle');
    if (!mount) return;
    mount.innerHTML = '';
    mount.classList.remove('is-on');
    state.backgroundOn = false;
    if (button) {
      button.setAttribute('aria-pressed', 'false');
      const label = $('.bg-video-label', button);
      if (label) label.textContent = campaign.hero?.bgVideoLabel || 'Включить атмосферу';
    }
  }

  function setupBackgroundVideo() {
    const button = $('#bg-video-toggle');
    const mount = $('#hero-bg-mount');
    const item = campaign.videos?.heroBackground;
    if (!button || !mount || !item || item.enabled === false || item.provider !== 'youtube') {
      button?.classList.add('is-hidden');
      return;
    }

    button.addEventListener('click', () => {
      if (state.backgroundOn) {
        stopBackground();
        track('bg_video_toggle', { state: 'off' });
        return;
      }
      stopAllStages();
      const id = encodeURIComponent(item.id);
      mount.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&controls=0&loop=1&playlist=${id}&playsinline=1&modestbranding=1&rel=0&iv_load_policy=3&disablekb=1&fs=0" title="${esc(item.title || '')}" tabindex="-1" aria-hidden="true" allow="autoplay; encrypted-media; picture-in-picture"></iframe>`;
      mount.classList.add('is-on');
      state.backgroundOn = true;
      button.setAttribute('aria-pressed', 'true');
      const label = $('.bg-video-label', button);
      if (label) label.textContent = campaign.hero?.bgVideoStopLabel || 'Выключить фон';
      track('bg_video_toggle', { state: 'on', media_id: item.id });
    });
  }

  /* ---------- stages ---------- */
  function setupStages() {
    const hero = $('#hero-video');
    if (hero) new VideoStage(hero, campaign.videos?.heroCarousel, 'Звёзды Болливуда и интерактивы');
    const main = $('#main-video');
    if (main) new VideoStage(main, campaign.videos?.hall, 'Главное видео · Зал');
    const batyr = $('#batyr-video');
    if (batyr) new VideoStage(batyr, campaign.videos?.batyr, 'Батыры · встреча гостей');
    const restaurant = $('#restaurant-video');
    if (restaurant) new VideoStage(restaurant, campaign.videos?.restaurant, 'Звёзды Болливуда · ресторан');
    const interactive = $('#interactive-video');
    if (interactive) new VideoStage(interactive, campaign.videos?.interactive, 'Флеш-стол и интерактивы', { variant: 'wide' });
    const carnival = $('#carnival-video');
    if (carnival) new VideoStage(carnival, (campaign.videos?.interactive || []).slice(2), 'Карнавал');
    const general = $('#general-video');
    if (general) new VideoStage(general, campaign.videos?.general, 'Blaze Show в движении');
  }

  /* ---------- stages content ---------- */
  function renderStages() {
    const grid = $('#stage-grid');
    const items = campaign.stages?.items || [];
    if (!grid) return;
    grid.innerHTML = items.map(item => `
      <article class="stage-card">
        <div class="stage-card-media">
          <span class="stage-card-number">${esc(item.number)}</span>
          <img src="${esc(item.image)}" alt="${esc(item.alt)}" loading="lazy" decoding="async" style="object-position:${esc(item.position || 'center')}"
            onerror="this.closest('.stage-card').remove()">
        </div>
        <div class="stage-card-body">
          <h3>${esc(item.title)}</h3>
          <p>${esc(item.text)}</p>
        </div>
      </article>`).join('');
  }

  /* ---------- flash table ---------- */
  function renderFlashTable() {
    const grid = $('#flash-table-grid');
    if (!grid) return;
    const variants = campaign.flashTable?.variants || [];
    grid.innerHTML = variants.map(item => `
      <article class="mini-card">
        <h3>${esc(item.name)}</h3>
        <p>${esc(item.text)}</p>
      </article>`).join('');
  }

  /* ---------- gallery ---------- */
  function visibleGalleryItems() {
    return state.galleryFilter === 'all'
      ? state.galleryItems
      : state.galleryItems.filter(item => item.category === state.galleryFilter);
  }

  function renderGallery() {
    const filters = $('#gallery-filters');
    const grid = $('#gallery-grid');
    if (!filters || !grid) return;
    state.galleryItems = (campaign.gallery?.items || []).filter(item => item.enabled !== false);

    const categories = (campaign.gallery?.categories || []);

    filters.innerHTML = categories.map(category => `
      <button class="filter-btn${category.id === state.galleryFilter ? ' is-active' : ''}" type="button" role="tab" aria-selected="${category.id === state.galleryFilter}" data-filter="${esc(category.id)}">${esc(category.label)}</button>`).join('');

    const renderGrid = () => {
      const items = visibleGalleryItems();
      grid.innerHTML = items.length ? items.map((item, index) => `
        <button class="gallery-card" type="button" data-index="${index}" aria-label="Открыть фото: ${esc(item.caption || item.alt || '')}">
          <img src="${esc(item.src)}" alt="${esc(item.alt || item.caption || '')}" loading="lazy" decoding="async" style="object-position:${esc(item.position || 'center')}"
            onerror="this.closest('.gallery-card').remove()">
          <figcaption><span>${esc(item.caption || '')}</span><span aria-hidden="true">↗</span></figcaption>
        </button>`).join('') : '<p class="gallery-empty">Материалы этой категории пока не подключены.</p>';
    };

    filters.addEventListener('click', event => {
      const button = event.target.closest('[data-filter]');
      if (!button) return;
      state.galleryFilter = button.dataset.filter;
      $$('.filter-btn', filters).forEach(btn => {
        const active = btn === button;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      renderGrid();
      track('gallery_filter', { filter: state.galleryFilter });
    });

    grid.addEventListener('click', event => {
      const card = event.target.closest('[data-index]');
      if (card) openLightbox(Number(card.dataset.index));
    });

    const currentIndex = () => {
      const cards = $$('.gallery-card', grid);
      if (!cards.length) return 0;
      const box = grid.getBoundingClientRect();
      const center = box.top + box.height / 2;
      let best = 0;
      let distance = Infinity;
      cards.forEach((card, i) => {
        const rect = card.getBoundingClientRect();
        const delta = Math.abs((rect.top + rect.bottom) / 2 - center);
        if (delta < distance) { distance = delta; best = i; }
      });
      return best;
    };
    const scrollToIndex = index => {
      const cards = $$('.gallery-card', grid);
      const card = cards[clamp(index, 0, cards.length - 1)];
      if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
    $('#gallery-prev')?.addEventListener('click', () => scrollToIndex(currentIndex() - 1));
    $('#gallery-next')?.addEventListener('click', () => scrollToIndex(currentIndex() + 1));

    renderGrid();
  }

  function openLightbox(index, itemsOverride) {
    const items = Array.isArray(itemsOverride) ? itemsOverride : visibleGalleryItems();
    state.lightboxItems = items;
    if (!items.length) return;
    state.lastFocus = document.activeElement;
    state.lightboxIndex = clamp(index, 0, items.length - 1);
    const box = $('#lightbox');
    if (!box) return;
    box.classList.remove('is-hidden');
    document.body.classList.add('no-scroll');
    updateLightbox(items);
    $('[data-lightbox-close]', box)?.focus();
    track('gallery_open', { index: state.lightboxIndex, category: state.galleryFilter });
  }

  function resetLightboxZoom() {
    const image = $('#lightbox-image');
    if (!image) return;
    image.classList.remove('is-zoomed');
    image.style.transformOrigin = '';
  }

  function toggleLightboxZoom(clientX, clientY) {
    const image = $('#lightbox-image');
    if (!image) return;
    if (image.classList.contains('is-zoomed')) {
      resetLightboxZoom();
      return;
    }
    const rect = image.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    if (typeof clientX === 'number' && typeof clientY === 'number') {
      const x = ((clientX - rect.left) / rect.width) * 100;
      const y = ((clientY - rect.top) / rect.height) * 100;
      image.style.transformOrigin = `${x.toFixed(1)}% ${y.toFixed(1)}%`;
    } else {
      image.style.transformOrigin = 'center center';
    }
    image.classList.add('is-zoomed');
  }

  function updateLightbox(items) {
    const item = items[state.lightboxIndex];
    if (!item) return;
    const image = $('#lightbox-image');
    const caption = $('#lightbox-caption');
    resetLightboxZoom();
    if (image) { image.src = item.src; image.alt = item.alt || ''; }
    if (caption) caption.textContent = `${item.caption || ''} · ${state.lightboxIndex + 1} / ${items.length}`;
  }

  function closeLightbox() {
    const box = $('#lightbox');
    if (!box) return;
    box.classList.add('is-hidden');
    document.body.classList.remove('no-scroll');
    const image = $('#lightbox-image');
    if (image) {
      resetLightboxZoom();
      image.removeAttribute('src');
      image.alt = '';
    }
    state.lightboxItems = null;
    if (state.lastFocus?.focus) state.lastFocus.focus();
  }

  function setupLightbox() {
    const box = $('#lightbox');
    if (!box) return;
    const image = $('#lightbox-image');
    if (image) {
      image.addEventListener('click', event => {
        toggleLightboxZoom(event.clientX, event.clientY);
      });
      image.addEventListener('keydown', event => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        toggleLightboxZoom();
      });
    }
    $('[data-lightbox-close]', box)?.addEventListener('click', closeLightbox);
    $('[data-lightbox-prev]', box)?.addEventListener('click', () => {
      const items = state.lightboxItems || visibleGalleryItems();
      state.lightboxIndex = (state.lightboxIndex - 1 + items.length) % items.length;
      updateLightbox(items);
    });
    $('[data-lightbox-next]', box)?.addEventListener('click', () => {
      const items = state.lightboxItems || visibleGalleryItems();
      state.lightboxIndex = (state.lightboxIndex + 1) % items.length;
      updateLightbox(items);
    });
    box.addEventListener('click', event => { if (event.target === box) closeLightbox(); });
    document.addEventListener('keydown', event => {
      if (box.classList.contains('is-hidden')) return;
      if (event.key === 'Escape') closeLightbox();
      if (event.key === 'ArrowLeft') $('[data-lightbox-prev]', box)?.click();
      if (event.key === 'ArrowRight') $('[data-lightbox-next]', box)?.click();
    });
  }

  /* ---------- reviews ---------- */
  function reviewItems() {
    return (campaign.reviews?.items || []).filter(item => item.enabled !== false);
  }

  function renderReviews() {
    const trackEl = $('#reviews-track');
    if (!trackEl) return;
    const items = reviewItems();
    if (!items.length) {
      $('#reviews')?.classList.add('is-hidden');
      return;
    }
    trackEl.innerHTML = items.map((item, index) => `
      <article class="review-card">
        <button type="button" data-review-index="${index}" aria-label="Смотреть видеоотзыв: ${esc(item.title || '')}">
          ${item.poster ? `<img src="${esc(item.poster)}" alt="${esc(item.caption || '')}" loading="lazy" decoding="async">` : ''}
          <span class="review-play" aria-hidden="true">▶</span>
        </button>
        <div class="review-body">
          <strong>${esc(item.title || 'Видеоотзыв')}</strong>
          ${item.caption ? `<p>${esc(item.caption)}</p>` : ''}
        </div>
      </article>`).join('');

    trackEl.addEventListener('click', event => {
      const button = event.target.closest('[data-review-index]');
      if (button) openVideo(items[Number(button.dataset.reviewIndex)]);
    });

    const dots = $('#reviews-dots');
    if (dots) {
      dots.innerHTML = items.map((item, index) =>
        `<button type="button" data-index="${index}" aria-label="Отзыв ${index + 1}"></button>`).join('');
      dots.addEventListener('click', event => {
        const button = event.target.closest('[data-index]');
        if (button) scrollReview(Number(button.dataset.index));
      });
    }

    const scrollReview = index => {
      const cards = $$('.review-card', trackEl);
      const card = cards[clamp(index, 0, cards.length - 1)];
      if (card) trackEl.scrollTo({ left: card.offsetLeft - trackEl.offsetLeft, behavior: 'smooth' });
    };
    $('#reviews-prev')?.addEventListener('click', () => {
      const cards = $$('.review-card', trackEl);
      const current = cards.findIndex(card => Math.abs(card.offsetLeft - trackEl.scrollLeft - trackEl.offsetLeft) < card.offsetWidth / 2);
      scrollReview(Math.max(0, (current < 0 ? 0 : current) - 1));
    });
    $('#reviews-next')?.addEventListener('click', () => {
      const cards = $$('.review-card', trackEl);
      const current = cards.findIndex(card => Math.abs(card.offsetLeft - trackEl.scrollLeft - trackEl.offsetLeft) < card.offsetWidth / 2);
      scrollReview(Math.min(cards.length - 1, (current < 0 ? 0 : current) + 1));
    });
    trackEl.addEventListener('scroll', () => {
      if (!dots) return;
      const cards = $$('.review-card', trackEl);
      let best = 0;
      let distance = Infinity;
      cards.forEach((card, i) => {
        const delta = Math.abs(card.offsetLeft - trackEl.scrollLeft - trackEl.offsetLeft);
        if (delta < distance) { distance = delta; best = i; }
      });
      $$('button', dots).forEach((dot, i) => dot.classList.toggle('is-active', i === best));
    }, { passive: true });
  }

  function openVideo(item) {
    const modal = $('#video-modal');
    const host = $('#video-modal-player');
    const caption = $('#video-modal-caption');
    if (!modal || !host || !item) return;
    stopAllStages();
    stopBackground();
    state.lastFocus = document.activeElement;
    host.classList.toggle('is-wide', ratioOrientation(item) === 'wide');
    host.innerHTML = `<div class="player-frame" data-orientation="${ratioOrientation(item)}" style="aspect-ratio:${esc(item.aspectRatio || '9 / 16')}"><div class="player-mount">${embedMarkup(item)}</div></div>`;
    if (caption) caption.textContent = [item.title, item.caption].filter(Boolean).join(' · ');
    modal.classList.remove('is-hidden');
    document.body.classList.add('no-scroll');
    $('[data-video-close]', modal)?.focus();
    track('video_play', { player: 'reviews', provider: item.provider, media_id: item.id || item.mediaId });
  }

  function closeVideo() {
    const modal = $('#video-modal');
    const host = $('#video-modal-player');
    if (!modal) return;
    modal.classList.add('is-hidden');
    document.body.classList.remove('no-scroll');
    if (host) host.innerHTML = '';
    if (state.lastFocus?.focus) state.lastFocus.focus();
  }

  function setupVideoModal() {
    const modal = $('#video-modal');
    if (!modal) return;
    $('[data-video-close]', modal)?.addEventListener('click', closeVideo);
    modal.addEventListener('click', event => { if (event.target === modal) closeVideo(); });
    document.addEventListener('keydown', event => {
      if (!modal.classList.contains('is-hidden') && event.key === 'Escape') closeVideo();
    });
  }

  /* ---------- packages, dances, batyrs, international ---------- */
  function renderPackages() {
    const grid = $('#packages-grid');
    if (!grid) return;
    const items = campaign.pricing?.packages || [];
    grid.innerHTML = items.map(item => `
      <article class="package-card${item.id === 'gold' ? ' is-featured' : ''}" data-package="${esc(item.id)}">
        ${item.badge ? `<span class="package-badge">${esc(item.badge)}</span>` : ''}
        <p class="package-kicker">${esc(item.kicker || '')}</p>
        <h3>${esc(item.name)}</h3>
        <p class="package-price">${esc(item.price)}</p>
        <p class="package-price-note">${esc(item.priceNote || '')}</p>
        <p class="package-description">${esc(item.description || '')}</p>
        <ul class="package-list">
          ${(item.includes || []).map(line => `<li>${esc(line)}</li>`).join('')}
        </ul>
        ${item.footnote ? `<p class="package-footnote">${esc(item.footnote)}</p>` : ''}
        <button class="button button-gold" type="button" data-open-quiz data-source="package-${esc(item.id)}" data-package="${esc(item.id)}">${esc(item.cta)}</button>
      </article>`).join('');

    grid.addEventListener('click', event => {
      const card = event.target.closest('.package-card');
      if (!card || event.target.closest('button')) return;
      $$('.package-card', grid).forEach(el => el.classList.toggle('is-selected', el === card));
    });
  }

  function renderDances() {
    const grid = $('#dances-grid');
    if (!grid) return;
    grid.innerHTML = (campaign.dances?.items || []).map(item => `
      <a class="dance-card" href="#gallery" data-gallery-jump="${esc(item.category)}">
        <span>${esc(item.name)}</span>
        <p>${esc(item.benefit)}</p>
        <em aria-hidden="true">смотреть фото ↗</em>
      </a>`).join('');
    grid.addEventListener('click', event => {
      const card = event.target.closest('[data-gallery-jump]');
      if (!card) return;
      const filter = card.dataset.galleryJump;
      setTimeout(() => {
        const btn = document.querySelector(`#gallery-filters [data-filter="${filter}"]`);
        if (btn) btn.click();
        $('#gallery')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    });
  }

  function renderBatyrs() {
    const points = $('#batyr-points');
    if (points) points.innerHTML = (campaign.batyrs?.points || []).map(line => `<li>${esc(line)}</li>`).join('');
    const grid = $('#batyr-scenarios');
    if (!grid) return;
    grid.innerHTML = (campaign.batyrs?.scenarios || []).map(item => `
      <article><h3>${esc(item.label)}</h3><p>${esc(item.text)}</p></article>`).join('');
  }

  function renderInternational() {
    const grid = $('#intl-facts');
    if (!grid) return;
    grid.innerHTML = (campaign.international?.facts || []).map(item => `
      <article class="fact-card">
        <strong>${esc(item.value)}</strong>
        <span>${esc(item.label)}</span>
      </article>`).join('');
  }

  function renderIndia() {
    const data = campaign.international?.india;
    if (!data) return;
    const stage = $('#india-video');
    if (stage && data.video) new VideoStage(stage, [data.video], 'Индия · 2023');
    const grid = $('#india-gallery');
    if (!grid) return;
    const photos = data.photos || [];
    grid.innerHTML = photos.map((photo, index) => {
      const modifier = photo.orientation === 'wide' ? ' is-wide' : '';
      return '<button class="india-photo' + modifier + '" type="button" data-india-index="' + index + '" aria-label="Открыть фото: ' + esc(photo.caption || '') + '">' +
        '<img src="' + esc(photo.src) + '" alt="' + esc(photo.alt || '') + '" loading="lazy" decoding="async">' +
        '<span>' + esc(photo.caption || '') + '</span></button>';
    }).join('');
    grid.addEventListener('click', event => {
      const button = event.target.closest('[data-india-index]');
      if (button) openLightbox(Number(button.dataset.indiaIndex), photos);
    });
  }

  function renderCorporate() {
    const section = $('#corporate');
    const grid = $('#corporate-gallery');
    if (!section || !grid) return;
    const items = (campaign.corporate?.items || []).filter(item => item.enabled !== false);
    if (!items.length) { section.classList.add('is-hidden'); return; }
    grid.innerHTML = items.map(item => '<figure><img src="' + esc(item.src) + '" alt="' + esc(item.alt || '') + '" loading="lazy"><figcaption>' + esc(item.caption || '') + '</figcaption></figure>').join('');
  }

  /* ---------- monthly slots (Asia/Almaty) ---------- */
  function renderMonthly() {
    const box = $('#month-note');
    const text = $('#month-text');
    const monthly = campaign.monthly || {};
    if (!box || !text || monthly.enabled === false) return;
    const month = new Intl.DateTimeFormat('ru-RU', { month: 'long', timeZone: 'Asia/Almaty' }).format(new Date());
    text.textContent = String(monthly.monthTemplate || '').replace('{month}', month);
    const slots = Number(monthly.remainingSlots);
    if (Number.isFinite(slots) && slots > 0 && monthly.slotsUpdatedAt) {
      const slotLine = document.createElement('span');
      slotLine.className = 'month-slots';
      slotLine.textContent = ' ' + String(monthly.slotsTemplate || '').replace('{count}', String(slots));
      text.appendChild(slotLine);
    }
    box.classList.remove('is-hidden');
  }

  function setupScrollProgress() {
    const bar = $('#scroll-progress-bar');
    if (!bar) return;
    const update = () => {
      const height = document.documentElement.scrollHeight - window.innerHeight;
      const value = height > 0 ? (window.scrollY / height) * 100 : 0;
      bar.style.width = `${Math.min(100, Math.max(0, value))}%`;
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
  }

  function renderFaq() {
    const list = $('#faq-list');
    if (!list) return;
    list.innerHTML = (campaign.faq?.items || []).map((item, index) => `
      <details${index === 0 ? ' open' : ''}>
        <summary>${esc(item.q)}</summary>
        <p>${esc(item.a)}</p>
      </details>`).join('');
  }

  /* ---------- quiz trigger ---------- */
  function setupQuizTriggers() {
    document.addEventListener('click', event => {
      const trigger = event.target.closest('[data-open-quiz]');
      if (!trigger) return;
      event.preventDefault();
      const detail = {
        source: trigger.dataset.source || 'cta',
        interest: trigger.dataset.interest || null,
        packageId: trigger.dataset.package || null
      };
      document.dispatchEvent(new CustomEvent('blaze:openQuiz', { detail }));
      if (!window.BlazeQuiz) $('#quiz')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  function setupMobileCta() {
    const cta = $('#mobile-cta');
    const quiz = $('#quiz');
    if (!cta || !quiz || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(entries => {
      const entry = entries[0];
      cta.classList.toggle('is-quiz-open', Boolean(entry && entry.isIntersecting && entry.intersectionRatio >= 0.22));
    }, { threshold: [0, 0.22, 0.5, 0.75] });
    observer.observe(quiz);
  }

  /* ---------- consent ---------- */
  function setupAnalytics() {
    const banner = $('#cookie-banner');
    if (!hasAnalytics()) {
      banner?.classList.add('is-hidden');
      return;
    }
    const stored = safeGet(consentKey);
    if (stored === 'granted') {
      startAnalytics();
      banner?.classList.add('is-hidden');
      return;
    }
    if (stored === 'denied') {
      banner?.classList.add('is-hidden');
      return;
    }
    if (!banner) return;
    banner.classList.remove('is-hidden');
    $('#cookie-accept')?.addEventListener('click', () => {
      safeSet(consentKey, 'granted');
      banner.classList.add('is-hidden');
      startAnalytics();
      track('consent_update', { analytics: true });
      track('page_view', { page: 'blaze-show-main-4', after_consent: true });
      toast('Аналитика включена');
    });
    $('#cookie-essential')?.addEventListener('click', () => {
      safeSet(consentKey, 'denied');
      banner.classList.add('is-hidden');
      toast('Используются только необходимые файлы');
    });
  }

  /* ---------- reveal / misc ---------- */
  function setupReveal() {
    if (!('IntersectionObserver' in window)) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const targets = $$('.section-head, .stage-card, .package-card, .dance-card, .deposit-card, .quiz-card, .faq-list, .final-inner');
    targets.forEach(el => el.classList.add('reveal'));
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    targets.forEach(el => observer.observe(el));
  }

  function setupGlobalVideoState() {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { stopAllStages(); stopBackground(); }
    });
  }

  /* ---------- boot ---------- */
  function init() {
    applyConfig();
    setupHeader();
    renderStages();
    renderFlashTable();
    renderGallery();
    setupLightbox();
    renderReviews();
    setupVideoModal();
    renderPackages();
    renderDances();
    renderBatyrs();
    renderInternational();
    renderIndia();
    renderCorporate();
    renderMonthly();
    setupScrollProgress();
    renderFaq();
    setupStages();
    setupBackgroundVideo();
    setupQuizTriggers();
    setupMobileCta();
    setupAnalytics();
    setupReveal();
    setupGlobalVideoState();

    window.BlazeUI = {
      cfg: base,
      campaign,
      variant,
      money,
      esc,
      utm,
      toast,
      track,
      waLink,
      stopVideos: () => { stopAllStages(); stopBackground(); }
    };

    track('page_view', { page: 'blaze-show-main-4' });
    document.dispatchEvent(new CustomEvent('blaze:ui-ready'));
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
