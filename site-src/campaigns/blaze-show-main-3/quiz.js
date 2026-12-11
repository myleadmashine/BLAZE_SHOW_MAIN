/*
 * BLAZE SHOW — квиз кампании BLAZE_SHOW_MAIN_3 «Звёзды Болливуда в Алматы».
 *
 * 6 шагов: мероприятие, гости, дата и время, пакет и интерактивы,
 * площадка, срок решения. Затем контакты и передача заявки в WhatsApp.
 *
 * Без скидок, таймеров и искусственного дефицита. UTM-метки никогда не
 * попадают в видимый текст сообщения WhatsApp: они остаются в аналитике.
 */
(() => {
  'use strict';

  const cfg = window.BLAZE_MAIN3_CONFIG || {};
  const base = window.BLAZE_CONFIG || {};
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = value => String(value == null ? '' : value)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#039;');
  const digits = value => String(value || '').replace(/\D/g, '');
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const storageKey = cfg.campaign?.storageKey || 'blaze_main3_quiz_v2';

  const steps = Array.isArray(cfg.quiz?.steps) ? cfg.quiz.steps : [];
  const totalSteps = Math.max(1, steps.length || 6);

  const state = {
    step: 0,
    answers: { interactives: [] },
    contact: { name: '', phone: '', email: '', method: 'WhatsApp' },
    source: '',
    started: false,
    submitting: false,
    lead: null,
    delivery: { status: 'none', message: '' }
  };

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
      if (!raw || raw.version !== 2) return;
      if (raw.answers && typeof raw.answers === 'object') {
        state.answers = { ...state.answers, ...raw.answers };
        if (!Array.isArray(state.answers.interactives)) state.answers.interactives = [];
      }
      if (raw.contact && typeof raw.contact === 'object') state.contact = { ...state.contact, ...raw.contact };
      const savedStep = Number(raw.step);
      if (Number.isFinite(savedStep)) state.step = clamp(savedStep, 0, totalSteps);
    } catch (_) {}
  }

  function save() {
    safeSet(storageKey, JSON.stringify({
      version: 2,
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
    const target = card.querySelector('input:not([type=hidden]):not(:disabled), button, select, textarea');
    if (target) target.focus({ preventScroll: true });
  }

  function headerMarkup() {
    return `
      <div class="quiz-head">
        <span class="quiz-badge">Звёзды Болливуда</span>
        <span class="quiz-step-count">${esc(stepCountLabel())}</span>
      </div>
      <div class="quiz-progress-track" role="progressbar" aria-label="Прогресс квиза" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progressPercent()}"><span style="width:${progressPercent()}%"></span></div>`;
  }

  function controlsMarkup(nextLabel) {
    return `
      <div class="quiz-controls">
        <button class="button button-back" type="button" data-back ${state.step === 0 ? 'disabled' : ''}>${esc(cfg.quiz?.contacts?.back || 'Назад')}</button>
        <button class="button button-gold" type="button" data-next>${esc(nextLabel || cfg.quiz?.contacts?.next || 'Далее')}</button>
      </div>
      <p class="form-error" id="quiz-error" role="alert"></p>`;
  }

  function optionValue(option) {
    return typeof option === 'string' ? option : (option?.value || '');
  }
  function optionLabel(option) {
    return typeof option === 'string' ? option : (option?.label || option?.value || '');
  }

  function singleMarkup(id, options, selected, compact) {
    return `
      <div class="choice-grid${compact ? ' compact' : ''}">
        ${options.map(option => {
          const value = optionValue(option);
          return `
          <label class="choice">
            <input type="radio" name="${esc(id)}" value="${esc(value)}" ${selected === value ? 'checked' : ''}>
            <span>${esc(optionLabel(option))}</span>
          </label>`;
        }).join('')}
      </div>`;
  }

  function eventTypeMarkup(step) {
    const selected = state.answers.eventType;
    return `
      <div class="choice-grid choice-grid--photo">
        ${(step.options || []).map(option => {
          const value = optionValue(option);
          return `
          <label class="choice choice-photo">
            <input type="radio" name="eventType" value="${esc(value)}" ${selected === value ? 'checked' : ''}>
            ${option.image ? `<img class="choice-photo-img" src="${esc(option.image)}" alt="${esc(option.alt || value)}" loading="lazy" decoding="async" width="300" height="200">` : ''}
            <span>${esc(value)}</span>
          </label>`;
        }).join('')}
      </div>`;
  }

  function packageMarkup(step) {
    const a = state.answers;
    const packages = (cfg.pricing?.packages || []).map(item => ({
      id: item.id,
      label: item.name,
      note: item.price
    }));
    const interactiveOptions = (step.interactives || []).filter(item => !item.exclusive);
    const helpOption = (step.interactives || []).find(item => item.exclusive);
    const selectedList = Array.isArray(a.interactives) ? a.interactives : [];

    return `
      <p class="field-label">Пакет</p>
      <div class="choice-grid compact">
        ${packages.map(item => `
          <label class="choice">
            <input type="radio" name="package" value="${esc(item.id)}" ${a.package === item.id ? 'checked' : ''}>
            <span>${esc(item.label)}<small>${esc(item.note || '')}</small></span>
          </label>`).join('')}
        ${helpOption ? `
          <label class="choice">
            <input type="radio" name="package" value="help" ${a.package === 'help' ? 'checked' : ''}>
            <span>${esc(helpOption.label)}<small>${esc(helpOption.note || '')}</small></span>
          </label>` : ''}
      </div>
      <p class="field-label field-label--spaced">Интерактивы — можно выбрать несколько</p>
      <div class="choice-grid compact">
        ${interactiveOptions.map(item => `
          <label class="choice">
            <input type="checkbox" name="interactives" value="${esc(item.id)}" ${selectedList.includes(item.id) ? 'checked' : ''}>
            <span>${esc(item.label)}${item.note ? `<small>${esc(item.note)}</small>` : ''}</span>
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
      <label class="field-label" for="quiz-district">${esc(step.districtLabel || 'Район')}</label>
      <input class="field-input" id="quiz-district" name="district" type="text" value="${esc(a.district || '')}" placeholder="Район или адрес" ${a.venueUnknown ? 'disabled' : ''}>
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
      body = eventTypeMarkup(step);
    } else if (step.id === 'eventDate') {
      body = `
        <label class="field-label" for="quiz-date">Дата праздника</label>
        <input class="field-input" type="date" id="quiz-date" name="eventDate" min="${todayISO()}" value="${esc(a.eventDate || '')}" ${a.dateUnknown ? 'disabled' : ''}>
        <label class="checkbox-line">
          <input type="checkbox" name="dateUnknown" ${a.dateUnknown ? 'checked' : ''}>
          <span>${esc(step.unknownLabel || 'Дата пока неизвестна')}</span>
        </label>
        <div class="field-grid">
          <div>
            <label class="field-label" for="quiz-start">${esc(step.startTimeLabel || 'Время начала мероприятия')}</label>
            <input class="field-input" type="time" id="quiz-start" name="startTime" value="${esc(a.startTime || '')}">
          </div>
          <div>
            <label class="field-label" for="quiz-show">${esc(step.showTimeLabel || 'Желаемое время выступления')}</label>
            <input class="field-input" type="time" id="quiz-show" name="showTime" value="${esc(a.showTime || '')}">
          </div>
        </div>`;
    } else if (step.id === 'guestCount') {
      body = singleMarkup('guestCount', step.options || [], a.guestCount, false);
    } else if (step.id === 'package') {
      body = packageMarkup(step);
    } else if (step.id === 'venue') {
      body = venueMarkup(step);
    } else if (step.id === 'decision') {
      body = singleMarkup('decision', step.options || [], a.decision, false);
    } else {
      body = '<p class="quiz-hint">Этот шаг настраивается в config.js.</p>';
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

  function packageLabel() {
    const id = state.answers.package;
    if (!id || id === 'help') return 'Помогите определиться';
    const item = (cfg.pricing?.packages || []).find(entry => entry.id === id);
    return item ? item.name : id;
  }

  function interactiveLabel(id) {
    const step = stepById('package');
    const item = (step.interactives || []).find(entry => entry.id === id);
    return item ? item.label : id;
  }

  function selectedInteractiveLabels() {
    return (state.answers.interactives || []).map(interactiveLabel);
  }

  function showBatyrFields() {
    return state.answers.package === 'gold';
  }

  function renderContacts() {
    const card = quizCard();
    if (!card) return;
    const contacts = cfg.quiz?.contacts || {};
    const a = state.answers;
    card.innerHTML = `
      <div class="quiz-step-panel quiz-contact">
        ${headerMarkup()}
        <h3>${esc(contacts.title || 'Подготовим предложение для вашего праздника')}</h3>
        <p class="contact-sub">${esc(contacts.subtitle || '')}</p>
        <div class="contact-summary">
          ${a.eventType ? `<span>${esc(a.eventType)}</span>` : ''}
          <span>${esc(a.dateUnknown ? 'Дата пока неизвестна' : formatDate(a.eventDate))}</span>
          ${a.startTime ? `<span>Начало: ${esc(a.startTime)}</span>` : ''}
          ${a.showTime ? `<span>Выступление: ${esc(a.showTime)}</span>` : ''}
          ${a.guestCount ? `<span>${esc(a.guestCount)} гостей</span>` : ''}
          <span>${esc(packageLabel())}</span>
          ${selectedInteractiveLabels().map(label => `<span>${esc(label)}</span>`).join('')}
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
          <div class="field-grid">
            <div>
              <label class="field-label" for="quiz-email">${esc(contacts.emailLabel || 'Email — необязательно')}</label>
              <input class="field-input" id="quiz-email" name="email" type="email" autocomplete="email" placeholder="name@example.com" value="${esc(state.contact.email || '')}">
            </div>
            <div>
              <label class="field-label" for="quiz-method">${esc(contacts.methodLabel || 'Предпочтительный способ связи')}</label>
              <select class="field-input" id="quiz-method" name="method">
                ${(contacts.methods || ['WhatsApp']).map(method => `<option value="${esc(method)}" ${state.contact.method === method ? 'selected' : ''}>${esc(method)}</option>`).join('')}
              </select>
            </div>
          </div>
          ${showBatyrFields() ? `
          <div class="batyr-fields">
            <p class="field-label">${esc(contacts.batyrTitle || 'Для пакета Gold: ру рода')}</p>
            <p class="quiz-skip">${esc(contacts.batyrHint || '')}</p>
            <div class="field-grid">
              <div>
                <label class="field-label" for="quiz-groom-ru">${esc(contacts.groomRuLabel || 'Ру рода жениха')}</label>
                <input class="field-input" id="quiz-groom-ru" name="groomRu" type="text" value="${esc(a.groomRu || '')}" placeholder="Укажите ру">
              </div>
              <div>
                <label class="field-label" for="quiz-bride-ru">${esc(contacts.brideRuLabel || 'Ру рода невесты')}</label>
                <input class="field-input" id="quiz-bride-ru" name="brideRu" type="text" value="${esc(a.brideRu || '')}" placeholder="Укажите ру">
              </div>
            </div>
          </div>` : ''}
          <label class="checkbox-line">
            <input type="checkbox" name="consent" required>
            <span>${esc(contacts.consentLabel || 'Согласен(на) на обработку персональных данных согласно')} <a href="../../privacy.html" target="_blank" rel="noopener">${esc(contacts.consentLink || 'политике конфиденциальности')}</a>.</span>
          </label>
          <p class="consent-error" id="quiz-error" role="alert"></p>
          <div class="quiz-controls">
            <button class="button button-back" type="button" data-back>${esc(contacts.back || 'Назад')}</button>
            <button class="button button-gold" type="submit" data-submit ${state.submitting ? 'disabled' : ''}>${esc(state.submitting ? 'Формируем…' : (contacts.submit || 'Получить предложение в WhatsApp'))}</button>
          </div>
        </form>
        <p class="result-note">${esc(cfg.quiz?.consentNote || '')}</p>
      </div>`;
  }

  function venueText() {
    const a = state.answers;
    if (a.venueUnknown) return 'Площадка пока выбирается';
    return [a.city, a.hall, a.district].filter(Boolean).join(', ') || 'Не указана';
  }

  function buildLead(name, phone, email, method) {
    const a = state.answers;
    return {
      id: `blaze-main3-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      createdAt: new Date().toISOString(),
      campaign: cfg.campaign?.id || 'blaze-show-main-3',
      campaignName: cfg.campaign?.name || 'Звёзды Болливуда в Алматы',
      sourceLabel: cfg.campaign?.sourceLabel || 'BLAZE_SHOW_MAIN_3',
      source: state.source || 'blaze-show-main-3',
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      contactMethod: method || 'WhatsApp',
      eventType: a.eventType || '',
      eventDate: a.dateUnknown ? 'unknown' : (a.eventDate || ''),
      startTime: a.startTime || '',
      showTime: a.showTime || '',
      guestCount: a.guestCount || '',
      package: a.package || '',
      packageName: packageLabel(),
      interactives: Array.isArray(a.interactives) ? a.interactives.slice() : [],
      interactiveLabels: selectedInteractiveLabels(),
      venue: {
        unknown: a.venueUnknown === true,
        city: a.city || '',
        hall: a.hall || '',
        district: a.district || ''
      },
      decision: a.decision || '',
      groomRu: showBatyrFields() ? (a.groomRu || '') : '',
      brideRu: showBatyrFields() ? (a.brideRu || '') : '',
      pageUrl: location.href,
      consent: true,
      consentAt: new Date().toISOString()
    };
  }

  /* UTM сюда не попадает: только в аналитику BlazeUI.track(). */
  function leadText(lead) {
    const date = lead.eventDate === 'unknown' ? 'Пока неизвестна' : formatDate(lead.eventDate);
    const lines = [
      'ЗАЯВКА BLAZE SHOW',
      `Источник: ${lead.sourceLabel}`,
      `Кампания: ${lead.campaignName}`,
      `Имя: ${lead.name}`,
      `Телефон: ${lead.phone}`
    ];
    if (lead.email) lines.push(`Email: ${lead.email}`);
    lines.push(`Способ связи: ${lead.contactMethod}`);
    lines.push(`Мероприятие: ${lead.eventType || 'Не указано'}`);
    lines.push(`Дата: ${date}`);
    if (lead.startTime) lines.push(`Начало: ${lead.startTime}`);
    if (lead.showTime) lines.push(`Желаемое время выступления: ${lead.showTime}`);
    lines.push(`Гостей: ${lead.guestCount || 'Не указано'}`);
    lines.push(`Пакет: ${lead.packageName}`);
    lines.push(`Интерактивы: ${lead.interactiveLabels.join(', ') || 'Не выбраны'}`);
    lines.push(`Площадка: ${venueText()}`);
    if (lead.decision) lines.push(`Срок решения: ${lead.decision}`);
    if (lead.groomRu) lines.push(`Ру рода жениха: ${lead.groomRu}`);
    if (lead.brideRu) lines.push(`Ру рода невесты: ${lead.brideRu}`);
    lines.push(`Страница: ${lead.pageUrl}`);
    return lines.join('\n');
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
        body: JSON.stringify({ lead, site: 'blaze-show', campaign: 'blaze-show-main-3' }),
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
    const email = String(form.elements.email?.value || '').trim();
    const method = String(form.elements.method?.value || 'WhatsApp');
    const consent = Boolean(form.elements.consent?.checked);
    const errorEl = $('#quiz-error', form);
    const phoneDigits = digits(phone);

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
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      if (errorEl) errorEl.textContent = 'Проверьте адрес электронной почты.';
      form.elements.email?.focus();
      return;
    }
    if (!consent) {
      if (errorEl) errorEl.textContent = 'Нужно согласие на обработку персональных данных.';
      form.elements.consent?.focus();
      return;
    }
    if (errorEl) errorEl.textContent = '';

    state.answers.groomRu = String(form.elements.groomRu?.value || '').trim();
    state.answers.brideRu = String(form.elements.brideRu?.value || '').trim();
    state.contact = { name, phone, email, method };
    state.lead = buildLead(name, phone, email, method);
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
      package: state.lead.package,
      interactives: state.lead.interactives.join('|')
    });
    window.BlazeUI?.track('quiz_complete', {
      event_type: state.lead.eventType,
      package: state.lead.package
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
        <h3>${esc(result.title || 'Спасибо! Ваши ответы сохранены')}</h3>
        <p class="contact-sub">${esc(result.subtitle || '')}</p>
        <dl class="result-summary">
          <div><dt>Имя</dt><dd>${esc(lead.name)}</dd></div>
          <div><dt>Телефон</dt><dd>${esc(lead.phone)}</dd></div>
          ${lead.email ? `<div><dt>Email</dt><dd>${esc(lead.email)}</dd></div>` : ''}
          <div><dt>Мероприятие</dt><dd>${esc(lead.eventType || '—')}</dd></div>
          <div><dt>Дата</dt><dd>${esc(lead.eventDate === 'unknown' ? 'Пока неизвестна' : formatDate(lead.eventDate))}</dd></div>
          ${lead.startTime ? `<div><dt>Начало</dt><dd>${esc(lead.startTime)}</dd></div>` : ''}
          ${lead.showTime ? `<div><dt>Выступление</dt><dd>${esc(lead.showTime)}</dd></div>` : ''}
          <div><dt>Гостей</dt><dd>${esc(lead.guestCount || '—')}</dd></div>
          <div><dt>Пакет</dt><dd>${esc(lead.packageName)}</dd></div>
          <div><dt>Интерактивы</dt><dd>${esc(lead.interactiveLabels.join(', ') || '—')}</dd></div>
          <div><dt>Площадка</dt><dd>${esc(venueText())}</dd></div>
          ${lead.groomRu ? `<div><dt>Ру жениха</dt><dd>${esc(lead.groomRu)}</dd></div>` : ''}
          ${lead.brideRu ? `<div><dt>Ру невесты</dt><dd>${esc(lead.brideRu)}</dd></div>` : ''}
        </dl>
        <div class="result-actions">
          ${wa ? `<a class="button button-whatsapp" href="${esc(wa)}" target="_blank" rel="noopener" data-wa>${esc(result.whatsapp || 'Получить предложение в WhatsApp')}</a>` : ''}
        </div>
        <p class="result-note ${warn ? 'is-warn' : ''}">${esc(state.delivery.message)}</p>
        <p class="result-note">${esc(cfg.lead?.whatsappNote || '')}</p>
        <p class="result-note">${esc(result.bookedNote || '')}</p>
        <p><button class="quiz-reset-link" type="button" data-reset>${esc(result.reset || 'Пройти заново')}</button></p>
      </div>`;
  }

  function validateStep() {
    const step = steps[state.step] || {};
    const a = state.answers;
    if (step.id === 'eventType' && !a.eventType) return 'Выберите формат мероприятия.';
    if (step.id === 'guestCount' && !a.guestCount) return 'Выберите примерное количество гостей.';
    if (step.id === 'eventDate' && !a.dateUnknown && !a.eventDate) return 'Выберите дату или отметьте «Дата пока неизвестна».';
    if (step.id === 'package' && !a.package) return 'Выберите пакет или вариант «Помогите определиться».';
    if (step.id === 'venue' && !a.venueUnknown && !a.city) return 'Выберите город или отметьте «Площадка пока выбирается».';
    if (step.id === 'decision' && !a.decision) return 'Выберите срок, когда планируете определиться.';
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

    if (name === 'eventType' || name === 'guestCount' || name === 'decision' || name === 'package') {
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
    } else if (name === 'startTime' || name === 'showTime') {
      a[name] = target.value;
    } else if (name === 'interactives') {
      const value = target.value;
      let list = Array.isArray(a.interactives) ? a.interactives.slice() : [];
      if (target.checked) {
        if (!list.includes(value)) list.push(value);
      } else {
        list = list.filter(id => id !== value);
      }
      a.interactives = list;
    } else if (name === 'city') {
      a.city = target.value;
    } else if (name === 'hall') {
      a.hall = target.value;
    } else if (name === 'district') {
      a.district = target.value;
    } else if (name === 'venueUnknown') {
      a.venueUnknown = target.checked;
      ['#quiz-city', '#quiz-hall', '#quiz-district'].forEach(selector => {
        const field = $(selector);
        if (field) field.disabled = target.checked;
      });
      if (target.checked) {
        a.city = ''; a.hall = ''; a.district = '';
        const city = $('#quiz-city'); if (city) city.value = '';
        const hall = $('#quiz-hall'); if (hall) hall.value = '';
        const district = $('#quiz-district'); if (district) district.value = '';
      }
      save();
      render(false);
      return;
    }

    save();
    setError('');
    if (name === 'interactives' || name === 'package') render(false);
  }

  function handleInput(event) {
    const name = event.target.name;
    if (['hall', 'district', 'groomRu', 'brideRu'].includes(name)) {
      state.answers[name] = event.target.value;
      save();
    }
    if (['name', 'phone', 'email'].includes(name)) {
      state.contact[name] = event.target.value;
      save();
    }
  }

  function reset() {
    state.step = 0;
    state.answers = { interactives: [] };
    state.contact = { name: '', phone: '', email: '', method: 'WhatsApp' };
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
    const wa = event.target.closest('[data-wa]');
    if (wa && state.lead) {
      window.BlazeUI?.track('lead_whatsapp_open', {
        delivery: state.delivery.status,
        event_type: state.lead.eventType,
        package: state.lead.package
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

  function preselectInterest(detail) {
    const a = state.answers;
    if (detail.packageId) a.package = detail.packageId;
    const interest = detail.interest;
    if (!interest) return;
    if (['flash-table', 'flash-table-1', 'flash-table-2', 'flash-variant1', 'flash-variant2'].includes(interest)) {
      if (!a.interactives.includes('flash-table')) a.interactives.push('flash-table');
    } else if (interest === 'carnival') {
      if (!a.interactives.includes('carnival')) a.interactives.push('carnival');
    } else if (interest === 'bollywood') {
      if (!a.interactives.includes('bollywood')) a.interactives.push('bollywood');
    } else if (interest === 'batyrs') {
      a.package = 'gold';
    }
  }

  function open(detail) {
    preselectInterest(detail);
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
