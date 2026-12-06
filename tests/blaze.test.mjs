import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (...parts) => fs.readFileSync(path.join(root, ...parts), 'utf8');
const exists = (...parts) => fs.existsSync(path.join(root, ...parts));

function loadConfig() {
  const sandbox = { window: {} };
  vm.runInNewContext(read('assets', 'js', 'config.js'), sandbox, { filename: 'config.js' });
  return sandbox.window.BLAZE_CONFIG;
}

function walk(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

const cfg = loadConfig();

test('canonical config has exactly three packages with required prices', () => {
  assert.equal(cfg.packages.items.length, 3);
  assert.deepEqual(Array.from(cfg.packages.items, item => item.name), ['BLAZE SILVER', 'BLAZE GOLD', 'BLAZE PLATINUM']);
  const byId = Object.fromEntries(cfg.packages.items.map(item => [item.id, item]));
  assert.equal(byId.silver.price, 299000);
  assert.equal(byId.gold.price, 899900);
  assert.equal(byId.platinum.price, 2500000);
  assert.equal(byId.silver.priceFrom, false);
  assert.equal(byId.gold.priceFrom, false);
  assert.equal(byId.platinum.priceFrom, true);
  assert.equal(byId.gold.featured, true);
  assert.equal(byId.silver.features.some(feature => feature.includes('3 танцевальных номера')), true);
  assert.equal(byId.silver.features.some(feature => feature.includes('1 интерактив на выбор')), true);
  assert.equal(byId.silver.features.some(feature => feature.includes('Карнавал')), true);
  assert.equal(byId.gold.features.includes('1 интерактив в подарок'), true);
  assert.equal(byId.gold.quizDescription.includes('1 интерактив в подарок'), true);
});

test('quiz has five steps and a 10 percent ceiling', () => {
  assert.equal(cfg.quiz.steps.length, 5);
  assert.deepEqual(Array.from(cfg.quiz.steps, step => step.id), ['eventType', 'eventDate', 'guestCount', 'package', 'venue']);
  assert.equal(cfg.quiz.discountPerStep, 2);
  assert.equal(cfg.quiz.maxDiscount, 10);
  assert.equal(cfg.quiz.steps.length * cfg.quiz.discountPerStep, cfg.quiz.maxDiscount);
});

test('discount arithmetic produces expected prices', () => {
  const price = base => Math.round(base * (1 - cfg.quiz.maxDiscount / 100));
  assert.equal(price(299000), 269100);
  assert.equal(price(899900), 809910);
  assert.equal(price(2500000), 2250000);
});

test('media configuration contains all required videos and backgrounds', () => {
  assert.equal(cfg.videos.heroBackground.id, 'xv1-sr-89ms');
  assert.equal(cfg.videos.batyrBackground.id, 'wMjaOZtEwvs');
  assert.equal(cfg.videos.heroCarousel.length, 8);
  assert.equal(cfg.videos.batyrCarousel.length, 4);
  assert.equal(cfg.videos.batyrCarousel[0].id, '3qq20rqm23');
  assert.equal(cfg.videos.batyrCarousel[0].provider, 'wistia');
  assert.equal(/рух|rukh/i.test(cfg.videos.batyrCarousel[0].title), false);
  assert.equal(cfg.videos.shortsCarousel.length, 6);
  assert.deepEqual(Array.from(cfg.videos.heroCarousel, item => item.id), [
    'fh3sidioha', 'sx1i8mpjne', 'oisn3re9ac', '7bjmxjnqsf',
    'altx9zuxu2', 'ormmw7bfpu', '90274gzmlr', 'ioph7lksed'
  ]);
  assert.deepEqual(Array.from(cfg.videos.shortsCarousel, item => item.id), [
    'pZo7mJaDQDQ', 'z63ufxM4-88', 'icBP08MTgcc', 'nt9EcNetZx0', 'B9cH29uOoBE', 'p9tWCo7qDT0'
  ]);
  assert.equal(cfg.videos.heroCarousel.every(item => item.provider === 'wistia'), true);
});

test('excluded Rukh material is absent everywhere', () => {
  const files = [
    path.join(root, 'assets', 'js', 'config.js'),
    ...walk(path.join(root, 'site-src')).filter(file => /\.(html|css|js)$/i.test(file)),
    ...walk(path.join(root, 'campaign-files')).filter(file => /\.(html|css|js)$/i.test(file))
  ];
  const forbidden = ['Рух', 'Rukh', 'RUKH', 'Barocco', 'Baroque', 'The Art of the Moment', 'Live Show №1', 'Wistia 01', '25 000', '375 000', '750 000', 'BLAZE MOMENT', 'BLAZE SIGNATURE', 'BLAZE CELEBRATION', 'Усилить программу', 'Стоимость по запросу'];
  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    for (const phrase of forbidden) {
      assert.equal(content.toLowerCase().includes(phrase.toLowerCase()), false, `${phrase} found in ${path.relative(root, file)}`);
    }
  }
});

