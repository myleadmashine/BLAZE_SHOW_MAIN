/* BLAZE SHOW — core UI. No dependencies. */
(() => {
  'use strict';

  const cfg = window.BLAZE_CONFIG || {};
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const money = value => new Intl.NumberFormat('ru-RU').format(Math.round(Number(value) || 0));
  const digits = value => String(value || '').replace(/\D/g, '');
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const esc = value => String(value == null ? '' : value)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#039;');

  const state = {
    discount: 0,
    galleryFilter: 'all',
    galleryItems: [],
    lightboxIndex: 0,
    analyticsStarted: false,
    lastFocus: null
  };

  const consentKey = 'blaze_consent_v1';
  const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
  const safeGet = key => { try { return localStorage.getItem(key); } catch (_) { return null; } };
  const safeSet = (key, value) => { try { localStorage.setItem(key, value); } catch (_) {} };

  const utm = (() => {
    const params = new URLSearchParams(location.search);
    const fromUrl = {};
    UTM_KEYS.forEach(key => { if (params.get(key)) fromUrl[key] = params.get(key); });
    if (Object.keys(fromUrl).length) {
      try { sessionStorage.setItem('blaze_utm', JSON.stringify(fromUrl)); } catch (_) {}
      return fromUrl;
    }
    try {
      const stored = JSON.parse(sessionStorage.getItem('blaze_utm') || '{}');
      return stored && typeof stored === 'object' ? stored : {};
    } catch (_) { return {}; }
  })();

  function getPath(object, path) {
    return path.split('.').reduce((acc, key) => (acc == null ? undefined : acc[key]), object);
  }

  function discounted(value) {
    return Math.round(Number(value) * (1 - state.discount / 100));
  }

  function waLink(text) {
    const number = digits(cfg.contacts?.whatsappNumber);
    if (!number) return '';
    const base = `https://wa.me/${number}`;
    return text ? `${base}?text=${encodeURIComponent(text)}` : base;
  }

  function track(eventName, params = {}) {
    if (!state.analyticsStarted) return;
    try {
      if (typeof window.gtag === 'function') window.gtag('event', eventName, params);
      const ymId = cfg.analytics?.yandexMetricaId;
      if (ymId && typeof window.ym === 'function') window.ym(ymId, 'reachGoal', eventName, params);
      if (typeof window.clarity === 'function') window.clarity('event', eventName);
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

  /* ---------------- config text / links ---------------- */
  function applyConfig() {
    $$('[data-cfg]').forEach(el => {
      const value = getPath(cfg, el.dataset.cfg);
      if (value == null) return;
      const string = String(value);
      if (/<[a-z][\s\S]*>/i.test(string)) el.innerHTML = string;
      else el.textContent = string;
    });

    const proof = $('#hero-proof');
    if (proof) {
      if (cfg.texts?.hero?.proofEnabled === true) proof.classList.remove('is-hidden');
      else proof.classList.add('is-hidden');
    }

    if (cfg.seo?.title) document.title = cfg.seo.title;
    const description = $('meta[name="description"]');
    if (description && cfg.seo?.description) description.setAttribute('content', cfg.seo.description);

    $$('[data-instagram]').forEach(link => {
      if (cfg.site?.instagramUrl) link.href = cfg.site.instagramUrl;
      else link.classList.add('is-hidden');
    });

    $$('[data-contact="whatsapp"]').forEach(link => {
      const href = waLink('');
      if (href) {
        link.href = href;
        link.classList.remove('is-hidden');
      } else {
        link.classList.add('is-hidden');
      }
    });

    const year = $('#current-year');
    if (year) year.textContent = new Date().getFullYear();
  }

  /* ---------------- header / menu ---------------- */
  function setupHeader() {
    const header = $('.site-header');
    const toggle = $('.menu-toggle');
    const nav = $('#primary-nav');
    if (!header) return;

    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    if (!toggle || !nav) return;
    const close = () => {
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Открыть меню');
      nav.classList.remove('is-open');
    };
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
      nav.classList.toggle('is-open', open);
    });
    nav.addEventListener('click', event => {
      if (event.target.closest('a')) close();
    });
    document.addEventListener('keydown', event => { if (event.key === 'Escape') close(); });
    window.addEventListener('resize', () => { if (window.innerWidth > 720) close(); });
  }

  /* ---------------- packages ---------------- */
  function renderPackages() {
    const grid = $('#package-grid');
    if (!grid) return;
    const items = (cfg.packages?.items || []).filter(item => item.enabled !== false);
    const currency = cfg.packages?.currency || '₸';

    grid.innerHTML = items.map(item => {
      const price = Number(item.price) || 0;
      const from = item.priceFrom ? '<span class="from">от</span>' : '';
      return `
        <article class="package-card${item.featured ? ' is-featured' : ''}" data-package-id="${esc(item.id)}" data-price="${price}">
          ${item.badge ? `<span class="package-badge">${esc(item.badge)}</span>` : ''}
          <h3 class="package-name">${esc(item.name)}</h3>
          <p class="package-desc">${esc(item.description)}</p>
          <div class="package-price">
            ${from}
            <strong data-price-value>${money(price)}</strong>
            <span class="currency">${esc(currency)}</span>
            <span class="price-base is-hidden" data-price-base></span>
          </div>
          <p class="package-price-after" data-price-after aria-live="polite"></p>
          <ul class="package-features">
            ${(item.features || []).map(feature => `<li>${esc(feature)}</li>`).join('')}
          </ul>
          <button class="button ${item.featured ? 'button-gold' : 'button-outline'}" type="button"
            data-open-quiz data-source="package-${esc(item.id)}" data-package="${esc(item.id)}"
            data-cfg="packages.items.${esc(item.id)}.cta">${esc(item.cta || 'Узнать подробнее')}</button>
          <p class="package-note">${item.id === 'platinum'
            ? 'Итоговая смета и состав согласуются индивидуально.'
            : 'Скидка после квиза. Доступность даты подтверждает продюсер.'}</p>
        </article>`;
    }).join('');

    refreshPackagePrices();
  }

  function refreshPackagePrices() {
    $$('.package-card[data-price]').forEach(card => {
      const base = Number(card.dataset.price) || 0;
      const final = discounted(base);
      const value = $('[data-price-value]', card);
      const baseEl = $('[data-price-base]', card);
      const after = $('[data-price-after]', card);
      if (value) value.textContent = money(state.discount > 0 ? final : base);
      if (baseEl) {
        if (state.discount > 0) {
          baseEl.innerHTML = `вместо <s>${money(base)}</s>`;
          baseEl.classList.remove('is-hidden');
        } else {
          baseEl.classList.add('is-hidden');
        }
      }
      if (after) {
        after.textContent = state.discount > 0
          ? `Скидка ${state.discount}% · экономия ${money(base - final)} ${cfg.packages?.currency || '₸'}`
          : '';
      }
    });
  }

  function setDiscount(value) {
    state.discount = clamp(Number(value) || 0, 0, Number(cfg.quiz?.maxDiscount) || 10);
    refreshPackagePrices();
    document.dispatchEvent(new CustomEvent('blaze:discount', { detail: { discount: state.discount } }));
  }

  /* ---------------- extras ---------------- */
  function renderExtras() {
    const grid = $('#extras-grid');
    const section = $('#extras');
    if (!grid || !section) return;
    if (cfg.extras?.enabled === false) { section.classList.add('is-hidden'); return; }
    const items = (cfg.extras?.items || []).filter(item => item.enabled !== false);
    if (!items.length) {
      grid.innerHTML = `<p class="section-note">${esc(cfg.texts?.extras?.empty || 'Дополнительные форматы уточняются.')}</p>`;
      return;
    }
    grid.innerHTML = items.map(item => `
      <article class="extra-card">
        <div class="extra-media">
          ${item.media ? `<img src="${esc(item.media)}" alt="${esc(item.alt || item.name)}" loading="lazy" decoding="async">` : ''}
        </div>
        <div class="extra-body">
          <h3>${esc(item.name)}</h3>
          <p>${esc(item.description)}</p>
          <span class="extra-price">${esc(item.priceLabel || 'Стоимость по запросу')}</span>
        </div>
      </article>`).join('');
  }

  /* ---------------- video players ---------------- */
  function playerMarkup(item, autoplay) {
    const mediaId = item.id || item.mediaId;
    if (!mediaId) return '';
    if (item.provider === 'wistia') {
      const src = `https://fast.wistia.net/embed/iframe/${encodeURIComponent(mediaId)}?videoFoam=true&autoPlay=${autoplay ? 'true' : 'false'}&playsinline=true`;
      return `<iframe src="${src}" title="${esc(item.title)}" allow="autoplay; fullscreen; picture-in-picture" loading="lazy"></iframe>`;
    }
    if (item.provider === 'youtube') {
      const src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(mediaId)}?autoplay=${autoplay ? 1 : 0}&rel=0&modestbranding=1&playsinline=1`;
      return `<iframe src="${src}" title="${esc(item.title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" loading="lazy"></iframe>`;
    }
    return '';
  }

  function mediaLabel(item) {
    return item.title || 'Видео Blaze Show';
  }

  function ratioClass(item) {
    const value = String(item.aspectRatio || '9 / 16');
    const parts = value.split('/').map(part => Number(part.trim()));
    if (parts.length === 2 && parts[0] / parts[1] > 1.15) return 'wide';
    return 'tall';
  }

  class VideoCarousel {
    constructor(root, items, label) {
      this.root = root;
      this.items = (items || []).filter(item => item.enabled !== false);
      this.label = label || 'Видео';
      this.index = 0;
      this.loaded = false;
      if (!this.items.length) { root.classList.add('is-hidden'); return; }
      this.render();
      this.bind();
      this.update();
    }

    render() {
      this.root.innerHTML = `
        <div class="vc" role="region" aria-roledescription="карусель" aria-label="${esc(this.label)}" tabindex="0">
          <div class="vc-stage" data-ratio="tall">
            <div class="vc-slide"></div>
            <button class="vc-arrow prev" type="button" aria-label="Предыдущее видео">←</button>
            <button class="vc-arrow next" type="button" aria-label="Следующее видео">→</button>
          </div>
          <div class="vc-bar">
            <div class="vc-meta">
              <span class="vc-count"></span>
              <span class="vc-title"></span>
              <span class="vc-caption"></span>
            </div>
            <div class="vc-dots" role="tablist" aria-label="Выбор видео"></div>
          </div>
          <div class="vc-thumbs" aria-label="Миниатюры видео"></div>
        </div>`;
      this.vc = $('.vc', this.root);
      this.stage = $('.vc-stage', this.root);
      this.slide = $('.vc-slide', this.root);
      this.count = $('.vc-count', this.root);
      this.title = $('.vc-title', this.root);
      this.caption = $('.vc-caption', this.root);
      this.dots = $('.vc-dots', this.root);
      this.thumbs = $('.vc-thumbs', this.root);
      this.prev = $('.vc-arrow.prev', this.root);
      this.next = $('.vc-arrow.next', this.root);

      this.dots.innerHTML = this.items.map((item, index) =>
        `<button class="vc-dot" type="button" role="tab" aria-label="Видео ${index + 1}: ${esc(item.title)}" data-index="${index}"></button>`).join('');
      this.thumbs.innerHTML = this.items.map((item, index) =>
        `<button class="vc-thumb" type="button" data-index="${index}" aria-label="Открыть видео ${index + 1}: ${esc(item.title)}">
          ${item.poster ? `<img src="${esc(item.poster)}" alt="" loading="lazy" decoding="async">` : ''}
        </button>`).join('');
    }

    bind() {
      this.prev.addEventListener('click', () => this.go(-1));
      this.next.addEventListener('click', () => this.go(1));
      this.dots.addEventListener('click', event => {
        const button = event.target.closest('[data-index]');
        if (button) this.show(Number(button.dataset.index), true);
      });
      this.thumbs.addEventListener('click', event => {
        const button = event.target.closest('[data-index]');
        if (button) this.show(Number(button.dataset.index), true);
      });
      this.vc.addEventListener('keydown', event => {
        if (event.target.closest('iframe')) return;
        if (event.key === 'ArrowLeft') { event.preventDefault(); this.go(-1); }
        if (event.key === 'ArrowRight') { event.preventDefault(); this.go(1); }
      });

      let startX = 0;
      let startY = 0;
      let tracking = false;
      this.stage.addEventListener('pointerdown', event => {
        if (event.pointerType === 'mouse' && event.button !== 0) return;
        if (event.target.closest('button, iframe')) return;
        tracking = true;
        startX = event.clientX;
        startY = event.clientY;
      });
      this.stage.addEventListener('pointerup', event => {
        if (!tracking) return;
        tracking = false;
        const dx = event.clientX - startX;
        const dy = event.clientY - startY;
        if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.3) this.go(dx < 0 ? 1 : -1);
      });
      this.stage.addEventListener('pointercancel', () => { tracking = false; });
    }

    go(delta) {
      this.show(this.index + delta, true);
    }

    show(index, userInitiated) {
      const next = clamp(index, 0, this.items.length - 1);
      if (next === this.index && this.loaded) return;
      if (next !== this.index) {
        this.index = next;
        this.loaded = false;
        if (userInitiated) track('video_select', { carousel: this.label, index: this.index });
      }
      this.update();
      if (userInitiated) this.vc.focus({ preventScroll: true });
    }

    update() {
      const item = this.items[this.index];
      if (!item) return;
      this.stage.dataset.ratio = ratioClass(item);
      this.stage.style.aspectRatio = item.aspectRatio || '9 / 16';
      this.slide.innerHTML = `
        ${item.poster ? `<img class="vc-poster" src="${esc(item.poster)}" alt="" decoding="async">` : ''}
        <div class="vc-topline"><span>${esc(this.label)}</span><span>${String(this.index + 1).padStart(2, '0')} / ${String(this.items.length).padStart(2, '0')}</span></div>
        <button class="vc-play" type="button" aria-label="Смотреть: ${esc(mediaLabel(item))}">▶</button>`;
      $('.vc-play', this.slide).addEventListener('click', () => this.play());
      this.count.textContent = `${String(this.index + 1).padStart(2, '0')} / ${String(this.items.length).padStart(2, '0')}`;
      this.title.textContent = mediaLabel(item);
      this.caption.textContent = item.caption || '';
      this.prev.disabled = this.index === 0;
      this.next.disabled = this.index === this.items.length - 1;
      $$('.vc-dot', this.dots).forEach((dot, i) => {
        dot.classList.toggle('is-active', i === this.index);
        dot.setAttribute('aria-selected', i === this.index ? 'true' : 'false');
      });
      $$('.vc-thumb', this.thumbs).forEach((thumb, i) => {
        thumb.classList.toggle('is-active', i === this.index);
      });
      const activeThumb = this.thumbs.children[this.index];
      if (activeThumb) {
        this.thumbs.scrollLeft = Math.max(0, activeThumb.offsetLeft - this.thumbs.clientWidth / 2 + activeThumb.offsetWidth / 2);
      }
    }

    play() {
      if (this.loaded) return;
      const item = this.items[this.index];
      const host = document.createElement('div');
      host.className = 'vc-player';
      host.innerHTML = playerMarkup(item, true);
      this.slide.appendChild(host);
      this.loaded = true;
      const play = $('.vc-play', this.slide);
      if (play) play.classList.add('is-hidden');
      track('video_play', { carousel: this.label, provider: item.provider, media_id: item.id });
    }
  }

  function setupCarousels() {
    const hero = $('#hero-carousel');
    if (hero) new VideoCarousel(hero, cfg.videos?.heroCarousel, cfg.texts?.hero?.carouselLabel || 'Видео Blaze Show');

    const batyr = $('#batyr-carousel');
    if (batyr) new VideoCarousel(batyr, cfg.videos?.batyrCarousel, cfg.texts?.batyr?.carouselLabel || 'Видео батыров');

    const shorts = $('#shorts-carousel');
    if (shorts) new VideoCarousel(shorts, cfg.videos?.shortsCarousel, cfg.texts?.shorts?.carouselLabel || 'Видео Blaze Show');
  }

  /* ---------------- background video ---------------- */
  function setupBackgrounds() {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const connection = navigator.connection || {};
    if (reduce || connection.saveData) return;

    $$('.media-bg[data-background]').forEach(host => {
      const item = getPath(cfg.videos, host.dataset.background);
      if (!item || item.enabled === false || item.provider !== 'youtube') return;
      const mount = $('.media-bg-mount', host);
      if (!mount) return;
      let loaded = false;
      const load = () => {
        if (loaded) return;
        loaded = true;
        const iframe = document.createElement('iframe');
        iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(item.id)}?autoplay=1&mute=1&controls=0&loop=1&playlist=${encodeURIComponent(item.id)}&playsinline=1&modestbranding=1&rel=0&iv_load_policy=3&disablekb=1&fs=0`;
        iframe.title = item.title || '';
        iframe.setAttribute('tabindex', '-1');
        iframe.setAttribute('aria-hidden', 'true');
        iframe.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture');
        iframe.addEventListener('load', () => host.classList.add('is-video-ready'), { once: true });
        mount.appendChild(iframe);
      };
      if (!('IntersectionObserver' in window)) { setTimeout(load, 1800); return; }
      const observer = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          observer.disconnect();
          setTimeout(load, 1500);
        }
      }, { rootMargin: '120px' });
      observer.observe(host);
    });
  }

  /* ---------------- gallery ---------------- */
  function setupGallery() {
    const section = $('#gallery');
    const track = $('#gallery-track');
    const filters = $('#gallery-filters');
    if (!section || !track || !filters) return;
    if (cfg.gallery?.enabled === false) { section.classList.add('is-hidden'); return; }

    state.galleryItems = (cfg.gallery?.items || []).filter(item => item.enabled !== false);
    const categories = (cfg.gallery?.categories || []).filter(cat =>
      cat.id === 'all' || state.galleryItems.some(item => item.category === cat.id));

    filters.innerHTML = categories.map(cat =>
      `<button class="filter-btn${cat.id === state.galleryFilter ? ' is-active' : ''}" type="button" role="tab" aria-selected="${cat.id === state.galleryFilter}" data-filter="${esc(cat.id)}">${esc(cat.label)}</button>`).join('');

    const visibleItems = () => state.galleryFilter === 'all'
      ? state.galleryItems
      : state.galleryItems.filter(item => item.category === state.galleryFilter);

    const render = () => {
      const items = visibleItems();
      track.innerHTML = items.map((item, index) => `
        <button class="gallery-card" type="button" data-index="${index}" aria-label="Открыть фото: ${esc(item.caption || item.alt)}">
          <img src="${esc(item.src)}" alt="${esc(item.alt || item.caption || '')}" loading="lazy" decoding="async">
          <figcaption><span>${esc(item.caption || '')}</span><span aria-hidden="true">↗</span></figcaption>
        </button>`).join('');
      renderDots(items.length);
      track.scrollLeft = 0;
      updateDots(0);
    };

    const dots = $('#gallery-dots');
    const renderDots = count => {
      if (!dots) return;
      dots.innerHTML = Array.from({ length: count }, (_, i) =>
        `<button type="button" data-index="${i}" aria-label="Фото ${i + 1}"></button>`).join('');
    };

    const updateDots = index => {
      if (!dots) return;
      $$('button', dots).forEach((dot, i) => dot.classList.toggle('is-active', i === index));
    };

    const currentIndex = () => {
      const cards = $$('.gallery-card', track);
      if (!cards.length) return 0;
      let best = 0;
      let distance = Infinity;
      cards.forEach((card, i) => {
        const delta = Math.abs(card.offsetLeft - track.scrollLeft - track.offsetLeft);
        if (delta < distance) { distance = delta; best = i; }
      });
      return best;
    };

    const scrollToIndex = index => {
      const cards = $$('.gallery-card', track);
      const card = cards[clamp(index, 0, cards.length - 1)];
      if (card) track.scrollTo({ left: card.offsetLeft - track.offsetLeft, behavior: 'smooth' });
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
      render();
      track.focus({ preventScroll: true });
    });

    track.addEventListener('click', event => {
      const card = event.target.closest('[data-index]');
      if (card) openLightbox(Number(card.dataset.index));
    });

    $('#gallery-prev')?.addEventListener('click', () => scrollToIndex(currentIndex() - 1));
    $('#gallery-next')?.addEventListener('click', () => scrollToIndex(currentIndex() + 1));
    dots?.addEventListener('click', event => {
      const button = event.target.closest('[data-index]');
      if (button) scrollToIndex(Number(button.dataset.index));
    });

    let raf = 0;
    track.addEventListener('scroll', () => {
      if (raf) return;
      raf = requestAnimationFrame(() => { raf = 0; updateDots(currentIndex()); });
    }, { passive: true });

    track.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft') { event.preventDefault(); scrollToIndex(currentIndex() - 1); }
      if (event.key === 'ArrowRight') { event.preventDefault(); scrollToIndex(currentIndex() + 1); }
    });

    render();
  }

  /* ---------------- lightbox ---------------- */
  function openLightbox(index) {
    const items = state.galleryFilter === 'all'
      ? state.galleryItems
      : state.galleryItems.filter(item => item.category === state.galleryFilter);
    if (!items.length) return;
    state.lastFocus = document.activeElement;
    state.lightboxIndex = clamp(index, 0, items.length - 1);
    const box = $('#lightbox');
    if (!box) return;
    box.classList.remove('is-hidden');
    document.body.classList.add('no-scroll');
    updateLightbox(items);
    $('[data-lightbox-close]', box)?.focus();
  }

  function updateLightbox(items) {
    const item = items[state.lightboxIndex];
    if (!item) return;
    const image = $('#lightbox-image');
    const caption = $('#lightbox-caption');
    if (image) { image.src = item.src; image.alt = item.alt || ''; }
    if (caption) caption.textContent = `${item.caption || ''} · ${state.lightboxIndex + 1} / ${items.length}`;
  }

  function closeLightbox() {
    const box = $('#lightbox');
    if (!box) return;
    box.classList.add('is-hidden');
    document.body.classList.remove('no-scroll');
    const image = $('#lightbox-image');
    if (image) image.src = '';
    if (state.lastFocus && typeof state.lastFocus.focus === 'function') state.lastFocus.focus();
  }

  function setupLightbox() {
    const box = $('#lightbox');
    if (!box) return;
    const items = () => state.galleryFilter === 'all'
      ? state.galleryItems
      : state.galleryItems.filter(item => item.category === state.galleryFilter);
    $('[data-lightbox-close]', box)?.addEventListener('click', closeLightbox);
    $('[data-lightbox-prev]', box)?.addEventListener('click', () => {
      const list = items();
      state.lightboxIndex = (state.lightboxIndex - 1 + list.length) % list.length;
      updateLightbox(list);
    });
    $('[data-lightbox-next]', box)?.addEventListener('click', () => {
      const list = items();
      state.lightboxIndex = (state.lightboxIndex + 1) % list.length;
      updateLightbox(list);
    });
    box.addEventListener('click', event => { if (event.target === box) closeLightbox(); });

    document.addEventListener('keydown', event => {
      if (box.classList.contains('is-hidden')) return;
      if (event.key === 'Escape') closeLightbox();
      if (event.key === 'ArrowLeft') $('[data-lightbox-prev]', box)?.click();
      if (event.key === 'ArrowRight') $('[data-lightbox-next]', box)?.click();
    });

    let startX = 0;
    box.addEventListener('pointerdown', event => { startX = event.clientX; });
    box.addEventListener('pointerup', event => {
      const dx = event.clientX - startX;
      if (Math.abs(dx) > 55) {
        if (dx < 0) $('[data-lightbox-next]', box)?.click();
        else $('[data-lightbox-prev]', box)?.click();
      }
    });
  }

  /* ---------------- reviews ---------------- */
  function setupReviews() {
    const section = $('#reviews');
    const track = $('#reviews-track');
    if (!section || !track) return;
    if (cfg.reviews?.enabled === false) { section.classList.add('is-hidden'); return; }
    const items = (cfg.reviews?.items || []).filter(item => item.enabled !== false);
    if (!items.length) { section.classList.add('is-hidden'); return; }

    track.innerHTML = items.map(item => {
      if (item.type === 'text') {
        return `<article class="review-card review-text">
          <blockquote>${esc(item.quote || '')}</blockquote>
          <footer>${esc(item.name || '')}${item.event ? ` · ${esc(item.event)}` : ''}</footer>
        </article>`;
      }
      return `<article class="review-card">
        <button class="review-video" type="button" data-review-index="${items.indexOf(item)}" aria-label="Смотреть: ${esc(item.title || 'видеоотзыв')}">
          ${item.poster ? `<img src="${esc(item.poster)}" alt="" loading="lazy" decoding="async">` : ''}
          <span class="vc-play" aria-hidden="true">▶</span>
        </button>
        <div class="review-body">
          <strong>${esc(item.title || 'Видеоотзыв')}</strong>
          ${item.caption ? `<p>${esc(item.caption)}</p>` : ''}
        </div>
      </article>`;
    }).join('');

    track.addEventListener('click', event => {
      const button = event.target.closest('[data-review-index]');
      if (!button) return;
      openVideo(items[Number(button.dataset.reviewIndex)]);
    });

    const dots = $('#reviews-dots');
    if (dots) {
      dots.innerHTML = items.map((item, i) =>
        `<button type="button" data-index="${i}" aria-label="Отзыв ${i + 1}"></button>`).join('');
      dots.addEventListener('click', event => {
        const button = event.target.closest('[data-index]');
        if (button) scrollReview(Number(button.dataset.index));
      });
    }

    const scrollReview = index => {
      const cards = $$('.review-card', track);
      const card = cards[clamp(index, 0, cards.length - 1)];
      if (card) track.scrollTo({ left: card.offsetLeft - track.offsetLeft, behavior: 'smooth' });
    };

    $('#reviews-prev')?.addEventListener('click', () => {
      const cards = $$('.review-card', track);
      const current = cards.findIndex(card => Math.abs(card.offsetLeft - track.scrollLeft - track.offsetLeft) < card.offsetWidth / 2);
      scrollReview(Math.max(0, (current < 0 ? 0 : current) - 1));
    });
    $('#reviews-next')?.addEventListener('click', () => {
      const cards = $$('.review-card', track);
      const current = cards.findIndex(card => Math.abs(card.offsetLeft - track.scrollLeft - track.offsetLeft) < card.offsetWidth / 2);
      scrollReview(Math.min(cards.length - 1, (current < 0 ? 0 : current) + 1));
    });

    track.addEventListener('scroll', () => {
      if (!dots) return;
      const cards = $$('.review-card', track);
      let best = 0;
      let distance = Infinity;
      cards.forEach((card, i) => {
        const delta = Math.abs(card.offsetLeft - track.scrollLeft - track.offsetLeft);
        if (delta < distance) { distance = delta; best = i; }
      });
      $$('button', dots).forEach((dot, i) => dot.classList.toggle('is-active', i === best));
    }, { passive: true });
  }

  /* ---------------- video modal ---------------- */
  function openVideo(item) {
    const modal = $('#video-modal');
    const host = $('#video-modal-player');
    const caption = $('#video-modal-caption');
    if (!modal || !host || !item) return;
    state.lastFocus = document.activeElement;
    host.classList.remove('is-wide');
    if (ratioClass(item) === 'wide') host.classList.add('is-wide');
    host.innerHTML = playerMarkup(item, true);
    if (caption) caption.textContent = [item.title, item.caption].filter(Boolean).join(' · ');
    modal.classList.remove('is-hidden');
    document.body.classList.add('no-scroll');
    $('[data-video-close]', modal)?.focus();
    track('video_play', { carousel: 'reviews', provider: item.provider, media_id: item.mediaId || item.id });
  }

  function closeVideo() {
    const modal = $('#video-modal');
    const host = $('#video-modal-player');
    if (!modal) return;
    modal.classList.add('is-hidden');
    document.body.classList.remove('no-scroll');
    if (host) host.innerHTML = '';
    if (state.lastFocus && typeof state.lastFocus.focus === 'function') state.lastFocus.focus();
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

  /* ---------------- analytics / consent ---------------- */
  function analyticsIds() {
    const a = cfg.analytics || {};
    return {
      ga4: String(a.ga4MeasurementId || '').trim(),
      ads: String(a.googleAdsId || '').trim(),
      adsLabel: String(a.googleAdsConversionLabel || '').trim(),
      metrika: String(a.yandexMetricaId || '').trim(),
      clarity: String(a.clarityProjectId || '').trim()
    };
  }

  function hasAnalytics() {
    const ids = analyticsIds();
    return Boolean(ids.ga4 || ids.ads || ids.metrika || ids.clarity);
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
      if (ids.ga4) window.gtag('config', ids.ga4, { anonymize_ip: true });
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
  }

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
    if (banner) {
      banner.classList.remove('is-hidden');
      $('#cookie-accept')?.addEventListener('click', () => {
        safeSet(consentKey, 'granted');
        banner.classList.add('is-hidden');
        startAnalytics();
        track('consent_update', { analytics: true });
        toast('Аналитика включена');
      });
      $('#cookie-essential')?.addEventListener('click', () => {
        safeSet(consentKey, 'denied');
        banner.classList.add('is-hidden');
        toast('Используются только необходимые файлы');
      });
    }
  }

  /* ---------------- quiz trigger / reveal ---------------- */
  function setupQuizTriggers() {
    document.addEventListener('click', event => {
      const trigger = event.target.closest('[data-open-quiz]');
      if (!trigger) return;
      event.preventDefault();
      const detail = {
        source: trigger.dataset.source || 'cta',
        packageId: trigger.dataset.package || null,
        interest: trigger.dataset.interest || null
      };
      document.dispatchEvent(new CustomEvent('blaze:openQuiz', { detail }));
      if (!window.BlazeQuiz) {
        $('#quiz')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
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

  function setupReveal() {
    if (!('IntersectionObserver' in window)) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const targets = $$('.section-head, .package-card, .extra-card, .quiz-card, .shorts-carousel, .faq-list, .final-cta-inner');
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

  function setupVideoDelegates() {
    document.addEventListener('click', event => {
      const link = event.target.closest('a[href^="#"]');
      if (!link) return;
      const id = link.getAttribute('href');
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (target) {
        event.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        history.replaceState(null, '', id);
      }
    });
  }

  /* ---------------- boot ---------------- */
  function init() {
    applyConfig();
    setupHeader();
    renderPackages();
    renderExtras();
    setupCarousels();
    setupGallery();
    setupLightbox();
    setupReviews();
    setupVideoModal();
    setupBackgrounds();
    setupQuizTriggers();
    setupMobileCta();
    setupVideoDelegates();
    setupAnalytics();
    setupReveal();

    window.BlazeUI = {
      cfg,
      money,
      esc,
      utm,
      toast,
      track,
      waLink,
      discounted,
      getDiscount: () => state.discount,
      setDiscount,
      openVideo,
      closeVideo,
      refreshPackages: refreshPackagePrices
    };
    document.dispatchEvent(new CustomEvent('blaze:ui-ready'));
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
