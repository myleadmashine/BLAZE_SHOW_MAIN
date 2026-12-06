/*
 * BLAZE SHOW — квиз кампании «Звёзды Болливуда».
 * 5 шагов: мероприятие, дата, гости, интерактивы, площадка.
 * Затем контакты и передача заявки в WhatsApp. Без скидок и таймеров.
 */
(() => {
  'use strict';

  const cfg = window.BLAZE_BOLLYWOOD_CONFIG || {};
  const base = window.BLAZE_CONFIG || {};
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = value => String(value == null ? '' : value)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#039;');
  const digits = value => String(value || '').replace(/\D/g, '');
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const storageKey = 'blaze_bollywood_quiz_v1';

  const steps = Array.isArray(cfg.quiz?.steps) ? cfg.quiz.steps : [];
  const totalSteps = Math.max(1, steps.length || 5);
  const variant = window.BlazeUI?.variant || (() => {
    try { return sessionStorage.getItem(cfg.campaign?.variantStorageKey || '') || 'A'; } catch (_) { return 'A'; }
  })();

  const state = {
    step: 0,
    answers: { interactives: defaultInteractives() },
    contact: { name: '', phone: '', whatsapp: '' },
    source: '',
    started: false,
    submitting: false,
    lead: null,
    delivery: { status: 'none', message: '' }
  };

  function defaultInteractives() {
    const step = steps.find(item => item.id === 'interactives');
    return Array.isArray(step?.default) ? step.default.slice() : ['bollywood'];
  }

  function safeGet(key) {
    try { return localStorage.getItem(key); } catch (_) { return null; }
  }
  function safeSet(key, value) {
    try { localStorage.setItem(key, value); } catch (_) {}
  }
  function safeRemove(key) {
    try { localStorage.removeItem(key); } catch (_) {}
  }

  function load() {
    try {
      const raw = JSON.parse(safeGet(storageKey) || 'null');
      if (!raw || raw.version !== 1) return;
      if (raw.answers && typeof raw.answers === 'object') {
        state.answers = { ...state.answers, ...raw.answers };
        if (!Array.isArray(state.answers.interactives) || !state.answers.interactives.length) {
          state.answers.interactives = defaultInteractives();
        }
      }
      if (raw.contact && typeof raw.contact === 'object') state.contact = { ...state.contact, ...raw.contact };
      const savedStep = Number(raw.step);
      if (Number.isFinite(savedStep)) state.step = clamp(savedStep, 0, totalSteps);
    } catch (_) {}
  }

  function save() {
    safeSet(storageKey, JSON.stringify({
      version: 1,
      step: clamp(state.step, 0, totalSteps),
      answers: state.answers,
      contact: state.contact
    }));
  }

  function stepById(id) {
    return steps.find(step => step.id === id) || {};
  }

  function quizCard() {
    return $('#quiz-card');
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

  function progressPercent() {
    if (state.lead) return 100;
    return Math.round(((Math.min(state.step, totalSteps) + 1) / (totalSteps + 1)) * 100);
  }

  function stepCountLabel() {
    if (state.lead) return 'Готово';
    if (state.step >= totalSteps) return 'Контакты';
    return `Шаг ${state.step + 1} из ${totalSteps}`;
  }

  function setError(message) {
    const el = $('#quiz-error', quizCard() || document);
    if (el) el.textContent = message || '';
  }

  function focusCard() {
    const card = quizCard();
    if (!card) return;
    const target = card.querySelector('input:not([type=hidden]), button, select, textarea');
    if (target) target.focus({ preventScroll: true });
  }

  function headerMarkup() {
    return `
      <div class="quiz-head">
        <span class="quiz-badge">Звёзды Болливуда</span>
        <span class="quiz-step-count">${esc(stepCountLabel())}</span>
      </div>
      <div class="quiz-progress-track"><span style="width:${progressPercent()}%"></span></div>`;
  }

  function controlsMarkup(nextLabel) {
    return `
      <div class="quiz-controls">
        <button class="button button-back" type="button" data-back ${state.step === 0 ? 'disabled' : ''}>${esc(cfg.quiz?.contacts?.back || 'Назад')}</button>
        <button class="button button-gold" type="button" data-next>${esc(nextLabel || cfg.quiz?.contacts?.next || 'Далее')}</button>
      </div>
      <p class="form-error" id="quiz-error" role="alert"></p>`;
  }

  function singleMarkup(id, options, selected, compact) {
    return `
      <div class="choice-grid${compact ? ' compact' : ''}">
        ${options.map(option => `
          <label class="choice">
            <input type="radio" name="${esc(id)}" value="${esc(option)}" ${selected === option ? 'checked' : ''}>
            <span>${esc(option)}</span>
          </label>`).join('')}
      </div>`;
  }

  function interactivesMarkup(step) {
    const selected = state.answers.interactives || [];
    return `
      <div class="choice-grid${(step.options || []).length > 4 ? ' compact' : ''}">
        ${(step.options || []).map(option => `
          <label class="choice">
            <input type="checkbox" name="interactives" value="${esc(option.id)}" ${selected.includes(option.id) ? 'checked' : ''}>
            <span>${esc(option.label)}${option.note ? `<small>${esc(option.note)}</small>` : ''}</span>
          </label>`).join('')}
      </div>`;
  }

  function venueMarkup(step) {
    const a = state.answers;
    return `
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
      <label class="field-label" for="quiz-address">${esc(step.addressLabel || 'Адрес')}</label>
      <input class="field-input" id="quiz-address" name="address" type="text" value="${esc(a.address || '')}" placeholder="Улица, район" ${a.venueUnknown ? 'disabled' : ''}>
      <label class="checkbox-line">
        <input type="checkbox" name="venueUnknown" ${a.venueUnknown ? 'checked' : ''}>
        <span>${esc(step.unknownLabel || 'Площадка пока выбирается')}</span>
      </label>`;
  }

  function renderQuestion() {
    const card = quizCard();
    if (!card) return;
    const step = steps[state.step] || {};
    const a = state.answers;
    let body = '';
    let nextLabel = step.id === 'venue' ? 'Перейти к контактам' : (cfg.quiz?.contacts?.next || 'Далее');

    if (step.id === 'eventType') {
      body = singleMarkup('eventType', step.options || [], a.eventType, (step.options || []).length > 6);
    } else if (step.id === 'eventDate') {
      body = `
        <label class="field-label" for="quiz-date">Дата праздника</label>
        <input class="field-input" type="date" id="quiz-date" name="eventDate" min="${todayISO()}" value="${esc(a.eventDate || '')}" ${a.dateUnknown ? 'disabled' : ''}>
        <label class="checkbox-line">
          <input type="checkbox" name="dateUnknown" ${a.dateUnknown ? 'checked' : ''}>
          <span>${esc(step.unknownLabel || 'Дата пока неизвестна')}</span>
        </label>`;
    } else if (step.id === 'guestCount') {
      body = singleMarkup('guestCount', step.options || [], a.guestCount, false);
    } else if (step.id === 'interactives') {
      body = interactivesMarkup(step);
    } else if (step.id === 'venue') {
      body = venueMarkup(step);
    } else {
      body = '<p class="quiz-hint">Этот шаг настраивается в bollywood-config.js.</p>';
    }

    card.innerHTML = `
      <div class="quiz-step-panel">
        ${headerMarkup()}
        <h3>${esc(step.title || 'Вопрос')}</h3>
        <p class="quiz-hint">${esc(step.hint || '')}</p>
        ${body}
        ${controlsMarkup(nextLabel)}
      </div>`;
  }

  function renderContacts() {
    const card = quizCard();
    if (!card) return;
    const contacts = cfg.quiz?.contacts || {};
    const a = state.answers;
    const selected = selectedInteractiveLabels();
    card.innerHTML = `
      <div class="quiz-step-panel quiz-contact">
        ${headerMarkup()}
        <h3>${esc(contacts.title || 'Отлично! Подготовим программу под ваш праздник')}</h3>
        <p class="contact-sub">${esc(contacts.subtitle || 'Оставьте контакты — продюсер проверит дату и вернётся с индивидуальным сценарием и предварительным расчётом.')}</p>
        <div class="contact-summary">
          ${a.eventType ? `<span>${esc(a.eventType)}</span>` : ''}
          <span>${esc(a.dateUnknown ? 'Дата пока неизвестна' : formatDate(a.eventDate))}</span>
          ${a.guestCount ? `<span>${esc(a.guestCount)} гостей</span>` : ''}
          ${selected.map(label => `<span>${esc(label)}</span>`).join('')}
        </div>
        <form id="quiz-contact-form" novalidate>
          <div class="field-grid">
            <div>
              <label class="field-label" for="quiz-name">${esc(contacts.nameLabel || 'Имя')}</label>
              <input class="field-input" id="quiz-name" name="name" type="text" autocomplete="name" placeholder="Как к вам обращаться" value="${esc(state.contact.name || '')}" required>
            </div>
            <div>
              <label class="field-label" for="quiz-phone">${esc(contacts.phoneLabel || 'Телефон')}</label>
              <input class="field-input" id="quiz-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" placeholder="+7 ___ ___ __ __" value="${esc(state.contact.phone || '')}" required>
            </div>
          </div>
          <label class="field-label" for="quiz-whatsapp">${esc(contacts.whatsappLabel || 'WhatsApp')}</label>
          <input class="field-input" id="quiz-whatsapp" name="whatsapp" type="tel" inputmode="tel" placeholder="Если номер отличается от телефона" value="${esc(state.contact.whatsapp || '')}">
          <p class="quiz-skip">${esc(contacts.whatsappHint || 'Если номер отличается от телефона')}</p>
          <label class="checkbox-line">
            <input type="checkbox" name="consent" required>
            <span>${esc(contacts.consentLabel || 'Согласен(на) на обработку персональных данных согласно')} <a href="../../privacy.html" target="_blank" rel="noopener">${esc(contacts.consentLink || 'политике конфиденциальности')}</a>.</span>
          </label>
          <p class="consent-error" id="quiz-error" role="alert"></p>
          <div class="quiz-controls">
            <button class="button button-back" type="button" data-back>${esc(contacts.back || 'Назад')}</button>
            <button class="button button-gold" type="submit" data-submit ${state.submitting ? 'disabled' : ''}>${esc(state.submitting ? 'Формируем…' : (contacts.submit || 'Получить предложение'))}</button>
          </div>
        </form>
        <p class="result-note">${esc(cfg.quiz?.consentNote || '')}</p>
      </div>`;
  }

  function selectedInteractiveLabels() {
    const step = stepById('interactives');
    const selected = state.answers.interactives || [];
    return (step.options || [])
      .filter(option => selected.includes(option.id))
      .map(option => option.label);
  }

  function selectedInteractiveIds() {
    return Array.isArray(state.answers.interactives) ? state.answers.interactives.slice() : [];
  }

  function venueText() {
    const a = state.answers;
    if (a.venueUnknown) return 'Площадка пока выбирается';
    return [a.city, a.hall, a.address].filter(Boolean).join(', ') || 'Не указана';
  }

  function buildLead(name, phone, whatsapp) {
    const a = state.answers;
    return {
      id: `blaze-bollywood-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      createdAt: new Date().toISOString(),
      campaign: cfg.campaign?.id || 'bollywood-test',
      campaignName: cfg.campaign?.name || 'Звёзды Болливуда',
      source: state.source || 'bollywood-page',
      variant,
      variantAudience: variant === 'B' ? 'organizers' : 'parents',
      name: name.trim(),
      phone: phone.trim(),
      whatsapp: (whatsapp || phone).trim(),
      eventType: a.eventType || '',
      eventDate: a.dateUnknown ? 'unknown' : (a.eventDate || ''),
      guestCount: a.guestCount || '',
      interactives: selectedInteractiveIds(),
      interactiveLabels: selectedInteractiveLabels(),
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
    const date = lead.eventDate === 'unknown' ? 'Пока неизвестна' : formatDate(lead.eventDate);
    const utmText = Object.entries(lead.utm || {}).map(([key, value]) => `${key}=${value}`).join(', ') || 'direct';
    return [
      'ЗАЯВКА BLAZE SHOW',
      `Кампания: ${lead.campaignName}`,
      `Имя: ${lead.name}`,
      `Телефон: ${lead.phone}`,
      `WhatsApp: ${lead.whatsapp}`,
      `Мероприятие: ${lead.eventType || 'Не указано'}`,
      `Дата: ${date}`,
      `Гостей: ${lead.guestCount || 'Не указано'}`,
      `Интерактивы: ${lead.interactiveLabels.join(', ') || 'Не выбраны'}`,
      `Площадка: ${lead.venue.unknown ? 'Пока выбирается' : [lead.venue.city, lead.venue.hall, lead.venue.address].filter(Boolean).join(', ') || 'Не указана'}`,
      `Город: ${lead.venue.city || 'Не указан'}`,
      `UTM: ${utmText}`,
      `Вариант страницы: ${lead.variant} (${lead.variantAudience === 'organizers' ? 'организаторы' : 'родители'})`,
      `Страница: ${lead.pageUrl}`
    ].join('\n');
  }

  async function sendToEndpoint(lead) {
    const endpoint = String(base.leadDelivery?.endpoint || '').trim();
    if (!endpoint) return { status: 'none' };
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), Number(base.leadDelivery?.timeoutMs) || 12000);
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ lead, site: 'blaze-show', campaign: 'bollywood-test' }),
        signal: controller.signal
      });
      return { status: response.ok ? 'sent' : 'failed' };
    } catch (_) {
      return { status: 'failed' };
    } finally {
      clearTimeout(timer);
    }
  }

  async function submitLead(event) {
    event.preventDefault();
    if (state.submitting) return;
    const form = event.target.closest('form');
    if (!form) return;

    const name = String(form.elements.name?.value || '').trim();
    const phone = String(form.elements.phone?.value || '').trim();
    const whatsapp = String(form.elements.whatsapp?.value || '').trim();
    const consent = Boolean(form.elements.consent?.checked);
    const errorEl = $('#quiz-error', form);
    const phoneDigits = digits(phone);
    const waDigits = digits(whatsapp);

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
    if (whatsapp && (waDigits.length < 10 || waDigits.length > 15)) {
      if (errorEl) errorEl.textContent = 'Проверьте номер WhatsApp: 10–15 цифр.';
      form.elements.whatsapp?.focus();
      return;
    }
    if (!consent) {
      if (errorEl) errorEl.textContent = 'Нужно согласие на обработку персональных данных.';
      form.elements.consent?.focus();
      return;
    }
    if (errorEl) errorEl.textContent = '';

    state.contact = { name, phone, whatsapp };
    state.lead = buildLead(name, phone, whatsapp);
    state.submitting = true;
    const submit = form.querySelector('[data-submit]');
    if (submit) { submit.disabled = true; submit.textContent = 'Формируем…'; }

    const result = await sendToEndpoint(state.lead);
    state.delivery = {
      status: result.status,
      message: result.status === 'sent'
        ? (cfg.quiz?.result?.endpointOk || 'Заявка также принята сервером Blaze Show.')
        : result.status === 'failed'
          ? (cfg.quiz?.result?.endpointFail || 'Сервер не принял заявку. Отправьте её через WhatsApp, чтобы не потерять дату.')
          : (cfg.quiz?.result?.noEndpoint || 'Заявка сформирована на этой странице. Отправьте её через WhatsApp — кнопка ниже откроет чат с готовым текстом.')
    };

    state.submitting = false;
    state.step = totalSteps;
    safeRemove(storageKey);
    renderResult();

    window.BlazeUI?.track('lead_submit', {
      method: 'whatsapp_prefill',
      delivery: result.status,
      event_type: state.lead.eventType,
      guests: state.lead.guestCount,
      interactives: state.lead.interactives.join('|')
    });
    window.BlazeUI?.track('quiz_complete', {
      event_type: state.lead.eventType,
      interactives: state.lead.interactives.join('|')
    });
  }

  function renderResult() {
    const card = quizCard();
    const lead = state.lead;
    if (!card || !lead) return;
    const wa = window.BlazeUI?.waLink(leadText(lead));
    const result = cfg.quiz?.result || {};
    const status = state.delivery.status;
    const warn = status === 'failed';
    card.innerHTML = `
      <div class="quiz-step-panel quiz-result">
        ${headerMarkup()}
        <div class="result-mark" aria-hidden="true">✦</div>
        <h3>${esc(result.title || 'Проверьте заявку и отправьте её в WhatsApp')}</h3>
        <p class="contact-sub">${esc(result.subtitle || 'Мы не отправляем заявку автоматически. Проверьте данные, нажмите «Открыть WhatsApp» и отправьте готовое сообщение в чате.')}</p>
        <dl class="result-summary">
          <div><dt>Имя</dt><dd>${esc(lead.name)}</dd></div>
          <div><dt>Телефон</dt><dd>${esc(lead.phone)}</dd></div>
          <div><dt>WhatsApp</dt><dd>${esc(lead.whatsapp)}</dd></div>
          <div><dt>Мероприятие</dt><dd>${esc(lead.eventType || '—')}</dd></div>
          <div><dt>Дата</dt><dd>${esc(lead.eventDate === 'unknown' ? 'Пока неизвестна' : formatDate(lead.eventDate))}</dd></div>
          <div><dt>Гостей</dt><dd>${esc(lead.guestCount || '—')}</dd></div>
          <div><dt>Интерактивы</dt><dd>${esc(lead.interactiveLabels.join(', ') || '—')}</dd></div>
          <div><dt>Площадка</dt><dd>${esc(lead.venue.unknown ? 'Пока выбирается' : [lead.venue.city, lead.venue.hall].filter(Boolean).join(', ') || '—')}</dd></div>
        </dl>
        <div class="result-actions">
          ${wa ? `<a class="button button-whatsapp" href="${esc(wa)}" target="_blank" rel="noopener" data-wa>${esc(result.whatsapp || 'Открыть WhatsApp с заявкой')}</a>` : ''}
          <button class="button button-outline" type="button" data-copy>${esc(result.copy || 'Скопировать заявку')}</button>
          <button class="button button-outline" type="button" data-download>${esc(result.download || 'Скачать .txt')}</button>
        </div>
        <p class="result-note ${warn ? 'is-warn' : ''}">${esc(state.delivery.message)}</p>
        <p class="result-note">${esc(cfg.lead?.whatsappNote || 'Проверьте текст и нажмите «Отправить» в WhatsApp. Автоматической отправки без вашего действия нет.')}</p>
        <p><button class="quiz-reset-link" type="button" data-reset>${esc(result.reset || 'Заполнить заново')}</button></p>
      </div>`;
  }

  function validateStep() {
    const step = steps[state.step] || {};
    const a = state.answers;
    if (step.id === 'eventType' && !a.eventType) return 'Выберите формат мероприятия.';
    if (step.id === 'eventDate' && !a.dateUnknown && !a.eventDate) return 'Выберите дату или отметьте «Дата пока неизвестна».';
    if (step.id === 'guestCount' && !a.guestCount) return 'Выберите примерное количество гостей.';
    if (step.id === 'interactives' && !(a.interactives || []).length) return 'Выберите хотя бы один интерактив.';
    if (step.id === 'venue' && !a.venueUnknown && !a.city) return 'Выберите город или отметьте «Площадка пока выбирается».';
    return '';
  }

  function goNext() {
    const problem = validateStep();
    if (problem) { setError(problem); return; }
    setError('');
    if (state.step >= totalSteps - 1) {
      state.step = totalSteps;
      save();
      render();
      return;
    }
    state.step = clamp(state.step + 1, 0, totalSteps);
    save();
    render();
    window.BlazeUI?.track('quiz_step', { step: state.step + 1, step_id: steps[state.step]?.id });
  }

  function goBack() {
    if (state.step === 0) return;
    state.step = state.step > totalSteps ? totalSteps - 1 : state.step - 1;
    save();
    render();
    window.BlazeUI?.track('quiz_step', { step: state.step + 1, direction: 'back' });
  }

  function render(focus = true) {
    if (state.lead) { renderResult(); return; }
    if (state.step >= totalSteps) renderContacts();
    else renderQuestion();
    if (focus) focusCard();
  }

  function handleChange(event) {
    const target = event.target;
    const name = target.name;
    const a = state.answers;
    if (!name) return;

    if (name === 'eventType' || name === 'guestCount') {
      a[name] = target.value;
    } else if (name === 'eventDate') {
      a.eventDate = target.value;
      if (target.value) a.dateUnknown = false;
    } else if (name === 'dateUnknown') {
      a.dateUnknown = target.checked;
      if (target.checked) a.eventDate = '';
      const date = $('#quiz-date');
      if (date) { date.disabled = target.checked; if (target.checked) date.value = ''; }
      save();
      render(false);
      return;
    } else if (name === 'interactives') {
      const value = target.value;
      const exclusive = stepById('interactives').options?.find(option => option.id === value)?.exclusive;
      let list = Array.isArray(a.interactives) ? a.interactives.slice() : [];
      if (exclusive) {
        list = target.checked ? [value] : [];
      } else {
        list = list.filter(id => id !== 'help');
        if (target.checked) {
          if (!list.includes(value)) list.push(value);
        } else {
          list = list.filter(id => id !== value);
        }
      }
      a.interactives = list;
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
      save();
      render(false);
      return;
    }

    save();
    setError('');
    if (name === 'interactives') render(false);
  }

  function handleInput(event) {
    const name = event.target.name;
    if (['hall', 'address'].includes(name)) {
      state.answers[name] = event.target.value;
      save();
    }
    if (['name', 'phone', 'whatsapp'].includes(name)) {
      state.contact[name] = event.target.value;
      save();
    }
  }

  function copyLead() {
    if (!state.lead) return;
    const text = leadText(state.lead);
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
    if (!state.lead) return;
    const blob = new Blob([leadText(state.lead)], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `blaze-bollywood-${state.lead.id}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function reset() {
    state.step = 0;
    state.answers = { interactives: defaultInteractives() };
    state.contact = { name: '', phone: '', whatsapp: '' };
    state.lead = null;
    state.submitting = false;
    state.delivery = { status: 'none', message: '' };
    safeRemove(storageKey);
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
      window.BlazeUI?.track('lead_whatsapp_open', {
        delivery: state.delivery.status,
        event_type: state.lead.eventType,
        interactives: state.lead.interactives.join('|')
      });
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

  function preselectInterest(interest) {
    if (!interest) return;
    const map = {
      carnival: 'carnival',
      bollywood: 'bollywood',
      'flash-table-1': 'flash-table-1',
      'flash-table-2': 'flash-table-2',
      'flash-variant1': 'flash-table-1',
      'flash-variant2': 'flash-table-2'
    };
    const id = map[interest];
    if (!id) return;
    const list = Array.isArray(state.answers.interactives) ? state.answers.interactives.slice() : [];
    if (!list.includes(id)) list.push(id);
    state.answers.interactives = list.filter(value => value !== 'help');
  }

  function open(detail) {
    preselectInterest(detail.interest);
    state.source = detail.source || state.source;
    save();
    if (!state.started) {
      state.started = true;
      window.BlazeUI?.track('quiz_start', { source: state.source, entry_interest: detail.interest || null });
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
    window.BlazeQuiz = { open, reset };
    window.BlazeUI?.track('quiz_view', { step: state.step + 1 });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
