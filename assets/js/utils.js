(function () {
  const fmt = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 });
  const dateFmt = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const shortDateFmt = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' });
  const timeFmt = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit' });

  function money(value) {
    return `${fmt.format(Math.round(Number(value) || 0)).replace(/\u202f/g, ' ')} F`;
  }
  function number(value) {
    return fmt.format(Number(value) || 0).replace(/\u202f/g, ' ');
  }
  function parseAmount(value) {
    if (typeof value === 'number') return value;
    const cleaned = String(value || '').replace(/\s/g, '').replace(',', '.').replace(/[^0-9.-]/g, '');
    return Number(cleaned) || 0;
  }
  function esc(value) {
    return String(value ?? '').replace(/[&<>"']/g, (char) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;'
    }[char]));
  }
  function uid(prefix) {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  }
  function startOfDay(date) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
  }
  function isToday(iso) {
    return startOfDay(iso).getTime() === startOfDay(new Date()).getTime();
  }
  function isThisMonth(iso) {
    const d = new Date(iso); const now = new Date();
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  }
  function daysAgo(days, hour = 10, minute = 0) {
    const d = new Date();
    d.setDate(d.getDate() - days);
    d.setHours(hour, minute, 0, 0);
    return d.toISOString();
  }
  function dateLabel(iso) {
    const d = new Date(iso);
    if (isToday(iso)) return `Aujourd’hui à ${timeFmt.format(d)}`;
    const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
    if (startOfDay(d).getTime() === startOfDay(yesterday).getTime()) return `Hier à ${timeFmt.format(d)}`;
    return `${shortDateFmt.format(d)} à ${timeFmt.format(d)}`;
  }
  function initials(name) {
    return String(name || 'SY').split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
  }
  function phoneForWhatsApp(phone) {
    let digits = String(phone || '').replace(/\D/g, '');
    if (digits.length === 8) digits = `226${digits}`;
    return digits;
  }
  function sum(items, selector) {
    return items.reduce((total, item) => total + (Number(selector(item)) || 0), 0);
  }

  window.SYA = window.SYA || {};
  window.SYA.utils = { money, number, parseAmount, esc, uid, isToday, isThisMonth, daysAgo, dateLabel, initials, phoneForWhatsApp, sum, dateFmt, shortDateFmt };
})();
