(function () {
  const { money, esc, dateLabel, initials, phoneForWhatsApp, isThisMonth } = window.SYA.utils;
  const { metric, saleRow, empty } = window.SYA.ui;
  const icon = window.SYA.icon;

  function tabs(active) {
    const items = [
      ['depenses', 'expense', 'Dépenses'], ['dettes', 'handshake', 'Dettes clients'], ['historique', 'receipt', 'Historique']
    ];
    return `<div class="tabs">${items.map(([id, iconName, label]) => `<button class="tab ${active === id ? 'active' : ''}" data-action="money-tab" data-tab="${id}" type="button">${icon(iconName)} ${label}</button>`).join('')}</div>`;
  }
  function expenseRow(expense) {
    const repayment = expense.kind === 'remboursement';
    const personal = expense.kind === 'personnel';
    return `<div class="row">
      <span class="person-avatar">${icon(repayment ? 'undo' : personal ? 'house' : 'expense')}</span>
      <div class="row-main">
        <strong>${esc(expense.label)} <span class="pill ${personal ? 'orange' : repayment ? '' : 'gray'}">${repayment ? 'Argent reçu' : personal ? 'Pour la maison' : 'Pour le commerce'}</span></strong>
        <small>${dateLabel(expense.createdAt)} · ${esc(expense.category)} · ${esc(expense.method)}</small>
      </div>
      <div class="row-amount" style="color:${repayment ? 'var(--green)' : 'var(--ink)'}">${repayment ? '+' : '−'} ${money(Math.abs(expense.amount))}</div>
    </div>`;
  }
  function debtCard(debt) {
    const overdue = new Date(debt.dueAt) < new Date();
    const percent = debt.total ? Math.round((debt.paid / debt.total) * 100) : 0;
    const message = encodeURIComponent(`Bonjour ${debt.customerName}, c’est ${window.SYA.store.state.shop.name}. Il reste ${money(debt.balance)} à payer pour ${debt.note}. Merci de nous dire quand tu pourras passer.`);
    const phone = phoneForWhatsApp(debt.customerPhone);
    return `<article class="card debt-card">
      <span class="person-avatar">${esc(initials(debt.customerName))}</span>
      <div class="row-main">
        <div style="display:flex;justify-content:space-between;gap:12px;align-items:flex-start">
          <div><strong style="font-size:18px">${esc(debt.customerName)}</strong><small>${esc(debt.customerPhone)} · ${esc(debt.note)}</small></div>
          <div class="row-amount">${money(debt.balance)}<small>reste à payer</small></div>
        </div>
        <div class="progress" style="margin:14px 0 8px"><i style="width:${percent}%"></i></div>
        <small>${money(debt.paid)} déjà payé sur ${money(debt.total)} · <span style="color:${overdue ? 'var(--red)' : 'var(--muted)'};font-weight:900">${overdue ? 'Date dépassée' : 'À payer avant le'} ${new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long' }).format(new Date(debt.dueAt))}</span></small>
        <div class="debt-actions">
          <button class="btn btn-primary small-btn" data-action="open-repay" data-id="${debt.id}" type="button">Recevoir un paiement</button>
          <a class="btn btn-soft small-btn" href="https://wa.me/${phone}?text=${message}" target="_blank" rel="noopener">${icon('message')} WhatsApp</a>
          <a class="btn btn-outline small-btn" href="tel:${esc(debt.customerPhone.replace(/\s/g, ''))}">${icon('phone')} Appeler</a>
        </div>
      </div>
    </article>`;
  }

  function render() {
    const { state, session, metrics } = window.SYA.store;
    const m = metrics();
    let content = '';
    if (session.moneyTab === 'depenses') {
      content = `
        <div class="section-head"><div><h2>Où est parti l’argent ?</h2><p>Sépare bien l’argent du commerce et celui de la maison.</p></div>
        <button class="btn btn-primary" data-action="open-expense" type="button">+ Noter une dépense</button></div>
        <article class="card"><div class="list">${state.expenses.map(expenseRow).join('') || empty('expense', 'Aucune dépense notée', 'Quand tu paies le transport, le loyer ou l’électricité, note-le ici.')}</div></article>`;
    } else if (session.moneyTab === 'dettes') {
      content = `
        <div class="section-head"><div><h2>Qui doit encore payer ?</h2><p>Relance doucement, puis enregistre chaque paiement reçu.</p></div></div>
        ${m.openDebts.length ? [...m.openDebts].sort((a, b) => new Date(a.dueAt) - new Date(b.dueAt)).map(debtCard).join('') : `<article class="card">${empty('check', 'Personne ne doit d’argent', 'Toutes les dettes clients sont payées.')}</article>`}`;
    } else {
      const repayments = state.expenses.filter((expense) => expense.kind === 'remboursement');
      content = `
        <div class="section-head"><div><h2>Historique des ventes</h2><p>Retrouve chaque vente, son paiement et le reste éventuel.</p></div></div>
        <article class="card"><div class="list">${state.sales.map(saleRow).join('') || empty('receipt', 'Aucune vente', 'Les ventes apparaîtront ici.')}</div></article>
        ${repayments.length ? `<div class="section-head"><div><h3>Remboursements reçus</h3></div></div><article class="card"><div class="list">${repayments.map(expenseRow).join('')}</div></article>` : ''}`;
    }

    return `
      <section class="metric-grid" style="margin-top:0">
        ${metric('Reçu aujourd’hui', money(m.todayReceived), 'Toutes les ventes payées du jour', 'banknote')}
        ${metric('Dépenses du commerce', money(m.monthBusinessExpenses), 'Ce mois-ci, hors retraits personnels', 'expense', 'metric--orange')}
        ${metric('Pris pour la maison', money(m.monthWithdrawals), 'Ce mois-ci, à garder séparé du commerce', 'house')}
        ${metric('Dettes à récupérer', money(m.debtTotal), `${m.openDebts.length} client${m.openDebts.length > 1 ? 's' : ''} concerné${m.openDebts.length > 1 ? 's' : ''}`, 'handshake', 'metric--orange')}
      </section>
      ${tabs(session.moneyTab)}
      ${content}`;
  }

  window.SYA.views = window.SYA.views || {};
  window.SYA.views.money = { title: 'Mon argent', render };
})();
