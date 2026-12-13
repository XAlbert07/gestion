(function () {
  const { money, esc, number } = window.SYA.utils;
  const { metric, empty } = window.SYA.ui;
  const icon = window.SYA.icon;

  function render() {
    const { state, session, metrics } = window.SYA.store;
    const m = metrics();
    const query = session.stockQuery.trim().toLowerCase();
    let products = state.products.filter((product) => product.active)
      .filter((product) => !query || `${product.name} ${product.category}`.toLowerCase().includes(query));
    if (session.stockFilter === 'low') products = products.filter((product) => product.stock <= product.lowAt);
    if (session.stockFilter === 'out') products = products.filter((product) => product.stock <= 0);
    products = [...products].sort((a, b) => (a.stock - a.lowAt) - (b.stock - b.lowAt) || a.name.localeCompare(b.name, 'fr'));

    return `
      <section class="metric-grid" style="margin-top:0">
        ${metric('Produits en boutique', String(state.products.filter((p) => p.active).length), 'Tous les produits que tu vends', 'package')}
        ${metric('Valeur du stock', money(m.stockValue), 'Au prix d’achat, pour savoir ce qui dort dans la boutique', 'store')}
        ${metric('Presque finis', String(m.lowStock.length), 'À racheter avant de manquer une vente', 'alert', m.lowStock.length ? 'metric--orange' : '')}
        ${metric('Produits finis', String(state.products.filter((p) => p.stock <= 0).length), 'Ils ne peuvent plus être vendus', 'alert', state.products.some((p) => p.stock <= 0) ? 'metric--red' : '')}
      </section>

      <div class="toolbar">
        <label class="search"><span>${icon('search')}</span><input id="stockSearch" type="search" placeholder="Chercher un produit…" value="${esc(session.stockQuery)}" autocomplete="off"></label>
        <button class="btn btn-primary" data-action="open-product" type="button">+ Ajouter un produit</button>
      </div>
      <div class="chips">
        <button class="chip ${session.stockFilter === 'all' ? 'active' : ''}" data-action="stock-filter" data-filter="all" type="button">Tout le stock</button>
        <button class="chip ${session.stockFilter === 'low' ? 'active' : ''}" data-action="stock-filter" data-filter="low" type="button">Presque finis (${m.lowStock.length})</button>
        <button class="chip ${session.stockFilter === 'out' ? 'active' : ''}" data-action="stock-filter" data-filter="out" type="button">Finis</button>
      </div>

      ${m.restockList.length ? `<section class="restock-card card">
        <div class="restock-card__head">
          <div><span class="eyebrow" style="color:var(--green)">À acheter bientôt</span><h2>Ta liste de réassort est prête</h2><p>SYA propose les quantités pour éviter les ruptures. Budget estimé : <strong>${money(m.restockCost)}</strong>.</p></div>
          <div class="restock-actions">
            <a class="btn btn-primary" href="https://wa.me/?text=${encodeURIComponent(`Bonjour, voici ma liste d’achats pour ${state.shop.name} :\n${m.restockList.map(({product,suggestedQty}) => `• ${product.name} : ${suggestedQty} ${product.unit}(s)`).join('\n')}\nMerci de me confirmer les prix et la disponibilité.`)}" target="_blank" rel="noopener">${icon('message')} Envoyer au fournisseur</a>
            <button class="btn btn-outline" data-action="copy-restock" type="button">Copier la liste</button>
          </div>
        </div>
        <div class="restock-items">${m.restockList.map(({product,suggestedQty,estimatedCost}) => `<div class="restock-item"><span class="product-thumb">${product.image ? `<img src="${esc(product.image)}" alt="">` : icon(product.icon)}</span><div><strong>${esc(product.name)}</strong><small>Il reste ${product.stock} · acheter ${suggestedQty} ${esc(product.unit)}(s)</small></div><b>${money(estimatedCost)}</b></div>`).join('')}</div>
      </section>` : ''}
      <section class="card stock-table">
        <div class="stock-row head"><span>Produit</span><span>En stock</span><span>Prix d’achat</span><span>Prix de vente</span><span>Tu gagnes</span><span></span></div>
        ${products.length ? products.map((product) => {
          const gain = product.sellPrice - product.buyPrice;
          const low = product.stock <= product.lowAt;
          return `<div class="stock-row">
            <div class="product-cell"><span class="product-thumb">${product.image ? `<img src="${esc(product.image)}" alt="${esc(product.name)}" loading="lazy">` : icon(product.icon)}</span><div class="min-w-0"><strong>${esc(product.name)}</strong><small>${esc(product.category)} · ${esc(product.unit)}</small></div></div>
            <div><span class="value-label">En stock</span><strong style="font-size:19px;color:${low ? 'var(--red)' : 'var(--green)'}">${number(product.stock)}</strong> <small>${esc(product.unit)}(s)</small>${low ? '<br><span class="pill orange">À racheter</span>' : ''}</div>
            <div class="hide-mobile"><span class="value-label">Prix d’achat</span>${money(product.buyPrice)}</div>
            <div class="hide-mobile"><span class="value-label">Prix de vente</span><strong>${money(product.sellPrice)}</strong></div>
            <div class="hide-mobile"><span class="value-label">Tu gagnes</span><span class="pill">${money(gain)} / ${esc(product.unit)}</span></div>
            <div style="display:flex;gap:7px;justify-content:flex-end">
              <button class="btn btn-soft small-btn" data-action="open-restock" data-id="${product.id}" type="button">+ Stock</button>
              <button class="btn btn-outline small-btn" data-action="open-edit-product" data-id="${product.id}" type="button">Modifier</button>
            </div>
          </div>`;
        }).join('') : empty('package', 'Aucun produit ici', 'Change la recherche ou ajoute un nouveau produit.', '<button class="btn btn-primary" data-action="open-product" type="button">Ajouter un produit</button>')}
      </section>
      <p style="color:var(--muted);line-height:1.55;margin:16px 4px 0">Conseil simple : quand tu reçois une nouvelle marchandise, touche <strong>+ Stock</strong> tout de suite. Ton stock restera juste sans refaire les comptes le soir.</p>`;
  }

  window.SYA.views = window.SYA.views || {};
  window.SYA.views.stock = { title: 'Mon stock', render };
})();
