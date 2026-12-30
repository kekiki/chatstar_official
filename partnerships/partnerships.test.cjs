const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const { supportedLanguages, chooseLanguage, contactSubject } = require('./partnerships.js');
const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8');

test('the selector offers only supported recruitment locales with complete translations', () => {
  const html = read('index.html');
  const keys = [...new Set(Array.from(html.matchAll(/data-copy="([A-Za-z]+)"/g), match => match[1]))].sort();
  const options = Array.from(html.matchAll(/<option value="([a-z]+)"/g), match => match[1]);
  assert.deepEqual(options, supportedLanguages);
  const copy = vm.runInNewContext(read('copy.js') + '\npartnershipCopy');
  assert.deepEqual(Object.keys(copy).sort(), supportedLanguages.filter(code => code !== 'en').sort());
  for (const [language, strings] of Object.entries(copy)) {
    assert.deepEqual(Object.keys(strings).sort(), keys, language);
    assert.ok(Object.values(strings).every(value => typeof value === 'string' && value.trim()));
  }
});

test('explicit App language takes precedence; unsupported locales fall back safely', () => {
  assert.equal(chooseLanguage('ar', ['en']), 'ar');
  assert.equal(chooseLanguage('unknown', ['fr-FR', 'tl-PH']), 'fil');
  assert.equal(chooseLanguage(undefined, ['pt_BR']), 'pt');
  assert.equal(chooseLanguage(undefined, ['fr-FR']), 'en');
});

test('Chinese is not offered and Chinese language requests fall back safely', () => {
  assert.ok(!supportedLanguages.includes('zh'));
  assert.equal(chooseLanguage('zh-CN', ['zh-Hans', 'zh-TW']), 'en');
  assert.equal(chooseLanguage('zh-CN', ['zh-Hans', 'id-ID']), 'id');
  assert.equal(chooseLanguage(null, ['zh-TW']), 'en');
});

test('host and agency emails have distinct subjects and only a known source label', () => {
  assert.equal(contactSubject('host', 'vi', 'app'), 'ChatStar: Host application [App, vi]');
  assert.equal(contactSubject('agency', 'en', 'website'), 'ChatStar: Agency partnership [Website, en]');
  assert.equal(contactSubject('agency', 'en', 'injected'), 'ChatStar: Agency partnership [Website, en]');
  const html = read('index.html');
  const subjects = Array.from(html.matchAll(/mailto:[^"?]+\?subject=([^" ]+)"/g), match => match[1]);
  assert.equal(new Set(subjects).size, 2);
});
