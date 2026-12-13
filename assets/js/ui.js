(function () {
  const { esc, money, dateLabel } = window.SYA.utils;
  const navItems = [
    { view: 'home', label: 'Accueil', icon: 'home' },
    { view: 'sell', label: 'Vendre', icon: 'cart' },
    { view: 'stock', label: 'Stock', icon: 'package' },
    { view: 'money', label: 'Argent', icon: 'wallet' },
    { view: 'month', label: 'Mon mois', icon: 'chart' }
  ];

  function renderNav() {
    const { session } = window.SYA.store;
    const lowCount = window.SYA.store.metrics().lowStock.length;
    document.querySelector('#sideNav').innerHTML = navItems.map((item) => `
      <button class="nav-item ${session.view === item.view ? 'active' : ''}" data-action="go" data-view="${item.view}" type="button">
        <span class="nav-icon">${window.SYA.icon(item.icon)}</span><span>${item.label}</span>
        ${item.view === 'stock' && lowCount ? `<span class="nav-badge">${lowCount}</span>` : ''}
      </button>`).join('');
    document.querySelector('#bottomNav').innerHTML = navItems.map((item) => `
      <button class="bottom-item ${session.view === item.view ? 'active' : ''}" data-action="go" data-view="${item.view}" type="button">
        <span>${window.SYA.icon(item.icon)}</span>${item.label}
      </button>`).join('');
  }

  function openModal(title, subtitle, body, actions = '') {
    document.querySelector('#modalRoot').innerHTML = `
      <div class="modal-backdrop" data-action="backdrop">
        <section class="modal" role="dialog" aria-modal="true" aria-label="${esc(title)}">
          <header class="modal-head">
            <div><h2>${esc(title)}</h2>${subtitle ? `<p>${esc(subtitle)}</p>` : ''}</div>
            <button class="close-btn" data-action="close-modal" type="button" aria-label="Fermer">×</button>
          </header>
          <div class="modal-body">${body}${actions ? `<div class="modal-actions">${actions}</div>` : ''}</div>
        </section>
      </div>`;
    const first = document.querySelector('.modal input, .modal select, .modal textarea, .modal button:not(.close-btn)');
    if (first) setTimeout(() => first.focus(), 60);
  }
  function closeModal() { document.querySelector('#modalRoot').innerHTML = ''; }
  function toast(title, message = '') {
    const root = document.querySelector('#toastRoot');
    const node = document.createElement('div');
    node.className = 'toast';
    node.innerHTML = `<span class="toast-icon">${window.SYA.icon('check')}</span><div><strong>${esc(title)}</strong>${message ? `<small>${esc(message)}</small>` : ''}</div>`;
    root.appendChild(node);
    setTimeout(() => node.remove(), 4200);
  }
  function metric(label, value, detail, icon, tone = '') {
    return `<article class="card metric ${tone}">
      <div class="metric__top"><span>${esc(label)}</span><span class="metric__icon">${window.SYA.icon(icon)}</span></div>
      <div><strong>${esc(value)}</strong><br><small>${esc(detail)}</small></div>
    </article>`;
  }
  function saleRow(sale) {
    const credit = sale.balance > 0;
    return `<div class="row">
      <span class="person-avatar">${window.SYA.icon(credit ? 'receipt' : 'check')}</span>
      <div class="row-main">
        <strong>${esc(sale.customerName)} <span class="pill ${credit ? 'orange' : ''}">${credit ? `Reste ${money(sale.balance)}` : 'Payé'}</span></strong>
        <small>${esc(sale.ref)} · ${dateLabel(sale.createdAt)} · ${esc(sale.method)} · ${sale.lines.map((line) => `${line.qty} × ${esc(line.name)}`).join(', ')}</small>
      </div>
      <div class="row-amount">${money(sale.total)}<small>${money(sale.paid)} reçu</small></div>
    </div>`;
  }
  function empty(icon, title, message, action = '') {
    return `<div class="empty"><div class="empty__icon">${window.SYA.icon(icon)}</div><strong>${esc(title)}</strong><p>${esc(message)}</p>${action}</div>`;
  }
  function field(label, control, help = '') {
    return `<div class="field"><label>${esc(label)}</label>${control}${help ? `<small>${esc(help)}</small>` : ''}</div>`;
  }

  window.SYA.ui = { navItems, renderNav, openModal, closeModal, toast, metric, saleRow, empty, field };
})();
