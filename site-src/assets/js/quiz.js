/* BLAZE SHOW — 5-step quiz, discount and lead handoff. No dependencies. */
(() => {
  'use strict';

  const cfg = window.BLAZE_CONFIG || {};
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const money = value => new Intl.NumberFormat('ru-RU').format(Math.round(Number(value) || 0));
  const esc = value => String(value == null ? '' : value)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#039;');
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const digits = value => String(value || '').replace(/\D/g, '');
  const storageKey = 'blaze_quiz_v2';

  const ui = () => window.BlazeUI || {};
  const currency = cfg.packages?.currency || '₸';
  const steps = Array.isArray(cfg.quiz?.steps) ? cfg.quiz.steps : [];
  const totalSteps = Math.max(1, steps.length || 5);
  const perStep = Number(cfg.quiz?.discountPerStep) || 2;
  const maxDiscount = Number(cfg.quiz?.maxDiscount) || 10;
  const packages = (cfg.packages?.items || []).filter(item => item.enabled !== false);

  const state = {
    step: 0,
    answers: {},
    source: '',
    started: false,
    submitting: false,
    deliveryStatus: '',
    deliveryMessage: '',
    lead: null,
    popupBlocked: false
  };

  /* ---------- storage ---------- */
  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(storageKey) || 'null');
      if (!raw || raw.version !== 2) return;
      if (raw.answers && typeof raw.answers === 'object') state.answers = raw.answers;
      const savedStep = Number(raw.step);
      if (Number.isFinite(savedStep)) state.step = clamp(savedStep, 0, totalSteps - 1);
    } catch (_) {}
  }

  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({
        version: 2,
        step: clamp(state.step, 0, totalSteps - 1),
        answers: state.answers
      }));
    } catch (_) {}
  }

  function clearStorage() {
    try { localStorage.removeItem(storageKey); } catch (_) {}
  }

  /* ---------- pricing ---------- */
  function answeredCount() {
    const a = state.answers;
    let count = 0;
    if (a.eventType) count += 1;
    if (a.dateUnknown === true || a.eventDate) count += 1;
    if (a.guestCount) count += 1;
    if (a.packageId) count += 1;
    if (a.venueUnknown === true || a.city) count += 1;
    return Math.min(count, totalSteps);
  }

  function discount() {
    return Math.min(answeredCount() * perStep, maxDiscount);
  }

  function currentPackage() {
    return packages.find(item => item.id === state.answers.packageId) || null;
  }

  function finalPrice(base) {
    return Math.round(Number(base) * (1 - discount() / 100));
  }

  function packagePriceLine(item) {
    const base = Number(item.price) || 0;
    const d = discount();
    if (!d) return `${item.priceFrom ? 'от ' : ''}${money(base)} ${currency}`;
    return `${item.priceFrom ? 'от ' : ''}${money(finalPrice(base))} ${currency}`;
  }

  function discountUI() {
    const d = discount();
    $$('[data-discount-value]').forEach(el => { el.textContent = `${d}%`; });
    if (window.BlazeUI?.setDiscount) window.BlazeUI.setDiscount(d);
    $$('[data-qp-price]').forEach(el => {
      const item = packages.find(pkg => pkg.id === el.dataset.qpPrice);
      if (item) el.textContent = packagePriceLine(item);
    });
    return d;
  }

  /* ---------- helpers ---------- */
  function stepById(id) {
    return steps.find(step => step.id === id) || {};
  }

  function stepTitle(id, fallback) {
    return stepById(id).title || fallback;
  }

  function stepHint(id, fallback) {
    return stepById(id).hint || fallback;
  }

  function progressPercent() {
    if (state.step >= totalSteps) return 100;
    return Math.round(((state.step + 1) / totalSteps) * 100);
  }

  function stepCountLabel() {
    if (state.lead) return 'Готово';
    if (state.step >= totalSteps) return 'Контакты';
    return `Шаг ${state.step + 1} из ${totalSteps}`;
  }

  function formatDate(value) {
    if (!value) return 'Дата пока неизвестна';
    const date = new Date(`${value}T00:00:00`);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  function todayISO() {
    const now = new Date();
    const offset = now.getTimezoneOffset();
    return new Date(now.getTime() - offset * 60000).toISOString().slice(0, 10);
  }

  function quizCard() {
    return $('#quiz-card');
  }

  function error(message) {
    const el = $('#quiz-error', quizCard() || document);
    if (el) el.textContent = message || '';
  }

  function focusCard() {
    const card = quizCard();
    if (!card) return;
    const target = card.querySelector('input:not([type=hidden]), button, select, textarea');
    if (target) target.focus({ preventScroll: true });
  }

  /* ---------- rendering ---------- */
  function headerMarkup() {
    const d = discount();
    return `
      <div class="quiz-head">
        <div class="quiz-discount">
          <small>${esc(cfg.texts?.quiz?.discountLabel || 'Ваша скидка')}</small>
          <strong data-discount-value>${d}%</strong>
        </div>
        <span class="quiz-step-count">${esc(stepCountLabel())}</span>
      </div>
      <div class="quiz-progress-track"><span style="width:${progressPercent()}%"></span></div>`;
  }

  function controlsMarkup(nextLabel) {
    return `
      <div class="quiz-controls">
        <button class="button button-back" type="button" data-back ${state.step === 0 ? 'disabled' : ''}>${esc(cfg.texts?.quiz?.back || 'Назад')}</button>
        <button class="button button-gold" type="button" data-next>${esc(nextLabel || cfg.texts?.quiz?.next || 'Далее')}</button>
      </div>
      <p class="form-error" id="quiz-error" role="alert"></p>`;
  }

  function singleMarkup(id, options, selected, cols) {
    return `
      <div class="choice-grid${cols === 2 ? ' cols-2' : ''}${id === 'eventType' ? ' compact' : ''}">
        ${options.map((option, index) => `
          <label class="choice">
            <input type="radio" name="${esc(id)}" value="${esc(option)}" ${selected === option ? 'checked' : ''}>
            <span>${esc(option)}</span>
          </label>`).join('')}
      </div>`;
  }

  function renderQuestion() {
    const card = quizCard();
    if (!card) return;
    const step = steps[state.step] || {};
    const a = state.answers;
    let body = '';
    let nextLabel = cfg.texts?.quiz?.next || 'Далее';

    if (step.id === 'eventType') {
      body = singleMarkup('eventType', step.options || [], a.eventType, 3);
    } else if (step.id === 'eventDate') {
      body = `
        <label class="field-label" for="quiz-date">Дата праздника</label>
        <input class="field-input" type="date" id="quiz-date" name="eventDate" min="${todayISO()}" value="${esc(a.eventDate || '')}" ${a.dateUnknown ? 'disabled' : ''}>
        <label class="checkbox-line">
          <input type="checkbox" name="dateUnknown" ${a.dateUnknown ? 'checked' : ''}>
          <span>${esc(step.unknownLabel || 'Дата пока неизвестна')}</span>
        </label>`;
    } else if (step.id === 'guestCount') {
      body = singleMarkup('guestCount', step.options || [], a.guestCount, 2);
    } else if (step.id === 'package') {
      body = `<div class="quiz-packages">
        ${packages.map(item => `
          <label class="quiz-package">
            <input type="radio" name="packageId" value="${esc(item.id)}" ${a.packageId === item.id ? 'checked' : ''}>
            <strong><span class="qp-name">${esc(item.name)}</span><span data-qp-price="${esc(item.id)}">${esc(packagePriceLine(item))}</span></strong>
            <small>${esc(item.quizDescription || item.description || '')}${item.priceFrom ? ' · итоговая смета индивидуально' : ''}</small>
          </label>`).join('')}
      </div>`;
    } else if (step.id === 'venue') {
      body = `
        <div class="field-grid">
          <div>
            <label class="field-label" for="quiz-city">${esc(step.cityLabel || 'Город')}</label>
            <select class="field-input" id="quiz-city" name="city" ${a.venueUnknown ? 'disabled' : ''}>
              <option value="">Выберите город</option>
              ${(step.cityOptions || []).map(option => `<option value="${esc(option)}" ${a.city === option ? 'selected' : ''}>${esc(option)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="field-label" for="quiz-hall">${esc(step.hallLabel || 'Площадка')}</label>
            <input class="field-input" id="quiz-hall" name="hall" type="text" value="${esc(a.hall || '')}" placeholder="Название ресторана или зала" ${a.venueUnknown ? 'disabled' : ''}>
          </div>
        </div>
        <label class="field-label" for="quiz-address">${esc(step.addressLabel || 'Адрес (необязательно)')}</label>
        <input class="field-input" id="quiz-address" name="address" type="text" value="${esc(a.address || '')}" placeholder="Улица, район" ${a.venueUnknown ? 'disabled' : ''}>
        <label class="checkbox-line">
          <input type="checkbox" name="venueUnknown" ${a.venueUnknown ? 'checked' : ''}>
          <span>${esc(step.unknownLabel || 'Площадка ещё выбирается')}</span>
        </label>`;
    } else {
      body = `<p class="quiz-hint">Этот шаг настраивается в config.js.</p>`;
    }

    if (state.step === totalSteps - 1) nextLabel = 'Получить скидку 10%';

    card.innerHTML = `
      <div class="quiz-step-panel">
        ${headerMarkup()}
        <h3>${esc(step.title || 'Вопрос')}</h3>
        <p class="quiz-hint">${esc(step.hint || '')}</p>
        ${body}
        ${controlsMarkup(nextLabel)}
      </div>`;
    discountUI();
  }

  function renderContacts() {
    const card = quizCard();
    if (!card) return;
    const d = discount();
    const pkg = currentPackage();
    const total = pkg ? finalPrice(pkg.price) : 0;
    const phoneConfigured = Boolean(digits(cfg.contacts?.whatsappNumber));
    const telegramConfigured = Boolean(cfg.contacts?.telegramUrl);
    const channelConfigured = phoneConfigured || telegramConfigured;

    card.innerHTML = `
      <div class="quiz-step-panel quiz-contact">
        ${headerMarkup()}
        <h3>${esc(cfg.quiz?.contacts?.title || `Вы заработали скидку ${d}%`)}</h3>
        <p class="contact-sub">${esc(cfg.quiz?.contacts?.subtitle || 'Оставьте контакты, и мы подготовим персональное предложение.')}</p>
        ${pkg ? `<div class="contact-package">
          <span>${esc(pkg.name)}</span>
          <strong>${money(total)} ${esc(currency)}</strong>
          <small>${d ? `вместо ${money(pkg.price)} ${esc(currency)} · скидка ${d}%` : 'без скидки'}</small>
        </div>` : ''}
        <form id="quiz-contact-form" novalidate>
          <div class="field-grid">
            <div>
              <label class="field-label" for="quiz-name">${esc(cfg.quiz?.contacts?.nameLabel || 'Ваше имя')}</label>
              <input class="field-input" id="quiz-name" name="name" type="text" autocomplete="name" placeholder="Как к вам обращаться" required>
            </div>
            <div>
              <label class="field-label" for="quiz-phone">${esc(cfg.quiz?.contacts?.phoneLabel || 'Номер телефона')}</label>
              <input class="field-input" id="quiz-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" placeholder="+7 ___ ___ __ __" required>
            </div>
          </div>
          ${channelConfigured ? `
          <span class="field-label">${esc(cfg.quiz?.contacts?.methodLabel || 'Способ связи')}</span>
          <div class="method-row">
            ${phoneConfigured ? `<label class="choice"><input type="radio" name="method" value="whatsapp" checked><span>${esc(cfg.quiz?.contacts?.whatsapp || 'WhatsApp')}</span></label>` : ''}
            ${telegramConfigured ? `<label class="choice"><input type="radio" name="method" value="telegram" ${phoneConfigured ? '' : 'checked'}><span>${esc(cfg.quiz?.contacts?.telegram || 'Telegram')}</span></label>` : ''}
            <label class="choice"><input type="radio" name="method" value="copy"><span>Другой способ</span></label>
          </div>` : ''}
          <label class="checkbox-line">
            <input type="checkbox" name="consent" required>
            <span>${esc(cfg.quiz?.contacts?.consentLabel || 'Согласен(на) на обработку персональных данных согласно')} <a href="privacy.html" target="_blank" rel="noopener">${esc(cfg.quiz?.contacts?.consentLink || 'политике конфиденциальности')}</a>.</span>
          </label>
          <p class="consent-error" id="quiz-error" role="alert"></p>
          <div class="quiz-contact-actions">
            <button class="button button-back" type="button" data-back>${esc(cfg.texts?.quiz?.back || 'Назад')}</button>
            <button class="button button-gold" type="submit" data-submit ${state.submitting ? 'disabled' : ''}>
              ${state.submitting ? 'Формируем…' : (phoneConfigured ? 'Получить предложение в WhatsApp' : channelConfigured ? 'Получить предложение' : 'Сформировать заявку')}
            </button>
          </div>
          <p class="result-note">${d ? `Скидка ${d}% будет зафиксирована в заявке. ` : ''}Мы не передаём контакты третьим лицам.</p>
        </form>
      </div>`;
    discountUI();
  }

  /* ---------- lead ---------- */
  function buildLead(name, phone, method) {
    const pkg = currentPackage();
    const base = pkg ? Number(pkg.price) || 0 : 0;
    const d = discount();
    const total = pkg ? finalPrice(base) : 0;
    const a = state.answers;
    return {
      id: `blaze-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      createdAt: new Date().toISOString(),
      source: state.source || 'site',
      name: name.trim(),
      phone: phone.trim(),
      method,
      eventType: a.eventType || '',
      eventDate: a.dateUnknown ? 'unknown' : (a.eventDate || ''),
      guestCount: a.guestCount || '',
      packageId: pkg?.id || '',
      packageName: pkg?.name || '',
      packagePriceFrom: Boolean(pkg?.priceFrom),
      basePrice: base,
      discountPercent: d,
      discountAmount: Math.round(base * d / 100),
      finalPrice: total,
      currency,
      venue: {
        unknown: a.venueUnknown === true,
        city: a.city || '',
        hall: a.hall || '',
        address: a.address || ''
      },
      utm: window.BlazeUI?.utm || {},
      pageUrl: location.href,
      consent: true,
      consentAt: new Date().toISOString()
    };
  }

  function leadText(lead) {
    const venue = lead.venue.unknown
      ? 'Площадка ещё выбирается'
      : [lead.venue.city, lead.venue.hall, lead.venue.address].filter(Boolean).join(', ') || 'Не указана';
    return [
      'BLAZE SHOW — заявка с сайта',
      `Создана: ${new Date(lead.createdAt).toLocaleString('ru-RU')}`,
      `Имя: ${lead.name}`,
      `Телефон: ${lead.phone}`,
      `Способ связи: ${lead.method}`,
      `Мероприятие: ${lead.eventType || 'Не указано'}`,
      `Дата праздника: ${lead.eventDate === 'unknown' ? 'Пока неизвестна' : formatDate(lead.eventDate)}`,
      `Гостей: ${lead.guestCount || 'Не указано'}`,
      `Площадка: ${venue}`,
      `Пакет: ${lead.packageName || 'Не выбран'}${lead.packagePriceFrom ? ' (от)' : ''}`,
      `Базовая стоимость: ${money(lead.basePrice)} ${lead.currency}`,
      `Скидка: ${lead.discountPercent}% (−${money(lead.discountAmount)} ${lead.currency})`,
      `Стоимость со скидкой: ${money(lead.finalPrice)} ${lead.currency}`,
      `UTM: ${Object.entries(lead.utm || {}).map(([key, value]) => `${key}=${value}`).join(', ') || 'direct'}`,
      `Страница: ${lead.pageUrl}`
    ].join('\n');
  }

  async function sendTelegramLead(lead) {
    const telegram = cfg.leadDelivery?.telegram || {};
    if (telegram.enabled !== true) return false;
    const token = String(telegram.botToken || '').trim();
    const chatId = String(telegram.chatId || '').trim();
    if (!token || !chatId) return false;
    try {
      const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: leadText(lead),
          disable_web_page_preview: true
        })
      });
      return response.ok;
    } catch (_) {
      return false;
    }
  }

  async function submitLead(event) {
    event.preventDefault();
    if (state.submitting) return;
    const form = event.target.closest('form');
    if (!form) return;
    const name = String(form.elements.name?.value || '').trim();
    const phone = String(form.elements.phone?.value || '').trim();
    const consent = Boolean(form.elements.consent?.checked);
    const method = form.querySelector('input[name="method"]:checked')?.value || 'copy';
    const phoneDigits = digits(phone);
    const errorEl = $('#quiz-error', form);

    if (name.length < 2) {
      if (errorEl) errorEl.textContent = 'Укажите имя — минимум 2 символа.';
      form.elements.name?.focus();
      return;
    }
    if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      if (errorEl) errorEl.textContent = 'Укажите телефон в международном формате: 10–15 цифр.';
      form.elements.phone?.focus();
      return;
    }
    if (!consent) {
      if (errorEl) errorEl.textContent = 'Нужно согласие на обработку персональных данных.';
      form.elements.consent?.focus();
      return;
    }
    if (errorEl) errorEl.textContent = '';

    const lead = buildLead(name, phone, method);
    state.lead = lead;
    state.popupBlocked = false;

    let whatsappOpened = false;
    if (method === 'whatsapp') {
      const url = window.BlazeUI?.waLink(leadText(lead));
      if (url) {
        if (/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)) {
          whatsappOpened = true;
          window.setTimeout(() => { window.location.href = url; }, 350);
        } else {
          const opened = window.open(url, '_blank', 'noopener');
          whatsappOpened = Boolean(opened);
          if (!opened) state.popupBlocked = true;
        }
      }
    }

    state.submitting = true;
    const submitButton = form.querySelector('[data-submit]');
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = 'Формируем…';
    }

    const telegramSent = await sendTelegramLead(lead);

    let endpointSent = false;
    let endpointFailed = false;
    const endpoint = String(cfg.leadDelivery?.endpoint || '').trim();
    if (endpoint) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), Number(cfg.leadDelivery?.timeoutMs) || 12000);
      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ lead, site: 'blaze-show' }),
          signal: controller.signal
        });
        endpointSent = response.ok;
        endpointFailed = !response.ok;
      } catch (_) {
        endpointFailed = true;
      } finally {
        clearTimeout(timer);
      }
    }

    let status = 'local';
    if (endpointSent || (telegramSent && whatsappOpened)) status = 'sent';
    else if (telegramSent) status = 'telegram';
    else if (whatsappOpened) status = 'whatsapp';
    else if (endpointFailed) status = 'failed';

    const notes = [];
    if (whatsappOpened) notes.push('WhatsApp открыт с готовым текстом заявки — нажмите «Отправить» в чате.');
    else if (method === 'whatsapp') notes.push('Браузер заблокировал окно WhatsApp. Нажмите «Открыть WhatsApp с заявкой» ниже — текст уже готов.');
    if (telegramSent) notes.push('Копия заявки отправлена в Telegram продюсера.');
    if (endpointSent) notes.push('Заявка принята сервером.');
    if (endpointFailed) notes.push('Сервер не принял заявку — используйте WhatsApp, Telegram или копию.');
    if (!notes.length) notes.push(cfg.quiz?.result?.noContact || 'Контакт для автоматической отправки пока не настроен. Скопируйте заявку или скачайте её — ответы не потеряются.');

    state.submitting = false;
    state.deliveryStatus = status;
    state.deliveryMessage = notes.join(' ');
    state.step = totalSteps;
    clearStorage();
    renderResult();

    window.BlazeUI?.track('lead_submit', {
      method,
      package_id: lead.packageId,
      discount: lead.discountPercent,
      value: lead.finalPrice,
      currency: lead.currency,
      delivery: status
    });
    window.BlazeUI?.track('quiz_complete', { discount: lead.discountPercent, package_id: lead.packageId });
  }

  /* ---------- result ---------- */
  function renderResult() {
    const card = quizCard();
    const lead = state.lead;
    if (!card || !lead) return;
    const name = lead.packageName || 'Программа';
    const wa = window.BlazeUI?.waLink(leadText(lead));
    const telegram = cfg.contacts?.telegramUrl;
    const instagram = cfg.site?.instagramUrl;
    const status = state.deliveryStatus;
    const message = state.deliveryMessage;

    card.innerHTML = `
      <div class="quiz-step-panel quiz-result">
        ${headerMarkup()}
        <div class="result-mark" aria-hidden="true">✦</div>
        <h3>${esc(cfg.quiz?.result?.title || `Ваша скидка ${lead.discountPercent}% зафиксирована в заявке`)}</h3>
        <p>${esc(cfg.quiz?.result?.subtitle || 'Проверьте ответы и отправьте заявку удобным способом.')}</p>
        <dl class="lead-summary">
          <div><dt>Имя</dt><dd>${esc(lead.name)}</dd></div>
          <div><dt>Телефон</dt><dd>${esc(lead.phone)}</dd></div>
          <div><dt>Мероприятие</dt><dd>${esc(lead.eventType || '—')}</dd></div>
          <div><dt>Дата</dt><dd>${esc(lead.eventDate === 'unknown' ? 'Пока неизвестна' : formatDate(lead.eventDate))}</dd></div>
          <div><dt>Гостей</dt><dd>${esc(lead.guestCount || '—')}</dd></div>
          <div><dt>Площадка</dt><dd>${esc(lead.venue.unknown ? 'Ещё выбирается' : [lead.venue.city, lead.venue.hall].filter(Boolean).join(', ') || '—')}</dd></div>
          <div><dt>Пакет</dt><dd>${esc(name)}</dd></div>
          <div><dt>Базовая стоимость</dt><dd>${money(lead.basePrice)} ${esc(lead.currency)}</dd></div>
          <div><dt>Скидка ${lead.discountPercent}%</dt><dd>−${money(lead.discountAmount)} ${esc(lead.currency)}</dd></div>
          <div class="total"><dt>Итого</dt><dd>${money(lead.finalPrice)} ${esc(lead.currency)}</dd></div>
        </dl>
        <div class="result-actions">
          ${wa ? `<a class="button button-whatsapp" href="${esc(wa)}" target="_blank" rel="noopener" data-wa>${esc(cfg.quiz?.result?.whatsapp || 'Открыть WhatsApp с заявкой')}</a>` : ''}
          ${telegram ? `<a class="button button-outline" href="${esc(telegram)}" target="_blank" rel="noopener">${esc(cfg.quiz?.result?.telegram || 'Отправить в Telegram')}</a>` : ''}
          <button class="button button-outline" type="button" data-copy>${esc(cfg.quiz?.result?.copy || 'Скопировать заявку')}</button>
          <button class="button button-outline" type="button" data-download>${esc(cfg.quiz?.result?.download || 'Скачать .txt')}</button>
          ${instagram ? `<a class="button button-back" href="${esc(instagram)}" target="_blank" rel="noopener">${esc(cfg.quiz?.result?.instagram || 'Написать в Instagram')}</a>` : ''}
        </div>
        <p class="result-note ${['sent', 'whatsapp', 'telegram'].includes(status) ? '' : 'is-warn'}">${esc(message || '')}</p>
        ${state.popupBlocked ? '<p class="result-note is-warn">Браузер заблокировал новое окно WhatsApp. Нажмите кнопку «Открыть WhatsApp с заявкой» ниже.</p>' : ''}
        <p><button class="quiz-reset-link" type="button" data-reset>${esc(cfg.quiz?.result?.reset || 'Заполнить заново')}</button></p>
      </div>`;
    discountUI();
  }

  /* ---------- navigation ---------- */
  function validateStep() {
    const a = state.answers;
    const step = steps[state.step] || {};
    if (step.id === 'eventType' && !a.eventType) return 'Выберите формат мероприятия.';
    if (step.id === 'eventDate' && !a.dateUnknown && !a.eventDate) return 'Выберите дату или отметьте «Дата пока неизвестна».';
    if (step.id === 'guestCount' && !a.guestCount) return 'Выберите примерное количество гостей.';
    if (step.id === 'package' && !a.packageId) return 'Выберите масштаб шоу.';
    if (step.id === 'venue' && !a.venueUnknown && !a.city) return 'Выберите город или отметьте «Площадка ещё выбирается».';
    return '';
  }

  function goNext() {
    const problem = validateStep();
    if (problem) { error(problem); return; }
    error('');
    if (state.step >= totalSteps - 1) {
      state.step = totalSteps;
      save();
      render();
      return;
    }
    state.step = clamp(state.step + 1, 0, totalSteps);
    save();
    render();
    window.BlazeUI?.track('quiz_step', { step: state.step, discount: discount() });
  }

  function goBack() {
    if (state.step === 0) return;
    state.step = state.step > totalSteps ? totalSteps - 1 : state.step - 1;
    save();
    render();
    window.BlazeUI?.track('quiz_step', { step: state.step, discount: discount() });
  }

  function render(focus = true) {
    if (state.lead) { renderResult(); return; }
    if (state.step >= totalSteps) renderContacts();
    else renderQuestion();
    if (focus) focusCard();
  }

  /* ---------- events ---------- */
  function handleChange(event) {
    const target = event.target;
    const name = target.name;
    const a = state.answers;
    if (!name) return;

    if (name === 'eventType' || name === 'guestCount' || name === 'packageId') {
      a[name] = target.value;
    } else if (name === 'eventDate') {
      a.eventDate = target.value;
      if (target.value) a.dateUnknown = false;
    } else if (name === 'dateUnknown') {
      a.dateUnknown = target.checked;
      if (target.checked) a.eventDate = '';
      const date = $('#quiz-date');
      if (date) { date.disabled = target.checked; if (target.checked) date.value = ''; }
    } else if (name === 'city') {
      a.city = target.value;
    } else if (name === 'hall') {
      a.hall = target.value;
    } else if (name === 'address') {
      a.address = target.value;
    } else if (name === 'venueUnknown') {
      a.venueUnknown = target.checked;
      ['#quiz-city', '#quiz-hall', '#quiz-address'].forEach(selector => {
        const field = $(selector);
        if (field) field.disabled = target.checked;
      });
      if (target.checked) {
        a.city = ''; a.hall = ''; a.address = '';
        const city = $('#quiz-city'); if (city) city.value = '';
        const hall = $('#quiz-hall'); if (hall) hall.value = '';
        const address = $('#quiz-address'); if (address) address.value = '';
      }
    }

    save();
    error('');
    discountUI();
    if (name === 'dateUnknown' || name === 'venueUnknown') render();
  }

  function handleInput(event) {
    const name = event.target.name;
    if (!['hall', 'address'].includes(name)) return;
    state.answers[name] = event.target.value;
    save();
  }

  function copyLead() {
    const lead = state.lead;
    if (!lead) return;
    const text = leadText(lead);
    const done = () => window.BlazeUI?.toast('Заявка скопирована');
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
    } else {
      fallbackCopy(text, done);
    }
  }

  function fallbackCopy(text, done) {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    try { document.execCommand('copy'); done(); }
    catch (_) { window.BlazeUI?.toast('Не удалось скопировать. Выделите текст вручную.'); }
    area.remove();
  }

  function downloadLead() {
    const lead = state.lead;
    if (!lead) return;
    const blob = new Blob([leadText(lead)], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `blaze-show-${lead.id}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function reset() {
    state.step = 0;
    state.answers = {};
    state.lead = null;
    state.submitting = false;
    state.deliveryStatus = '';
    state.deliveryMessage = '';
    state.popupBlocked = false;
    clearStorage();
    window.BlazeUI?.setDiscount(0);
    render();
    window.BlazeUI?.toast('Можно пройти квиз заново');
  }

  function handleClick(event) {
    if (event.target.closest('[data-back]')) { goBack(); return; }
    if (event.target.closest('[data-next]')) { goNext(); return; }
    if (event.target.closest('[data-reset]')) { reset(); return; }
    if (event.target.closest('[data-copy]')) { copyLead(); return; }
    if (event.target.closest('[data-download]')) { downloadLead(); return; }
    const wa = event.target.closest('[data-wa]');
    if (wa && state.lead) {
      window.BlazeUI?.track('lead_whatsapp_open', { package_id: state.lead.packageId, discount: state.lead.discountPercent });
    }
  }

  function bind() {
    const card = quizCard();
    if (!card) return;
    card.addEventListener('click', handleClick);
    card.addEventListener('change', handleChange);
    card.addEventListener('input', handleInput);
    card.addEventListener('submit', submitLead);

    document.addEventListener('blaze:openQuiz', event => open(event.detail || {}));
  }

  function open(detail) {
    if (detail.packageId && packages.some(item => item.id === detail.packageId)) {
      state.answers.packageId = detail.packageId;
    } else if (detail.interest === 'batyrs' && !state.answers.packageId) {
      const gold = packages.find(item => item.id === 'gold');
      if (gold) state.answers.packageId = gold.id;
    }
    state.source = detail.source || state.source;
    save();
    if (!state.started) {
      state.started = true;
      window.BlazeUI?.track('quiz_start', { source: state.source });
    }
    render(false);
    const card = quizCard();
    if (card) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => focusCard(), 450);
  }

  function init() {
    if (!quizCard()) return;
    load();
    bind();
    render(false);
    discountUI();
    window.BlazeQuiz = { open, reset };
    window.BlazeUI?.track?.('quiz_view', { step: state.step, discount: discount() });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
