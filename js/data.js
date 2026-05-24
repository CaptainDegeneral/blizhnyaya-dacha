/**
 * Общие данные и утилиты для всего сайта «Ближняя Дача».
 * Подключается первым на всех страницах.
 */

/* ===== Категории номеров (для отображения) ===== */
const ROOM_CATEGORIES = {
  standard: 'Стандарт',
  comfort: 'Комфорт',
  suite: 'Люкс'
};

/* ===== Иконки SVG (inline, без CDN) ===== */
const ICONS = {
  user: '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>',
  tag: '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path><line x1="7" y1="7" x2="7.01" y2="7"></line></svg>',
  heart: '♥',
  close: '×'
};

/* ===== Утилита форматирования цены ===== */
const formatPrice = (value) => {
  return new Intl.NumberFormat('ru-RU').format(value);
};

/* ===== Утилита экранирования HTML (защита от XSS при рендере) ===== */
const escapeHTML = (str) => {
  if (typeof str !== 'string') return str;
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  };
  return str.replace(/[&<>"']/g, (m) => map[m]);
};

/* ===== Утилита получения сегодняшней даты в формате YYYY-MM-DD ===== */
const getTodayISO = () => {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

/* ===== Утилита для localStorage с безопасным JSON ===== */
const storage = {
  get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      /* пусто: квота переполнена или приватный режим */
    }
  },
  remove(key) {
    try {
      localStorage.removeItem(key);
    } catch (e) { /* ignore */ }
  }
};

/* ===== Плейсхолдер-картинка (если файла нет) ===== */
const PLACEHOLDER_IMG = 'data:image/svg+xml;utf8,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">
    <rect width="400" height="300" fill="#dde5b6"/>
    <text x="50%" y="50%" font-family="Georgia, serif" font-size="22" fill="#6c584c" text-anchor="middle" dominant-baseline="middle">Ближняя Дача</text>
  </svg>`
);
