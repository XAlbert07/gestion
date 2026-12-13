(function () {
  const { money, esc, dateLabel } = window.SYA.utils;
  const { metric, saleRow, empty } = window.SYA.ui;
  const icon = window.SYA.icon;

  function render() {
    const { state, metrics } = window.SYA.store;
    const m = metrics();
    const overdue = m.openDebts.filter((debt) => new Date(debt.dueAt) < new Date());
    const firstName = state.shop.owner || 'Bonjour';
    return `
      <section class="hero">
        <span class="eyebrow">${esc(state.shop.name)} · ${esc(state.shop.city)}</span>
        <h2>Bonjour ${esc(firstName)}, voici ton commerce aujourd’hui.</h2>
        <p>Tu as déjà reçu <strong>${money(m.todayReceived)}</strong>. ${m.todayCredit ? `Il reste ${money(m.todayCredit)} à récupérer sur les ventes du jour.` : 'Toutes les ventes du jour sont payées.'}</p>
        <div class="hero-actions">
          <button class="btn btn-orange" data-action="go" data-view="sell" type="button">${icon('cart')} Faire une vente</button>
          <button class="btn btn-light" data-action="open-expense" type="button">Noter une dépense</button>
          <button class="btn btn-light" data-action="open-product" type="button">Ajouter un produit</button>
        </div>
      </section>

      <section class="welcome-card card">
        <div class="welcome-card__character">${window.SYA.welcome.character()}</div>
        <div class="welcome-card__text">
          <span class="eyebrow" style="color:var(--green)">Présentation guidée</span>
          <h2>Bienvenue dans SYA</h2>
          <p>Ton commerce mérite des comptes clairs ! En environ une minute, vois comment SYA suit tes ventes, protège ton stock, retrouve tes dettes et révèle ce que tu gagnes vraiment.</p>
          <div class="welcome-card__actions">
            <button class="btn btn-primary" data-action="open-welcome" type="button">${icon('play')} Écouter la présentation</button>
            <button class="btn btn-outline" data-action="go" data-view="sell" type="button">Commencer à vendre</button>
          </div>
        </div>
      </section>

      <section class="metric-grid" aria-label="Chiffres du jour">
        ${metric('Ventes du jour', money(m.todayTotal), `${m.todaySales.length} vente${m.todaySales.length > 1 ? 's' : ''} depuis ce matin`, 'receipt')}
        ${metric('Argent reçu', money(m.todayReceived), 'Espèces, Orange Money et Moov Money', 'banknote')}
        ${metric('Clients qui doivent', money(m.debtTotal), `${m.openDebts.length} dette${m.openDebts.length > 1 ? 's' : ''} encore ouverte${m.openDebts.length > 1 ? 's' : ''}`, 'handshake', 'metric--orange')}
        ${metric('Produits presque finis', String(m.lowStock.length), m.lowStock.length ? m.lowStock.slice(0, 2).map((p) => p.name).join(' · ') : 'Le stock est tranquille', 'package', m.lowStock.length ? 'metric--red' : '')}
      </section>

      <div class="section-head"><div><h2>Que veux-tu faire ?</h2><p>Les gestes les plus fréquents de la journée.</p></div></div>
      <section class="quick-grid">
        <button class="quick" data-action="go" data-view="sell" type="button"><span>${icon('cart')}</span><strong>Vendre</strong><small>Choisir les produits et encaisser</small></button>
        <button class="quick" data-action="open-expense" type="button"><span>${icon('expense')}</span><strong>Dépenser</strong><small>Transport, loyer, électricité…</small></button>
        <button class="quick" data-action="go" data-view="money" data-money-tab="dettes" type="button"><span>${icon('handshake')}</span><strong>Relancer une dette</strong><small>Voir qui doit encore payer</small></button>
        <button class="quick" data-action="go" data-view="stock" data-stock-filter="low" type="button"><span>${icon('package')}</span><strong>Vérifier le stock</strong><small>Préparer les prochains achats</small></button>
        <button class="quick quick--cash" data-action="open-cash-closing" type="button"><span>${icon('wallet')}</span><strong>Fermer ma caisse</strong><small>Compter les espèces du soir et vérifier l’écart</small></button>
      </section>

      <section class="two-col" style="margin-top:22px">
        <article class="card">
          <div class="section-head" style="margin:0;padding:20px 20px 6px">
            <div><h3>Dernières ventes</h3><p>Ce qui vient de se passer à la boutique.</p></div>
            <button class="link-btn" data-action="go" data-view="money" data-money-tab="historique" type="button">Tout voir</button>
          </div>
          <div class="list">${state.sales.slice(0, 5).map(saleRow).join('') || empty('receipt', 'Aucune vente pour le moment', 'La première vente apparaîtra ici.')}</div>
        </article>

        <aside class="grid gap-4">
          ${overdue.length ? `<div class="alert"><span class="alert-icon">${icon('clock')}</span><div><strong>${overdue.length} dette${overdue.length > 1 ? 's ont' : ' a'} dépassé la date prévue</strong><p>${esc(overdue[0].customerName)} doit encore ${money(overdue[0].balance)}. Un petit rappel peut aider.</p><button class="btn btn-orange small-btn" style="margin-top:12px" data-action="go" data-view="money" data-money-tab="dettes" type="button">Voir les dettes</button></div></div>` : ''}
          <article class="card" style="padding:20px">
            <h3 style="margin:0 0 6px;font-size:21px">À préparer</h3>
            <p style="color:var(--muted);margin:0 0 14px">Produits à racheter bientôt.</p>
            ${m.lowStock.length ? m.lowStock.slice(0, 4).map((product) => `
              <div class="row" style="padding-left:0;padding-right:0">
                <span class="person-avatar product-avatar">${product.image ? `<img src="${esc(product.image)}" alt="">` : icon(product.icon)}</span>
                <div class="row-main"><strong>${esc(product.name)}</strong><small>Il reste ${product.stock} ${esc(product.unit)}(s)</small></div>
                <button class="btn btn-soft small-btn" data-action="open-restock" data-id="${product.id}" type="button">Ajouter</button>
              </div>`).join('') : '<p style="margin:0;color:var(--muted)">Rien d’urgent pour le moment.</p>'}
          </article>
          <article class="card" style="padding:20px">
            <span class="pill">Mon mois</span>
            <h3 style="font-size:28px;margin:12px 0 5px">${money(m.monthMargin - m.monthBusinessExpenses)}</h3>
            <p style="color:var(--muted);line-height:1.5;margin:0">Après le prix d’achat des produits vendus et les dépenses du commerce, avant tes retraits personnels.</p>
            <button class="btn btn-soft w-full" style="margin-top:16px" data-action="go" data-view="month" type="button">Comprendre mon mois</button>
          </article>
        </aside>
      </section>`;
  }

  window.SYA.views = window.SYA.views || {};
  window.SYA.views.home = { title: 'Bonjour', render };
})();
