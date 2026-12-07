// Shared by every screen: API calls, language, polling, formatting, QR codes.
import { STRINGS } from './i18n.js';

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export async function api(path, options = {}) {
  const res = await fetch(`/api${path}`, {
    headers: { 'content-type': 'application/json' },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  if (!res.ok) {
    const err = new Error((await res.json().catch(() => ({}))).error || res.statusText);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

export const app = {
  lang: localStorage.getItem('qablak-lang') || 'ar',
  config: null,
  state: null,
  epoch: null,
};

const langListeners = [];

// ---------- Language ----------
export function t(key, vars) {
  let s = (STRINGS[app.lang] && STRINGS[app.lang][key]) ?? STRINGS.en[key] ?? key;
  if (vars && typeof s === 'string') s = s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));
  return s;
}

// Text from the server is either a string (one language) or { ar, en }.
export function pick(value) {
  if (value == null) return '';
  if (typeof value === 'string') return value;
  return value[app.lang] ?? value.en ?? '';
}

export function applyStatic(root = document) {
  document.documentElement.lang = app.lang;
  document.documentElement.dir = app.lang === 'ar' ? 'rtl' : 'ltr';
  $$('[data-i18n]', root).forEach((el) => { el.textContent = t(el.dataset.i18n); });
  $$('[data-i18n-ph]', root).forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
  $$('[data-i18n-aria]', root).forEach((el) => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
  $$('.lang-switch button').forEach((b) => {
    b.classList.toggle('on', b.dataset.lang === app.lang);
    b.setAttribute('aria-pressed', String(b.dataset.lang === app.lang));
  });
}

export function onLang(fn) {
  langListeners.push(fn);
}

export function setLang(lang, { sync = true } = {}) {
  if (lang !== 'ar' && lang !== 'en') return;
  const changed = lang !== app.lang;
  app.lang = lang;
  localStorage.setItem('qablak-lang', lang);
  applyStatic();
  if (changed) langListeners.forEach((fn) => fn());
  if (sync) api('/lang', { method: 'POST', body: { lang } }).catch(() => {});
}

function mountLangSwitch() {
  $$('.lang-switch button').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.lang)));
}

// ---------- Page bootstrap ----------
// Loads config and state, applies the shared language, and keeps state fresh by polling.
// onState(state, changed) runs on every change; onReset() runs when any screen resets the demo.
export async function initPage({ onState, onReset, interval = 800 } = {}) {
  applyStatic();
  mountLangSwitch();
  [app.config, app.state] = await Promise.all([api('/config'), api('/state')]);
  app.epoch = app.state.epoch;
  if (app.state.lang && app.state.lang !== app.lang) setLang(app.state.lang, { sync: false });
  else applyStatic();
  renderModeBadge();
  onLang(renderModeBadge);
  if (onState) onState(app.state, true);

  let last = JSON.stringify(app.state);
  poll(async () => {
    const s = await api('/state');
    const json = JSON.stringify(s);
    if (json === last) return;
    last = json;
    const wasReset = s.epoch !== app.epoch;
    app.state = s;
    app.epoch = s.epoch;
    if (s.lang && s.lang !== app.lang) setLang(s.lang, { sync: false });
    if (wasReset && onReset) onReset();
    if (onState) onState(s, true);
  }, interval);
}

export function renderModeBadge() {
  const badge = $('#mode-badge');
  if (!badge || !app.config) return;
  const live = app.config.mode === 'live';
  badge.textContent = live ? t('modeLive') : t('modeDemo');
  badge.classList.toggle('live', live);
  badge.title = live && app.config.model ? app.config.model : '';
}

export async function resetDemo(unitId) {
  app.state = await api('/reset', { method: 'POST', body: unitId ? { unitId } : {} });
  return app.state;
}

// Runs fn now and every `ms`, never overlapping. Returns a stop function.
export function poll(fn, ms = 800) {
  let stopped = false;
  let timer = null;
  const tick = async () => {
    if (stopped) return;
    try {
      await fn();
    } catch (err) {
      // The server may be restarting; keep trying quietly.
    }
    if (!stopped) timer = setTimeout(tick, ms);
  };
  timer = setTimeout(tick, ms);
  return () => {
    stopped = true;
    clearTimeout(timer);
  };
}

// ---------- Formatting (Western digits in both languages) ----------
const locale = () => (app.lang === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB');

export function formatDate(iso, opts = { weekday: 'long', day: 'numeric', month: 'long' }) {
  if (!iso) return '';
  return new Intl.DateTimeFormat(locale(), opts).format(new Date(`${iso.slice(0, 10)}T12:00:00`));
}

export function formatTime(iso) {
  if (!iso) return '';
  return new Intl.DateTimeFormat(app.lang === 'ar' ? 'ar-SA-u-nu-latn' : 'en-GB', { hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
}

export function formatNumber(n, digits = 0) {
  return new Intl.NumberFormat(app.lang === 'ar' ? 'ar-SA-u-nu-latn' : 'en-GB', { maximumFractionDigits: digits, minimumFractionDigits: 0 }).format(n);
}

export function formatSAR(n) {
  return app.lang === 'ar' ? `${formatNumber(n)} ريال` : `SAR ${formatNumber(n)}`;
}

export function formatDuration(ms) {
  if (ms == null) return '–';
  const s = ms / 1000;
  if (s < 60) return app.lang === 'ar' ? `${formatNumber(s, s < 10 ? 1 : 0)} ثانية` : `${formatNumber(s, s < 10 ? 1 : 0)} s`;
  const m = Math.floor(s / 60);
  const rest = Math.round(s % 60);
  return app.lang === 'ar' ? `${m} د ${rest} ث` : `${m} min ${rest} s`;
}

const WINDOWS = {
  '09:00-12:00': { ar: 'من 9 الصبح إلى 12 الظهر', en: '9am to 12pm' },
  '13:00-16:00': { ar: 'من 1 الظهر إلى 4 العصر', en: '1pm to 4pm' },
  '17:00-20:00': { ar: 'من 5 العصر إلى 8 الليل', en: '5pm to 8pm' },
};

export function formatVisit(tech) {
  if (!tech) return '';
  return `${formatDate(tech.date)}${app.lang === 'ar' ? '، ' : ', '}${pick(WINDOWS[tech.window]) || tech.window}`;
}

// ---------- QR codes (vendored qrcode-generator, MIT) ----------
export function qrSvg(text, { dark = '#14202E', light = '#FFFFFF', margin = 2 } = {}) {
  if (!window.qrcode) return '';
  const q = window.qrcode(0, 'M');
  q.addData(text);
  q.make();
  const n = q.getModuleCount();
  let d = '';
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c + margin} ${r + margin}h1v1h-1z`;
  }
  const size = n + margin * 2;
  return `<svg viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges" role="img" aria-label="QR"><rect width="${size}" height="${size}" fill="${light}"/><path d="${d}" fill="${dark}"/></svg>`;
}

// The address phones should open: the laptop's Wi-Fi address when known, otherwise this page's origin.
export function phoneUrl(path) {
  const base = (app.config && app.config.lanUrl) || location.origin;
  return `${base}${path}`;
}

export function showError(err) {
  console.error(err);
  alert(`${t('errorGeneric')}\n${err.message}`);
}

export function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}
