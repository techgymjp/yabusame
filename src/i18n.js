// 15 言語。文言は src/lang/<言語>.js に分けてある
import ja from './lang/ja.js';
import en from './lang/en.js';
import es from './lang/es.js';
import pt from './lang/pt.js';
import de from './lang/de.js';
import fr from './lang/fr.js';
import it from './lang/it.js';
import ko from './lang/ko.js';
import zhTW from './lang/zh-TW.js';
import id from './lang/id.js';
import ru from './lang/ru.js';
import vi from './lang/vi.js';
import tr from './lang/tr.js';
import th from './lang/th.js';
import ar from './lang/ar.js';

const DICT = { ja, en, es, pt, de, fr, it, ko, 'zh-TW': zhTW, id, ru, vi, tr, th, ar };

// 言語の選択肢（表示名はその言語で）
export const LANGS = [
  ['ja', '日本語'], ['en', 'English'], ['es', 'Español'], ['pt', 'Português'], ['de', 'Deutsch'],
  ['fr', 'Français'], ['it', 'Italiano'], ['ko', '한국어'], ['zh-TW', '繁體中文'], ['id', 'Bahasa Indonesia'],
  ['ru', 'Русский'], ['vi', 'Tiếng Việt'], ['tr', 'Türkçe'], ['th', 'ไทย'], ['ar', 'العربية'],
];

// その言語をきれいに描けるフォント（Google Fonts。アプリでオフラインのときは端末のフォント）
const FONTS = {
  ja: ['"Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif', null],
  ko: ['"Noto Serif KR", serif', 'Noto+Serif+KR:wght@500;700'],
  'zh-TW': ['"Noto Serif TC", serif', 'Noto+Serif+TC:wght@500;700'],
  th: ['"Noto Serif Thai", "Noto Serif", serif', 'Noto+Serif+Thai:wght@500;700'],
  ar: ['"Noto Naskh Arabic", "Noto Serif", serif', 'Noto+Naskh+Arabic:wght@500;700'],
};
const LATIN = ['"Noto Serif", "Shippori Mincho", serif', 'Noto+Serif:wght@500;700'];

// 端末やURLの言語コードを、対応している言語に合わせる
export function matchLang(code) {
  if (!code) return null;
  const c = String(code).toLowerCase();
  if (c.startsWith('zh')) return 'zh-TW';          // 中国語は繁体字のみ
  if (c.startsWith('in') || c.startsWith('id')) return 'id';
  const p = c.slice(0, 2);
  return DICT[p] ? p : null;
}

let lang = (() => {
  try { const q = matchLang(new URLSearchParams(location.search).get('lang')); if (q) return q; } catch { /* 無視 */ }
  try { const v = JSON.parse(localStorage.getItem('yabusame.lang')); if (DICT[v]) return v; } catch { /* 無視 */ }
  for (const l of navigator.languages || [navigator.language]) { const m = matchLang(l); if (m) return m; }
  return 'en';
})();

export const getLang = () => lang;
export function setLang(l) {
  if (!DICT[l]) return;
  lang = l;
  try { localStorage.setItem('yabusame.lang', JSON.stringify(l)); } catch { /* 無視 */ }
  applyI18n();
}
export function t(key, params = {}) {
  let v = DICT[lang][key] ?? DICT.en[key] ?? key;
  if (typeof v === 'string') {
    const names = DICT[lang].targetNames || DICT.en.targetNames;
    v = v.replace(/\{(\w+)\}/g, (_, k) => (k === 'name' && typeof params.n === 'number' ? names[params.n] : params[k] ?? ''));
  }
  return v;
}
const loadedFonts = new Set();
export function applyI18n() {
  const root = document.documentElement;
  root.lang = lang;
  root.dir = lang === 'ar' ? 'rtl' : 'ltr';
  const [stack, gf] = FONTS[lang] || LATIN;
  root.style.setProperty('--ui-font', stack);
  if (gf && !loadedFonts.has(gf)) {
    loadedFonts.add(gf);
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = `https://fonts.googleapis.com/css2?family=${gf}&display=swap`;
    document.head.appendChild(l);
  }
  document.title = t('pageTitle');
  document.querySelectorAll('[data-i18n]').forEach(el => { el.innerHTML = t(el.dataset.i18n); });
  const sel = document.getElementById('lang');
  if (sel) sel.value = lang;
  const pv = document.getElementById('privacy');
  if (pv) pv.href = t('privacyUrl');
}
