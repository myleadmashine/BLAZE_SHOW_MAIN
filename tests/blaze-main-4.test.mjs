import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const page = readFileSync(resolve(root, 'site-src/campaigns/blaze-show-main-4/index.html'), 'utf8');
const config = readFileSync(resolve(root, 'site-src/campaigns/blaze-show-main-4/config.js'), 'utf8');
const app = readFileSync(resolve(root, 'site-src/campaigns/blaze-show-main-4/app.js'), 'utf8');
const quiz = readFileSync(resolve(root, 'site-src/campaigns/blaze-show-main-4/quiz.js'), 'utf8');

test('v4 is a separate campaign and route', () => {
  assert.match(page, /campaigns\/blaze-show-main-4\//);
  assert.match(config, /BLAZE_MAIN4_CONFIG/);
  assert.match(config, /blaze_main4_quiz_v1/);
  assert.doesNotMatch(page + config + quiz, /Құдалық/i);
});

test('hero, hall film, batyrs and restaurant film have the requested order', () => {
  const ids = ['hero', 'show', 'batyrs', 'offer', 'restaurant-film'];
  const offsets = ids.map(id => page.indexOf('id="' + id + '"'));
  assert.ok(offsets.every(n => n >= 0));
  assert.deepEqual(offsets, [...offsets].sort((a, b) => a - b));
  assert.match(page, /id="hero-video"/);
  assert.match(page, /id="main-video"/);
  assert.match(page, /id="batyr-video"/);
  assert.match(page, /id="restaurant-video"/);
});

test('video switching and India lightbox support are wired in the v4 script', () => {
  assert.match(app, /campaign\.videos\?\.heroCarousel/);
  assert.match(app, /campaign\.videos\?\.hall/);
  assert.match(app, /campaign\.videos\?\.restaurant/);
  assert.match(app, /data-india-index/);
  assert.match(app, /lightboxItems/);
});

test('prices are preserved and there is no discount copy or discount mechanism', () => {
  assert.match(config, /silverDanceBundle:\s*375000/);
  assert.match(config, /goldPrice:\s*899000/);
  assert.match(config, /platinumFrom:\s*2500000/);
  assert.doesNotMatch(page + config + quiz, /скидк|discount/i);
});
