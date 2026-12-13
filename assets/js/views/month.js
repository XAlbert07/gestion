(function () {
  const { money, esc, sum, isToday } = window.SYA.utils;
  const { metric, empty } = window.SYA.ui;
  const icon = window.SYA.icon;

  function render() {
    const { state, metrics } = window.SYA.store;
    const m = metrics();
    const result = m.monthMargin - m.monthBusinessExpenses;
    const afterWithdrawals = result - m.monthWithdrawals;
    const days = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(); date.setDate(date.getDate() - (6 - index)); date.setHours(0, 0, 0, 0);
      const sales = state.sales.filter((sale) => {
        const d = new Date(sale.createdAt); d.setHours(0, 0, 0, 0);
        return d.getTime() === date.getTime();
      });
      return { date, total: sum(sales, (sale) => sale.total), today: isToday(date.toISOString()) };
    });
    const maxDay = Math.max(...days.map((day) => day.total), 1);
    const productTotals = new Map();
    m.monthSales.forEach((sale) => sale.lines.forEach((line) => {
      const current = productTotals.get(line.name) || { name: line.name, qty: 0, total: 0, gain: 0 };
      current.qty += line.qty; current.total += line.qty * line.price; current.gain += line.qty * (line.price - line.cost);
      productTotals.set(line.name, current);
    }));
    const topProducts = [...productTotals.values()].sort((a, b) => b.gain - a.gain).slice(0, 5);
    const maxGain = Math.max(...topProducts.map((product) => product.gain), 1);
    const paymentGroups = ['Espèces', 'Orange Money', 'Moov Money'].map((method) => ({
      method,
      total: sum(m.monthSales.filter((sale) => sale.method.includes(method)), (sale) => sale.paid)
    }));
    const maxPayment = Math.max(...paymentGroups.map((group) => group.total), 1);
    const monthName = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' }).format(new Date());

    return `
      <section class="month-hero">
        <article class="result-card">
          <span>Résultat de ${esc(monthName)}</span>
          <strong>${money(result)}</strong>
          <p>C’est ce qui reste après avoir retiré le prix d’achat des produits vendus et les dépenses du commerce. Tes retraits personnels ne sont pas encore retirés ici.</p>
          <div style="display:flex;gap:9px;flex-wrap:wrap;margin-top:20px">
            <span class="pill" style="background:rgba(255,255,255,.14);color:#fff">Ventes : ${money(m.monthTotal)}</span>
            <span class="pill" style="background:rgba(255,255,255,.14);color:#fff">Reçu : ${money(m.monthReceived)}</span>
            <span class="pill" style="background:rgba(255,255,255,.14);color:#fff">Dettes : ${money(m.debtTotal)}</span>
          </div>
        </article>
        <article class="card explain-card">
          <h2 style="margin:0 0 8px;font-size:23px">Le calcul, simplement</h2>
          <div class="explain-line"><span>Tu as vendu pour</span><strong>${money(m.monthTotal)}</strong></div>
          <div class="explain-line"><span>Prix d’achat de ces produits</span><strong>− ${money(m.monthCost)}</strong></div>
          <div class="explain-line"><span>Ce que les ventes rapportent</span><strong>${money(m.monthMargin)}</strong></div>
          <div class="explain-line"><span>Dépenses du commerce</span><strong>− ${money(m.monthBusinessExpenses)}</strong></div>
          <div class="explain-line"><span>Résultat du commerce</span><strong style="color:var(--green)">${money(result)}</strong></div>
          <div class="explain-line"><span>Argent pris pour la maison</span><strong>− ${money(m.monthWithdrawals)}</strong></div>
          <div class="explain-line"><span>Après tes retraits</span><strong>${money(afterWithdrawals)}</strong></div>
        </article>
      </section>

      <section class="metric-grid">
        ${metric('Ventes du mois', money(m.monthTotal), `${m.monthSales.length} ventes enregistrées`, 'receipt')}
        ${metric('Ce que les ventes rapportent', money(m.monthMargin), 'Avant les dépenses du commerce', 'chart')}
        ${metric('Dépenses du commerce', money(m.monthBusinessExpenses), 'Loyer, transport, électricité…', 'expense', 'metric--orange')}
        ${metric('Valeur du stock', money(m.stockValue), 'Marchandise encore dans la boutique', 'package')}
      </section>

      <section class="two-col">
        <article class="card">
          <div class="section-head" style="margin:0;padding:20px 20px 0"><div><h3>Les 7 derniers jours</h3><p>Les ventes de chaque journée.</p></div></div>
          <div class="chart">
            ${days.map((day) => `<div class="bar-wrap" title="${money(day.total)}"><small style="font-weight:950;color:var(--ink)">${day.total ? Math.round(day.total / 1000) + 'k' : '0'}</small><div class="bar ${day.today ? 'today' : ''}" style="height:${Math.max(4, Math.round(day.total / maxDay * 72))}%"></div><small>${new Intl.DateTimeFormat('fr-FR', { weekday: 'short' }).format(day.date).replace('.', '')}</small></div>`).join('')}
          </div>
        </article>

        <article class="card" style="padding:20px">
          <h3 style="margin:0;font-size:21px">Comment les clients paient</h3>
          <p style="color:var(--muted);line-height:1.5">Argent effectivement reçu ce mois-ci.</p>
          ${paymentGroups.map((group) => `
            <div style="margin:17px 0">
              <div style="display:flex;justify-content:space-between;gap:12px;margin-bottom:8px"><strong class="payment-label"><span class="payment-icon ${group.method === 'Orange Money' ? 'orange' : group.method === 'Moov Money' ? 'blue' : ''}">${icon(group.method === 'Espèces' ? 'banknote' : 'smartphone')}</span>${group.method}</strong><strong>${money(group.total)}</strong></div>
              <div class="progress"><i style="width:${Math.round(group.total / maxPayment * 100)}%"></i></div>
            </div>`).join('')}
          <div class="alert" style="margin-top:20px"><span class="alert-icon">${icon('handshake')}</span><div><strong>${money(m.debtTotal)} encore dehors</strong><p>C’est de l’argent vendu mais pas encore reçu.</p></div></div>
        </article>
      </section>

      <div class="section-head"><div><h2>Les produits qui te rapportent le plus</h2><p>Pas seulement ceux qui se vendent beaucoup : ceux qui laissent le plus d’argent.</p></div></div>
      <section class="card">
        ${topProducts.length ? `<div class="list">${topProducts.map((product, index) => `
          <div class="row">
            <span class="person-avatar">${index + 1}</span>
            <div class="row-main">
              <strong>${esc(product.name)}</strong>
              <small>${product.qty} vendu(s) · ${money(product.total)} de ventes</small>
              <div class="progress" style="margin-top:9px;max-width:520px"><i style="width:${Math.round(product.gain / maxGain * 100)}%"></i></div>
            </div>
            <div class="row-amount" style="color:var(--green)">+ ${money(product.gain)}<small>avant dépenses</small></div>
          </div>`).join('')}</div>` : empty('chart', 'Pas encore assez de ventes', 'Les produits les plus rentables apparaîtront ici.')}
      </section>`;
  }

  window.SYA.views = window.SYA.views || {};
  window.SYA.views.month = { title: 'Mon mois', render };
})();
