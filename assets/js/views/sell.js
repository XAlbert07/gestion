(function () {
  const { money, esc, parseAmount } = window.SYA.utils;
  const { empty } = window.SYA.ui;
  const icon = window.SYA.icon;

  function paymentButton(method, icon, label) {
    const active = window.SYA.store.session.paymentMethod === method;
    return `<button class="payment-option ${active ? 'active' : ''}" data-action="payment" data-method="${esc(method)}" type="button"><span class="payment-icon ${method === 'Orange Money' ? 'orange' : method === 'Moov Money' ? 'blue' : '' }">${window.SYA.icon(icon)}</span>${esc(label)}</button>`;
  }

  function render() {
    const store = window.SYA.store;
    const { state, session } = store;
    const categories = ['Tout', 'Favoris', ...new Set(state.products.map((product) => product.category))];
    const favorites = state.products.filter((product) => product.active && product.favorite && product.stock > 0);
    const query = session.sellQuery.trim().toLowerCase();
    const products = state.products.filter((product) => product.active)
      .filter((product) => session.sellCategory === 'Tout' || (session.sellCategory === 'Favoris' ? product.favorite : product.category === session.sellCategory))
      .filter((product) => !query || `${product.name} ${product.category}`.toLowerCase().includes(query));
    const cart = store.cartDetailed();
    const total = store.cartTotal();
    const received = parseAmount(session.amountReceived);
    const paidPreview = session.paymentMethod === 'Crédit' ? Math.min(received, total) : Math.min(received || total, total);
    const balance = Math.max(0, total - paidPreview);
    const change = Math.max(0, received - total);

    return `
      <div class="toolbar">
        <label class="search"><span>${icon('search')}</span><input id="sellSearch" type="search" placeholder="Chercher : riz, huile, savon…" value="${esc(session.sellQuery)}" autocomplete="off"></label>
        <button class="btn btn-outline" data-action="open-product" type="button">+ Nouveau produit</button>
      </div>
      <div class="chips" aria-label="Catégories">
        ${categories.map((category) => `<button class="chip ${session.sellCategory === category ? 'active' : ''}" data-action="sell-category" data-category="${esc(category)}" type="button">${esc(category)}</button>`).join('')}
      </div>

      <section class="sell-layout">
        <div>
          ${favorites.length && session.sellCategory === 'Tout' && !query ? `<section class="favorites-strip" aria-label="Produits favoris">
            <div class="favorites-strip__head"><strong>${icon('star')} Tes favoris</strong><small>Un toucher suffit pour vendre vite</small></div>
            <div class="favorites-row">${favorites.map((product) => `<button class="favorite-product" data-action="add-cart" data-id="${product.id}" type="button"><span>${product.image ? `<img src="${esc(product.image)}" alt="">` : icon(product.icon)}</span><strong>${esc(product.name)}</strong><small>${money(product.sellPrice)}</small></button>`).join('')}</div>
          </section>` : ''}
          <div class="section-head" style="margin-top:2px"><div><h2>Touche un produit pour l’ajouter</h2><p>Tu peux vendre plusieurs produits dans la même vente. L’étoile garde tes produits rapides en favoris.</p></div></div>
          ${products.length ? `<div class="product-grid">${products.map((product) => `
            <article class="product-card">
              <button class="favorite-toggle ${product.favorite ? 'active' : ''}" data-action="toggle-favorite" data-id="${product.id}" type="button" aria-label="${product.favorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}">${icon('star')}</button>
              <button class="product-card__main" data-action="add-cart" data-id="${product.id}" type="button" ${product.stock <= 0 ? 'disabled' : ''}>
                <span class="product-photo">${product.image ? `<img src="${esc(product.image)}" alt="${esc(product.name)}" loading="lazy">` : icon(product.icon)}<span class="product-photo__badge">${product.stock <= 0 ? 'Fini' : `${product.stock} en stock`}</span></span>
                <span class="product-card__body">
                  <strong>${esc(product.name)}</strong>
                  <small>${esc(product.category)} · ${esc(product.unit)}</small>
                  <span class="product-price"><b>${money(product.sellPrice)}</b><span class="stock-tag ${product.stock <= product.lowAt ? 'low' : ''}">${product.stock <= product.lowAt && product.stock > 0 ? 'Presque fini' : 'Disponible'}</span></span>
                </span>
              </button>
            </article>`).join('')}</div>` : `<article class="card">${empty('search', 'Produit introuvable', 'Essaie un autre mot ou ajoute le produit au stock.', '<button class="btn btn-primary" data-action="open-product" type="button">Ajouter ce produit</button>')}</article>`}
        </div>

        <aside class="card cart" id="cartPanel">
          <div class="cart-head">
            <div><h2>La vente en cours</h2><p>${store.cartCount()} article${store.cartCount() > 1 ? 's' : ''}</p></div>
            ${cart.length ? '<button class="link-btn" data-action="clear-cart" type="button">Tout enlever</button>' : ''}
          </div>
          ${cart.length ? `
            <div class="cart-items">
              ${cart.map((item) => `
                <div class="cart-item">
                  <div>
                    <strong>${esc(item.product.name)}</strong>
                    <small>Prix de vente pour cette vente</small>
                    <div style="display:flex;align-items:center;gap:7px;margin-top:8px">
                      <input class="price-edit" data-cart-price="${item.productId}" type="number" min="0" step="25" value="${item.price}" aria-label="Prix de ${esc(item.product.name)}">
                      <span style="color:var(--muted);font-weight:800">F</span>
                    </div>
                  </div>
                  <div style="text-align:right">
                    <strong>${money(item.qty * item.price)}</strong>
                    <div class="qty" style="margin-top:9px">
                      <button data-action="cart-minus" data-id="${item.productId}" type="button" aria-label="Diminuer">−</button>
                      <b>${item.qty}</b>
                      <button data-action="cart-plus" data-id="${item.productId}" type="button" aria-label="Augmenter">+</button>
                    </div>
                  </div>
                </div>`).join('')}
            </div>
            <div class="cart-body">
              <div class="summary-line"><span>Produits</span><strong>${money(total)}</strong></div>
              <div class="summary-line total"><span>À payer</span><span>${money(total)}</span></div>

              <div class="field"><label>Comment le client paie ?</label>
                <div class="payment-grid">
                  ${paymentButton('Espèces', 'banknote', 'Espèces')}
                  ${paymentButton('Orange Money', 'smartphone', 'Orange Money')}
                  ${paymentButton('Moov Money', 'smartphone', 'Moov Money')}
                </div>
                <div class="payment-grid" style="grid-template-columns:1fr;margin-top:8px">
                  ${paymentButton('Crédit', 'handshake', 'Le client paiera plus tard')}
                </div>
              </div>

              <div class="field">
                <label for="amountReceived">${session.paymentMethod === 'Crédit' ? 'Combien paie-t-il maintenant ?' : 'Combien as-tu reçu ?'}</label>
                <input class="input" id="amountReceived" type="number" min="0" step="25" inputmode="numeric" placeholder="${total}" value="${esc(session.amountReceived)}">
                <small>${session.paymentMethod === 'Crédit' ? 'Laisse 0 s’il ne paie rien aujourd’hui.' : 'Laisse vide si le client a payé exactement le total.'}</small>
              </div>
              <div style="display:flex;gap:7px;flex-wrap:wrap">
                <button class="chip" data-action="quick-amount" data-amount="${total}" type="button">Exact : ${money(total)}</button>
                <button class="chip" data-action="quick-amount" data-amount="5000" type="button">5 000 F</button>
                <button class="chip" data-action="quick-amount" data-amount="10000" type="button">10 000 F</button>
              </div>
              ${change > 0 ? `<div class="change-box"><span>Monnaie à rendre</span><span>${money(change)}</span></div>` : ''}
              ${balance > 0 ? `<div class="credit-box"><strong>Reste à payer : ${money(balance)}</strong><br><small>SYA gardera cette dette au nom du client.</small></div>` : ''}

              <div class="form-grid">
                <div class="field"><label for="customerName">Nom du client ${balance > 0 ? '*' : '(si tu veux)'}</label><input class="input" id="customerName" placeholder="Ex. Awa Ouédraogo" value="${esc(session.customerName)}"></div>
                <div class="field"><label for="customerPhone">Numéro ${balance > 0 ? '*' : '(si tu veux)'}</label><input class="input" id="customerPhone" type="tel" placeholder="70 00 00 00" value="${esc(session.customerPhone)}"></div>
              </div>

              <button class="btn btn-primary w-full" data-action="complete-sale" type="button" style="min-height:60px;font-size:17px">
                ${balance > 0 ? `Enregistrer · reste ${money(balance)}` : `Encaisser ${money(total)}`}
              </button>
              <p style="text-align:center;color:var(--muted);margin:11px 0 0;line-height:1.45">Le stock diminuera automatiquement après la vente.</p>
            </div>` : empty('cart', 'La vente est vide', 'Touche un produit à gauche pour commencer.')}
        </aside>
      </section>
      ${cart.length ? `<div class="mobile-cart-bar"><div><small>${store.cartCount()} article${store.cartCount() > 1 ? 's' : ''}</small><strong>${money(total)}</strong></div><button class="btn btn-orange" data-action="scroll-cart" type="button">Encaisser</button></div>` : ''}`;
  }

  window.SYA.views = window.SYA.views || {};
  window.SYA.views.sell = { title: 'Vendre', render };
})();
