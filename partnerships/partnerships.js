'use strict';

const supportedLanguages = ['en', 'id', 'ar', 'th', 'vi', 'hi', 'fil', 'es', 'pt', 'tr'];

function normalizeLanguage(value) {
  const base = (value || '').trim().toLowerCase().split(/[-_]/)[0];
  const lang = base === 'tl' ? 'fil' : base;
  return supportedLanguages.includes(lang) ? lang : null;
}

function chooseLanguage(explicit, preferences) {
  return normalizeLanguage(explicit) || preferences.map(normalizeLanguage).find(Boolean) || 'en';
}

function contactSubject(role, language, source) {
  const label = role === 'host' ? 'Host application' : 'Agency partnership';
  const channel = source === 'app' ? 'App' : 'Website';
  return `ChatStar: ${label} [${channel}, ${language}]`;
}

function initPartnerships() {
  const url = new URL(window.location.href);
  const source = url.searchParams.get('source');
  const fields = Array.from(document.querySelectorAll('[data-copy]'));
  const english = Object.fromEntries(fields.map(field => [field.dataset.copy, field.textContent]));
  const contacts = document.querySelectorAll('[data-contact]');
  const select = document.querySelector('#language');

  function render(language) {
    const copy = partnershipCopy[language] || english;
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    select.value = language;
    fields.forEach(field => {
      const key = field.dataset.copy;
      field.textContent = copy[key] || english[key];
    });
    document.title = `${copy.heading} | ChatStar`;
    contacts.forEach(link => {
      const address = link.getAttribute('href').split('?')[0];
      const subject = contactSubject(link.dataset.contact, language, source);
      link.href = `${address}?subject=${encodeURIComponent(subject)}`;
    });
  }

  render(chooseLanguage(url.searchParams.get('lang'), navigator.languages || [navigator.language]));
  select.addEventListener('change', () => {
    render(select.value);
    url.searchParams.set('lang', select.value);
    history.replaceState(null, '', url);
  });
}

if (typeof document !== 'undefined') initPartnerships();
if (typeof module !== 'undefined') module.exports = { supportedLanguages, chooseLanguage, contactSubject };