test('gallery only uses local approved media', () => {
  assert.equal(cfg.gallery.enabled, true);
  assert.ok(cfg.gallery.items.length >= 16);
  for (const item of cfg.gallery.items) {
    assert.match(item.src, /^assets\/media\/gallery\/[a-z0-9-]+\.webp$/);
    assert.equal(/rukh|barocco|baroque/i.test(item.src), false);
    assert.equal(exists('site-src', ...item.src.split('/')), true, `missing gallery image: ${item.src}`);
  }
  assert.ok(cfg.gallery.items.some(item => item.category === 'batyrs'));
});

test('reviews use real media ids and no invented names', () => {
  assert.equal(cfg.reviews.enabled, true);
  for (const item of cfg.reviews.items) {
    assert.equal(item.type, 'video');
    assert.equal(item.provider, 'wistia');
    assert.ok(item.mediaId);
    assert.equal(item.name, '');
    assert.equal(item.event, '');
    assert.equal(exists('site-src', ...item.poster.split('/')), true);
  }
});

test('HTML wires the config, app and quiz, and has no direct YouTube CTA', () => {
  const html = read('site-src', 'index.html');
  assert.match(html, /assets\/js\/config\.js/);
  assert.match(html, /assets\/js\/app\.js/);
  assert.match(html, /assets\/js\/quiz\.js/);
  assert.match(html, /id="package-grid"/);
  assert.match(html, /id="quiz-card"/);
  assert.match(html, /id="shorts-carousel"/);
  assert.doesNotMatch(html, /https?:\/\/(www\.)?youtube\.com\/(watch|channel|@)/i);
  assert.doesNotMatch(html, /instagram\.com\/(p|reel)\//i);
});

test('every static data-cfg path exists in config', () => {
  const html = read('site-src', 'index.html');
  const paths = [...html.matchAll(/data-cfg="([^"]+)"/g)].map(match => match[1]);
  for (const value of paths) {
    const resolved = value.split('.').reduce((acc, key) => (acc == null ? undefined : acc[key]), cfg);
    assert.notEqual(resolved, undefined, `missing data-cfg path: ${value}`);
  }
});

test('deploy parts are sortable, within 10k chars and decode to XZ', () => {
  const directory = path.join(root, 'deploy-parts');
  const parts = fs.readdirSync(directory).filter(name => /^part-\d+\.txt$/.test(name)).sort();
  assert.ok(parts.length > 0, 'build the archive first');
  assert.deepEqual(parts, Array.from({ length: parts.length }, (_, index) => `part-${String(index + 1).padStart(4, '0')}.txt`));
  let payload = '';
  for (const name of parts) {
    const content = fs.readFileSync(path.join(directory, name), 'utf8');
    assert.ok(content.length <= 10000, `${name} is too long`);
    payload += content;
  }
  const decoded = Buffer.from(payload, 'base64');
  assert.deepEqual([...decoded.subarray(0, 6)], [0xfd, 0x37, 0x7a, 0x58, 0x5a, 0x00]);
});

test('confirmed WhatsApp and phone are set; Telegram and analytics stay empty until configured', () => {
  assert.equal(cfg.contacts.whatsappNumber, '77002626425');
  assert.equal(cfg.contacts.phoneDisplay, '+7 700 262 64 25');
  assert.equal(cfg.contacts.phoneLink, 'tel:+77002626425');
  assert.equal(cfg.contacts.telegramUrl, '');
  assert.equal(cfg.leadDelivery.telegram.enabled, false);
  for (const value of Object.values(cfg.analytics)) {
    assert.equal(String(value), '');
  }
});

test('legacy extras section is fully removed', () => {
  const html = read('site-src', 'index.html');
  assert.doesNotMatch(html, /id="extras"|extras-grid|extra-card/);
  assert.equal(cfg.extras, undefined);
  assert.equal(cfg.texts.extras, undefined);
});

/* ------------------------------------------------------------------ */
/* Bollywood campaign                                                   */
/* ------------------------------------------------------------------ */

function loadCampaignConfig() {
  const sandbox = { window: {} };
  vm.runInNewContext(
    read('site-src', 'campaigns', 'bollywood-test', 'assets', 'bollywood-config.js'),
    sandbox,
    { filename: 'bollywood-config.js' }
  );
  return sandbox.window.BLAZE_BOLLYWOOD_CONFIG;
}

const campaign = loadCampaignConfig();
const campaignDir = path.join(root, 'site-src', 'campaigns', 'bollywood-test');
const campaignHtml = read('site-src', 'campaigns', 'bollywood-test', 'index.html');
const campaignQuiz = read('site-src', 'campaigns', 'bollywood-test', 'assets', 'quiz.js');

function campaignAssetExists(relative) {
  return fs.existsSync(path.resolve(campaignDir, relative));
}

function walkCampaign() {
  return walk(campaignDir);
}

test('campaign SEO title, description and canonical are exact', () => {
  assert.ok(campaignHtml.includes('<title>Индийский флешмоб «Звёзды Болливуда» на свадьбу и праздник в Алматы | Blaze Show</title>'));
  assert.ok(campaignHtml.includes('content="Закажите индийский флешмоб «Звёзды Болливуда» в Алматы. Яркое интерактивное шоу, участие гостей, Флеш-стол и Карнавал для свадьбы, Құдалық, юбилея и корпоратива."'));
  assert.ok(campaignHtml.includes('<link rel="canonical" href="https://myleadmashine.github.io/BLAZE_SHOW_MAIN/campaigns/bollywood-test/">'));
  assert.equal(campaign.seo.title, 'Индийский флешмоб «Звёзды Болливуда» на свадьбу и праздник в Алматы | Blaze Show');
  assert.equal(campaign.seo.description, 'Закажите индийский флешмоб «Звёзды Болливуда» в Алматы. Яркое интерактивное шоу, участие гостей, Флеш-стол и Карнавал для свадьбы, Құдалық, юбилея и корпоратива.');
});

test('campaign has exactly five quiz steps and Bollywood is selected by default', () => {
  assert.equal(campaign.quiz.steps.length, 5);
  assert.deepEqual(
    Array.from(campaign.quiz.steps, step => step.id),
    ['eventType', 'eventDate', 'guestCount', 'interactives', 'venue']
  );
  const interactives = campaign.quiz.steps.find(step => step.id === 'interactives');
  assert.deepEqual(Array.from(interactives.default), ['bollywood']);
  assert.ok(interactives.options.some(option => option.id === 'flash-table-1'));
  assert.ok(interactives.options.some(option => option.id === 'flash-table-2'));
  assert.ok(interactives.options.some(option => option.id === 'carnival'));
  assert.equal(campaign.quiz.contacts.title, 'Отлично! Подготовим программу под ваш праздник');
  assert.equal(campaign.quiz.contacts.submit, 'Получить предложение');
});

test('campaign media order matches the approved queue', () => {
  assert.equal(campaign.videos.heroBackground.id, 'xv1-sr-89ms');
  assert.equal(campaign.videos.heroBackground.enabled, true);
  assert.equal(campaign.videos.heroBackground.autoplay, undefined);
  assert.deepEqual(Array.from(campaign.videos.main, item => item.id), ['fh3sidioha', '7bjmxjnqsf', 'gq4wfwzs3AQ']);
  assert.deepEqual(Array.from(campaign.videos.interactives, item => item.id), ['Ssp64sYjEYU', 'zLb2h7RiM5g', 'qLxbHz4wwEg']);
  assert.deepEqual(Array.from(campaign.videos.flashTable, item => item.id), ['oisn3re9ac', '90274gzmlr']);
  assert.deepEqual(Array.from(campaign.videos.carnival, item => item.id), ['altx9zuxu2']);
  assert.deepEqual(Array.from(campaign.reviews.items, item => item.id), ['sx1i8mpjne', 'ioph7lksed', 'ormmw7bfpu']);
  assert.ok(campaignHtml.includes('id="hero-bg-mount"></div>'));
  assert.doesNotMatch(campaignHtml, /<iframe|autoplay=1/);
});

test('campaign pricing is separate and unapproved prices stay hidden', () => {
  assert.equal(campaign.pricing.hideUnapprovedPrices, true);
  for (const field of ['bollywoodPrice', 'flashTableVariant1Price', 'flashTableVariant2Price', 'carnivalPrice']) {
    assert.equal(campaign.pricing[field], null, `${field} must stay null`);
  }
  assert.equal(campaign.pricing.cta, 'Получить персональный расчёт');
  assert.ok(campaign.pricing.depositText.includes('предоплата 10% закрепляет за вами конкретный временной слот'));
  assert.ok(campaign.pricing.depositNote.includes('а не скидка'));
  assert.equal(/Стоимость по запросу/i.test(JSON.stringify(campaign)), false);
});

test('campaign A/B variants share one canonical URL', () => {
  assert.ok(campaign.hero.variants.A.headline.includes('Две семьи'));
  assert.ok(campaign.hero.variants.B.headline.includes('Не оставляйте гостей зрителями'));
  assert.equal((campaignHtml.match(/rel="canonical"/g) || []).length, 1);
  assert.doesNotMatch(campaignHtml, /canonical[^>]*\?variant=/);
  assert.equal(campaign.campaign.canonical, 'https://myleadmashine.github.io/BLAZE_SHOW_MAIN/campaigns/bollywood-test/');
});

test('WhatsApp message starts with the campaign marker and has every required field', () => {
  assert.ok(campaignQuiz.includes("'ЗАЯВКА BLAZE SHOW'"));
  for (const label of ['Имя', 'Телефон', 'WhatsApp', 'Мероприятие', 'Дата', 'Гостей', 'Интерактивы', 'Площадка', 'Город', 'UTM', 'Вариант страницы', 'Страница']) {
    assert.ok(campaignQuiz.includes(label), `WhatsApp template is missing: ${label}`);
  }
  assert.doesNotMatch(campaignQuiz, /window\.open\(|location\.href\s*=\s*url/);
  assert.ok(campaign.quiz.result.subtitle.includes('не отправляем заявку автоматически'));
});

test('campaign does not hardcode the central WhatsApp number or discount logic', () => {
  const files = walkCampaign().filter(file => /\.(html|css|js|json|txt|md)$/i.test(file));
  const joined = files.map(file => fs.readFileSync(file, 'utf8')).join('\n');
  assert.equal(joined.includes('77002626425'), false);
  assert.equal(/скидка 10|скидку 10|discountPercent|discountPerStep|Получить скидку/i.test(joined), false);
  assert.equal(/api\.telegram\.org|botToken/i.test(joined), false);
});

test('campaign media files exist for every enabled card', () => {
  const media = [
    ...campaign.gallery.items.filter(item => item.enabled !== false).map(item => item.src),
    ...campaign.stages.items.map(item => item.image),
    ...campaign.videos.main.map(item => item.poster),
    ...campaign.videos.interactives.map(item => item.poster),
    ...campaign.videos.flashTable.map(item => item.poster),
    ...campaign.videos.carnival.map(item => item.poster),
    ...campaign.reviews.items.map(item => item.poster)
  ];
  for (const relative of media) {
    assert.equal(campaignAssetExists(relative), true, `missing campaign media: ${relative}`);
  }
  for (const folder of ['bollywood', 'flash-table', 'carnival']) {
    assert.equal(exists('site-src', 'assets', 'media', folder), true, `missing media folder: ${folder}`);
  }
});

test('campaign data-cfg paths exist in campaign config', () => {
  const paths = [...campaignHtml.matchAll(/data-cfg="([^"]+)"/g)].map(match => match[1]);
  for (const value of paths) {
    const resolved = value.split('.').reduce((acc, key) => (acc == null ? undefined : acc[key]), campaign);
    assert.notEqual(resolved, undefined, `missing campaign data-cfg path: ${value}`);
  }
});

test('Batyr tribe model is separate and intentionally empty until approval', () => {
  const tribes = JSON.parse(read('site-src', 'campaigns', 'bollywood-test', 'data', 'ru-tribes.json'));
  assert.ok(tribes.fields.groomTribe);
  assert.ok(tribes.fields.brideTribe);
  assert.equal(tribes.fields.groomTribe.label, 'Ру рода жениха');
  assert.equal(tribes.fields.brideTribe.label, 'Ру рода невесты');
  assert.deepEqual(tribes.options, []);
  assert.equal(tribes.status, 'awaiting-producer-approval');
});

test('marketing package and crawl files exist', () => {
  const files = [
    '01-customer-analysis.md',
    '02-positioning-and-usp.md',
    '03-competitor-analysis.md',
    '04-landing-checklist.md',
    '05-landing-copy.md',
    '06-semantics-seed.xlsx',
    '07-advertising-plan.md',
    '08-xmind-customer-map.mm',
    '09-unit-economics.md',
    '10-analytics-setup.md'
  ];
  for (const file of files) {
    assert.equal(exists('marketing', 'bollywood-v1', file), true, `missing marketing file: ${file}`);
  }
  assert.ok(fs.statSync(path.join(root, 'marketing', 'bollywood-v1', '06-semantics-seed.xlsx')).size > 5000);
  assert.ok(read('marketing', 'bollywood-v1', '08-xmind-customer-map.mm').includes('Звёзды Болливуда'));
  assert.ok(read('site-src', 'sitemap.xml').includes('/campaigns/bollywood-test/'));
  assert.doesNotMatch(read('site-src', 'sitemap.xml'), /variant=/);
  assert.ok(read('site-src', 'robots.txt').includes('Sitemap:'));
});
