(function () {
  const { money, esc, parseAmount, initials, dateFmt, phoneForWhatsApp } = window.SYA.utils;
  const store = window.SYA.store;
  const ui = window.SYA.ui;
  const icon = window.SYA.icon;
  let expenseKind = 'commerce';
  let expenseMethod = 'Espèces';
  let repayMethod = 'Espèces';
  let repayDebtId = '';
  let productPhotoData = '';

  function render(preserveFocusId = '') {
    const view = window.SYA.views[store.session.view] || window.SYA.views.home;
    const active = preserveFocusId ? document.querySelector(`#${preserveFocusId}`) : null;
    const selectionStart = active && typeof active.selectionStart === 'number' ? active.selectionStart : null;
    document.querySelector('#view').innerHTML = view.render();
    document.querySelector('#pageTitle').textContent = store.session.view === 'home'
      ? `Bonjour ${store.state.shop.owner || ''}`.trim() : view.title;
    document.querySelector('#todayLabel').textContent = dateFmt.format(new Date());
    document.querySelector('#sidebarShopName').textContent = store.state.shop.name;
    document.querySelector('#sidebarShopCity').textContent = store.state.shop.city;
    document.querySelector('#mobileShopName').textContent = store.state.shop.name;
    document.querySelector('#shopAvatar').textContent = initials(store.state.shop.name.replace(/^Boutique\s+/i, ''));
    const m = store.metrics();
    document.querySelector('#sidebarCash').textContent = money(m.todayReceived);
    document.querySelector('#sidebarCashDetail').textContent = `${m.todaySales.length} vente${m.todaySales.length > 1 ? 's' : ''} aujourd’hui`;
    ui.renderNav();
    if (preserveFocusId) {
      const next = document.querySelector(`#${preserveFocusId}`);
      if (next) {
        next.focus();
        if (selectionStart !== null && next.setSelectionRange) next.setSelectionRange(selectionStart, selectionStart);
      }
    }
  }
  function go(view, options = {}) {
    store.session.view = view;
    if (options.stockFilter) store.session.stockFilter = options.stockFilter;
    if (options.moneyTab) store.session.moneyTab = options.moneyTab;
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function value(id) { return document.querySelector(`#${id}`)?.value || ''; }

  function openProduct(product = null) {
    const isEdit = Boolean(product);
    productPhotoData = product?.image || '';
    ui.openModal(
      isEdit ? 'Modifier le produit' : 'Ajouter un produit',
      isEdit ? 'Change le prix ou les informations du produit.' : 'Quatre informations suffisent pour commencer à vendre.',
      `<div class="product-photo-field">
         <div class="product-photo-preview" id="productPhotoPreview">${productPhotoData ? `<img src="${esc(productPhotoData)}" alt="Photo du produit">` : icon('camera')}</div>
         <div>
           <strong>Photo du produit</strong>
           <p>Prends ton produit en photo : le commerçant le reconnaîtra immédiatement dans Vendre.</p>
           <label class="btn btn-soft" for="productPhoto">${icon('camera')} Photographier ou choisir</label>
           <input id="productPhoto" type="file" accept="image/*" capture="environment" hidden>
           ${productPhotoData ? '<button class="link-btn" data-action="remove-product-photo" type="button">Retirer la photo</button>' : ''}
         </div>
       </div>
       <div class="field"><label for="productName">Nom du produit *</label><input class="input" id="productName" placeholder="Ex. Riz parfumé 5 kg" value="${esc(product?.name || '')}"></div>
       <div class="form-grid">
         <div class="field"><label for="productBuy">Prix d’achat (F) *</label><input class="input" id="productBuy" type="number" min="0" step="25" inputmode="numeric" placeholder="3 400" value="${product?.buyPrice ?? ''}"><small>Ce que tu paies chez le fournisseur.</small></div>
         <div class="field"><label for="productSell">Prix de vente (F) *</label><input class="input" id="productSell" type="number" min="0" step="25" inputmode="numeric" placeholder="4 000" value="${product?.sellPrice ?? ''}"><small>Ce que le client paie normalement.</small></div>
       </div>
       <div class="form-grid">
         <div class="field"><label for="productStock">${isEdit ? 'Quantité en stock' : 'Quantité de départ *'}</label><input class="input" id="productStock" type="number" min="0" step="1" inputmode="numeric" placeholder="20" value="${product?.stock ?? ''}"></div>
         <div class="field"><label for="productUnit">On le vend par</label>
           <select class="select" id="productUnit">${['pièce','paquet','sac','bouteille','bidon','boîte','kg','litre'].map((unit) => `<option ${product?.unit === unit ? 'selected' : ''}>${unit}</option>`).join('')}</select>
         </div>
       </div>
       <div class="form-grid">
         <div class="field"><label for="productCategory">Famille</label>
           <select class="select" id="productCategory">${['Alimentation','Boissons','Maison','Papeterie','Beauté','Autre'].map((category) => `<option ${product?.category === category ? 'selected' : ''}>${category}</option>`).join('')}</select>
         </div>
         <div class="field"><label for="productIcon">Icône du produit</label>
           <select class="select" id="productIcon">${[['package','Produit général'],['bag','Sac / céréales'],['bottle','Bouteille / bidon'],['jar','Pot / boîte'],['cup','Boisson chaude / lait'],['droplet','Eau'],['juice','Jus'],['soap','Savon'],['bubbles','Lessive / entretien'],['battery','Piles / électrique'],['notebook','Cahier / papeterie'],['pen','Stylo'],['bread','Pain'],['egg','Œufs']].map(([name, label]) => `<option value="${name}" ${product?.icon === name ? 'selected' : ''}>${label}</option>`).join('')}</select>
         </div>
       </div>
       <div class="credit-box" id="productGainPreview"><strong>SYA calculera ce que tu gagnes sur chaque vente.</strong></div>`,
      `<button class="btn btn-outline" data-action="close-modal" type="button">Annuler</button>
       <button class="btn btn-primary" data-action="save-product" data-id="${product?.id || ''}" type="button">${isEdit ? 'Enregistrer' : 'Ajouter au stock'}</button>`
    );
    updateProductGainPreview();
  }
  function updateProductGainPreview() {
    const box = document.querySelector('#productGainPreview');
    if (!box) return;
    const buy = parseAmount(value('productBuy'));
    const sell = parseAmount(value('productSell'));
    if (buy > 0 && sell > 0) {
      const gain = sell - buy;
      box.innerHTML = gain >= 0
        ? `<strong>Tu gagnes ${money(gain)} sur chaque produit vendu.</strong><br><small>Avant le transport et les autres dépenses.</small>`
        : `<strong>Attention : tu perds ${money(Math.abs(gain))} sur chaque produit.</strong><br><small>Le prix de vente est plus petit que le prix d’achat.</small>`;
    }
  }
  function saveProduct(id) {
    const data = {
      name: value('productName').trim(), buyPrice: parseAmount(value('productBuy')),
      sellPrice: parseAmount(value('productSell')), stock: Math.max(0, Math.floor(parseAmount(value('productStock')))),
      unit: value('productUnit'), category: value('productCategory'), icon: value('productIcon'), image: productPhotoData
    };
    if (!data.name || data.buyPrice <= 0 || data.sellPrice <= 0) {
      ui.toast('Il manque une information', 'Écris le nom, le prix d’achat et le prix de vente.');
      return;
    }
    if (id) {
      store.updateProduct(id, data);
      ui.toast('Produit modifié', `${data.name} est à jour.`);
    } else {
      store.addProduct(data);
      ui.toast('Produit ajouté', `${data.name} peut maintenant être vendu.`);
    }
    ui.closeModal();
    go('stock');
  }

  function handleProductPhoto(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, 900 / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        productPhotoData = canvas.toDataURL('image/jpeg', 0.82);
        const preview = document.querySelector('#productPhotoPreview');
        if (preview) preview.innerHTML = `<img src="${productPhotoData}" alt="Photo du produit">`;
        ui.toast('Photo ajoutée', 'Elle apparaîtra en grand dans Vendre et Stock.');
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }
  function openCashClosing() {
    const m = store.metrics();
    const last = store.state.cashClosings[0];
    const opening = last ? last.counted : 0;
    ui.openModal('Fermer ma caisse', 'Compte les espèces du soir. SYA vérifie immédiatement si le montant est juste.',
      `<div class="cash-summary">
         <div><span>Ventes en espèces</span><strong>${money(m.cashSales)}</strong></div>
         <div><span>Dettes remboursées en espèces</span><strong>${money(m.cashRepayments)}</strong></div>
         <div><span>Dépenses payées en espèces</span><strong>− ${money(m.cashOut)}</strong></div>
       </div>
       <div class="form-grid">
         <div class="field"><label for="cashOpening">Argent au début de la journée (F)</label><input class="input" id="cashOpening" type="number" min="0" step="25" inputmode="numeric" value="${opening}"></div>
         <div class="field"><label for="cashCounted">Espèces comptées maintenant (F) *</label><input class="input" id="cashCounted" type="number" min="0" step="25" inputmode="numeric" placeholder="Ex. 48 500"></div>
       </div>
       <div class="cash-result" id="cashResult"><strong>SYA attend ${money(opening + m.cashExpected)} dans la caisse.</strong><br><small>Écris le montant compté pour voir l’écart.</small></div>
       ${last ? `<p style="color:var(--muted);line-height:1.5">Dernière clôture : ${money(last.counted)} comptés, écart ${money(last.difference)}.</p>` : ''}`,
      `<button class="btn btn-outline" data-action="close-modal" type="button">Annuler</button>
       <button class="btn btn-primary" data-action="save-cash-closing" type="button">Enregistrer la clôture</button>`);
    updateCashResult();
  }
  function cashValues() {
    const m = store.metrics();
    const opening = parseAmount(value('cashOpening'));
    const counted = parseAmount(value('cashCounted'));
    const expected = opening + m.cashExpected;
    return { opening, counted, expected, difference: counted - expected };
  }
  function updateCashResult() {
    const box = document.querySelector('#cashResult');
    if (!box) return;
    const values = cashValues();
    if (!value('cashCounted')) {
      box.innerHTML = `<strong>SYA attend ${money(values.expected)} dans la caisse.</strong><br><small>Écris le montant compté pour voir l’écart.</small>`;
      return;
    }
    if (values.difference === 0) box.innerHTML = `<strong>Parfait : la caisse est juste.</strong><br><small>Montant attendu et montant compté : ${money(values.counted)}.</small>`;
    else if (values.difference < 0) box.innerHTML = `<strong>Il manque ${money(Math.abs(values.difference))}.</strong><br><small>SYA attendait ${money(values.expected)}, tu as compté ${money(values.counted)}. Vérifie les dépenses et les rendus de monnaie.</small>`;
    else box.innerHTML = `<strong>Il y a ${money(values.difference)} en plus.</strong><br><small>SYA attendait ${money(values.expected)}, tu as compté ${money(values.counted)}. Une vente ou un remboursement n’a peut-être pas été noté.</small>`;
  }
  function saveCashClosing() {
    if (!value('cashCounted')) { ui.toast('Compte d’abord ta caisse', 'Écris le montant en espèces que tu as trouvé.'); return; }
    const values = cashValues();
    store.addCashClosing(values);
    ui.closeModal();
    ui.toast('Caisse fermée', values.difference === 0 ? 'La caisse est juste. Bon repos !' : `Écart enregistré : ${money(values.difference)}.`);
    render();
  }
  function openRestock(id) {
    const product = store.productById(id);
    if (!product) return;
    ui.openModal('Ajouter au stock', `${product.name} · il reste ${product.stock} ${product.unit}(s).`,
      `<div class="form-grid">
         <div class="field"><label for="restockQty">Quantité reçue *</label><input class="input" id="restockQty" type="number" min="1" step="1" inputmode="numeric" placeholder="10"></div>
         <div class="field"><label for="restockBuy">Nouveau prix d’achat (F)</label><input class="input" id="restockBuy" type="number" min="0" step="25" inputmode="numeric" value="${product.buyPrice}"><small>Laisse comme ça si le prix n’a pas changé.</small></div>
       </div>
       <div class="credit-box"><strong>Après l’ajout, le stock sera mis à jour tout de suite.</strong></div>`,
      `<button class="btn btn-outline" data-action="close-modal" type="button">Annuler</button>
       <button class="btn btn-primary" data-action="save-restock" data-id="${product.id}" type="button">Ajouter au stock</button>`);
  }

  function expenseChoice(kind, iconName, title, text) {
    return `<button class="choice ${expenseKind === kind ? 'active' : ''}" data-action="expense-kind" data-kind="${kind}" type="button"><span class="choice-icon">${window.SYA.icon(iconName)}</span><strong>${title}</strong><small>${text}</small></button>`;
  }
  function methodButtons(current, action) {
    return `<div class="payment-grid">
      ${[['Espèces','banknote'],['Orange Money','smartphone'],['Moov Money','smartphone']].map(([method, iconName]) => `<button class="payment-option ${current === method ? 'active' : ''}" data-action="${action}" data-method="${method}" type="button"><span class="payment-icon ${method === 'Orange Money' ? 'orange' : method === 'Moov Money' ? 'blue' : ''}">${icon(iconName)}</span>${method}</button>`).join('')}
    </div>`;
  }
  function openExpense(preserve = {}) {
    ui.openModal('Noter une dépense', 'Note l’argent qui sort pour ne pas mélanger les comptes.',
      `<div class="field"><label>C’est pour quoi ?</label><div class="choice-grid">
         ${expenseChoice('commerce', 'store', 'Pour le commerce', 'Transport, loyer, électricité, emballages…')}
         ${expenseChoice('personnel', 'house', 'Pour la maison', 'Argent que tu prends pour toi ou la famille.')}
       </div></div>
       <div class="field"><label for="expenseLabel">Qu’as-tu payé ? *</label><input class="input" id="expenseLabel" placeholder="Ex. Transport pour la marchandise" value="${esc(preserve.label || '')}"></div>
       <div class="form-grid">
         <div class="field"><label for="expenseAmount">Montant (F) *</label><input class="input" id="expenseAmount" type="number" min="1" step="25" inputmode="numeric" placeholder="1 500" value="${esc(preserve.amount || '')}"></div>
         <div class="field"><label for="expenseCategory">Type de dépense</label>
           <select class="select" id="expenseCategory">${['Transport','Loyer','Électricité','Téléphone','Fournitures','Entretien','Achat de marchandise','Retrait personnel','Autre'].map((category) => `<option ${preserve.category === category ? 'selected' : ''}>${category}</option>`).join('')}</select>
         </div>
       </div>
       <div class="field"><label>Comment as-tu payé ?</label>${methodButtons(expenseMethod, 'expense-method')}</div>`,
      `<button class="btn btn-outline" data-action="close-modal" type="button">Annuler</button>
       <button class="btn btn-primary" data-action="save-expense" type="button">Enregistrer la dépense</button>`);
  }
  function saveExpense() {
    const label = value('expenseLabel').trim();
    const amount = parseAmount(value('expenseAmount'));
    if (!label || amount <= 0) {
      ui.toast('Il manque une information', 'Écris ce que tu as payé et le montant.');
      return;
    }
    store.addExpense({ label, amount, category: value('expenseCategory'), method: expenseMethod, kind: expenseKind });
    ui.closeModal();
    ui.toast('Dépense enregistrée', `${label} · ${money(amount)}`);
    go('money', { moneyTab: 'depenses' });
  }

  function openRepay(id, preservedAmount = '') {
    const debt = store.state.debts.find((entry) => entry.id === id);
    if (!debt) return;
    repayDebtId = id;
    ui.openModal('Recevoir un paiement', `${debt.customerName} doit encore ${money(debt.balance)}.`,
      `<div class="field"><label for="repayAmount">Combien paie-t-il maintenant ? (F)</label>
         <input class="input" id="repayAmount" type="number" min="1" max="${debt.balance}" step="25" inputmode="numeric" value="${esc(preservedAmount || debt.balance)}">
         <small>Tu peux écrire un montant plus petit s’il paie en partie.</small>
       </div>
       <div class="field"><label>Comment paie-t-il ?</label>${methodButtons(repayMethod, 'repay-method')}</div>`,
      `<button class="btn btn-outline" data-action="close-modal" type="button">Annuler</button>
       <button class="btn btn-primary" data-action="save-repay" type="button">Enregistrer le paiement</button>`);
  }
  function saveRepay() {
    const amount = parseAmount(value('repayAmount'));
    const result = store.repayDebt(repayDebtId, amount, repayMethod);
    if (!result) {
      ui.toast('Montant à vérifier', 'Écris un montant supérieur à 0.');
      return;
    }
    ui.closeModal();
    ui.toast('Paiement reçu', result.debt.balance > 0
      ? `${result.debt.customerName} doit encore ${money(result.debt.balance)}.`
      : `${result.debt.customerName} a fini de payer. Merci !`);
    go('money', { moneyTab: 'dettes' });
  }

  function openReceipt(sale) {
    const shop = store.state.shop;
    const message = encodeURIComponent(`Bonjour ${sale.customerName}, merci pour ton achat chez ${shop.name}. Total : ${money(sale.total)}. Payé : ${money(sale.paid)}.${sale.balance ? ` Reste à payer : ${money(sale.balance)}.` : ''} Reçu ${sale.ref}.`);
    const phone = phoneForWhatsApp(sale.customerPhone);
    ui.openModal('Vente enregistrée', sale.balance > 0 ? `Il reste ${money(sale.balance)} à récupérer.` : 'Le client a tout payé. Merci !',
      `<div class="success-mark">${icon('check')}</div>
       <div class="receipt">
         <div class="receipt-head"><img class="receipt-logo" src="assets/img/logo-mark.svg" alt="Logo SYA"><strong>${esc(shop.name)}</strong><p>${esc(shop.city)} · ${esc(shop.phone)}</p><p>Reçu ${esc(sale.ref)} · ${new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(sale.createdAt))}</p></div>
         ${sale.lines.map((line) => `<div class="summary-line"><span>${line.qty} × ${esc(line.name)}</span><strong>${money(line.qty * line.price)}</strong></div>`).join('')}
         <div class="summary-line total"><span>Total</span><span>${money(sale.total)}</span></div>
         <div class="summary-line"><span>Payé (${esc(sale.method)})</span><strong>${money(sale.paid)}</strong></div>
         ${sale.balance ? `<div class="summary-line"><span>Reste à payer</span><strong style="color:var(--red)">${money(sale.balance)}</strong></div>` : ''}
         <p style="text-align:center;color:var(--muted);margin:16px 0 0">Merci pour votre confiance.</p>
       </div>`,
      `${phone ? `<a class="btn btn-soft" href="https://wa.me/${phone}?text=${message}" target="_blank" rel="noopener">${icon('message')} Envoyer sur WhatsApp</a>` : ''}
       <button class="btn btn-outline" data-action="print-receipt" type="button">${icon('printer')} Imprimer</button>
       <button class="btn btn-primary" data-action="close-modal" type="button">Terminer</button>`);
  }

  function openSettings() {
    const shop = store.state.shop;
    ui.openModal('Ma boutique', 'Ces informations apparaissent sur les reçus.',
      `<div class="field"><label for="shopName">Nom de la boutique</label><input class="input" id="shopName" value="${esc(shop.name)}"></div>
       <div class="form-grid">
         <div class="field"><label for="shopOwner">Ton prénom</label><input class="input" id="shopOwner" value="${esc(shop.owner)}"></div>
         <div class="field"><label for="shopCity">Ville ou quartier</label><input class="input" id="shopCity" value="${esc(shop.city)}"></div>
       </div>
       <div class="field"><label for="shopPhone">Numéro de la boutique</label><input class="input" id="shopPhone" type="tel" value="${esc(shop.phone)}"></div>
       <div class="alert"><span class="alert-icon">${icon('save')}</span><div><strong>Tes informations restent sur cet appareil</strong><p>Les ventes, le stock et les dettes sont gardés dans le navigateur.</p></div></div>`,
      `<button class="btn btn-danger-soft" data-action="reset-data" type="button">Tout recommencer</button>
       <button class="btn btn-primary" data-action="save-settings" type="button">Enregistrer</button>`);
  }

  document.addEventListener('click', (event) => {
    const target = event.target.closest('[data-action]');
    if (!target) return;
    const action = target.dataset.action;
    if (action === 'backdrop' && event.target !== target) return;
    if (action === 'go') go(target.dataset.view, { stockFilter: target.dataset.stockFilter, moneyTab: target.dataset.moneyTab });
    if (action === 'close-modal' || action === 'backdrop') ui.closeModal();
    if (action === 'open-welcome') window.SYA.welcome.open();
    if (action === 'open-search') { go('sell'); setTimeout(() => document.querySelector('#sellSearch')?.focus(), 80); }
    if (action === 'open-product') openProduct();
    if (action === 'open-edit-product') openProduct(store.productById(target.dataset.id));
    if (action === 'save-product') saveProduct(target.dataset.id);
    if (action === 'remove-product-photo') { productPhotoData = ''; const preview = document.querySelector('#productPhotoPreview'); if (preview) preview.innerHTML = icon('camera'); target.remove(); }
    if (action === 'toggle-favorite') { const product = store.toggleFavorite(target.dataset.id); if (product) ui.toast(product.favorite ? 'Ajouté aux favoris' : 'Retiré des favoris', product.name); render(); }
    if (action === 'open-cash-closing') openCashClosing();
    if (action === 'save-cash-closing') saveCashClosing();
    if (action === 'copy-restock') {
      const m = store.metrics();
      const text = `Liste d’achats pour ${store.state.shop.name} :\n${m.restockList.map(({product,suggestedQty}) => `• ${product.name} : ${suggestedQty} ${product.unit}(s)`).join('\n')}`;
      navigator.clipboard?.writeText(text).then(() => ui.toast('Liste copiée', 'Tu peux la coller dans WhatsApp ou un message.')).catch(() => ui.toast('Copie impossible', 'Utilise le bouton WhatsApp.'));
    }
    if (action === 'open-restock') openRestock(target.dataset.id);
    if (action === 'save-restock') {
      const qty = Math.floor(parseAmount(value('restockQty')));
      if (qty <= 0) { ui.toast('Quantité à vérifier', 'Écris combien de produits tu as reçus.'); return; }
      const product = store.restock(target.dataset.id, qty, parseAmount(value('restockBuy')));
      ui.closeModal(); ui.toast('Stock mis à jour', `${product.name} : ${product.stock} ${product.unit}(s) maintenant.`); render();
    }
    if (action === 'open-expense') openExpense();
    if (action === 'expense-kind') {
      const preserve = { label: value('expenseLabel'), amount: value('expenseAmount'), category: value('expenseCategory') };
      expenseKind = target.dataset.kind;
      if (expenseKind === 'personnel' && !preserve.label) preserve.label = 'Argent pris pour la maison';
      if (expenseKind === 'personnel') preserve.category = 'Retrait personnel';
      openExpense(preserve);
    }
    if (action === 'expense-method') {
      const preserve = { label: value('expenseLabel'), amount: value('expenseAmount'), category: value('expenseCategory') };
      expenseMethod = target.dataset.method; openExpense(preserve);
    }
    if (action === 'save-expense') saveExpense();
    if (action === 'open-repay') openRepay(target.dataset.id);
    if (action === 'repay-method') { const amount = value('repayAmount'); repayMethod = target.dataset.method; openRepay(repayDebtId, amount); }
    if (action === 'save-repay') saveRepay();
    if (action === 'sell-category') { store.session.sellCategory = target.dataset.category; render(); }
    if (action === 'stock-filter') { store.session.stockFilter = target.dataset.filter; render(); }
    if (action === 'money-tab') { store.session.moneyTab = target.dataset.tab; render(); }
    if (action === 'add-cart') {
      const result = store.addToCart(target.dataset.id);
      if (!result.ok) ui.toast('Stock insuffisant', result.message);
      render();
    }
    if (action === 'cart-plus') {
      const item = store.session.cart.find((entry) => entry.productId === target.dataset.id);
      store.setCartQty(target.dataset.id, (item?.qty || 0) + 1); render();
    }
    if (action === 'cart-minus') {
      const item = store.session.cart.find((entry) => entry.productId === target.dataset.id);
      store.setCartQty(target.dataset.id, (item?.qty || 0) - 1); render();
    }
    if (action === 'clear-cart') { store.clearCart(); render(); }
    if (action === 'payment') { store.session.paymentMethod = target.dataset.method; render(); }
    if (action === 'quick-amount') { store.session.amountReceived = target.dataset.amount; render(); }
    if (action === 'scroll-cart') document.querySelector('#cartPanel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (action === 'complete-sale') {
      const result = store.completeSale({
        method: store.session.paymentMethod,
        amountReceived: parseAmount(store.session.amountReceived),
        customerName: store.session.customerName,
        customerPhone: store.session.customerPhone
      });
      if (!result.ok) { ui.toast('Petit contrôle avant d’encaisser', result.message); return; }
      render(); openReceipt(result.sale);
    }
    if (action === 'print-receipt') window.print();
    if (action === 'open-settings') openSettings();
    if (action === 'save-settings') {
      store.updateShop({ name: value('shopName').trim() || store.state.shop.name, owner: value('shopOwner').trim(), city: value('shopCity').trim(), phone: value('shopPhone').trim() });
      ui.closeModal(); ui.toast('Boutique mise à jour', 'Les nouvelles informations sont enregistrées.'); render();
    }
    if (action === 'reset-data') {
      if (window.confirm('Tout recommencer ? Les ventes et modifications faites sur cet appareil seront effacées.')) {
        store.reset(); ui.closeModal(); go('home'); ui.toast('Commerce réinitialisé', 'Tu peux recommencer proprement.');
      }
    }
  });

  document.addEventListener('change', (event) => {
    if (event.target.id === 'productPhoto') handleProductPhoto(event.target.files?.[0]);
  });
  document.addEventListener('input', (event) => {
    if (event.target.id === 'cashOpening' || event.target.id === 'cashCounted') updateCashResult();
    if (event.target.id === 'sellSearch') { store.session.sellQuery = event.target.value; render('sellSearch'); }
    if (event.target.id === 'stockSearch') { store.session.stockQuery = event.target.value; render('stockSearch'); }
    if (event.target.id === 'amountReceived') { store.session.amountReceived = event.target.value; render('amountReceived'); }
    if (event.target.id === 'customerName') store.session.customerName = event.target.value;
    if (event.target.id === 'customerPhone') store.session.customerPhone = event.target.value;
    if (event.target.id === 'productBuy' || event.target.id === 'productSell') updateProductGainPreview();
  });
  document.addEventListener('change', (event) => {
    if (event.target.matches('[data-cart-price]')) {
      store.setCartPrice(event.target.dataset.cartPrice, parseAmount(event.target.value));
      render();
    }
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') ui.closeModal();
  });

  render();
  if (!localStorage.getItem('sya-welcome-seen')) setTimeout(() => window.SYA.welcome.open(), 450);
})();
