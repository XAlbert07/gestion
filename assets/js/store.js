(function () {
  const KEY = 'sya-commerce-v1';
  const { uid, sum, isToday, isThisMonth } = window.SYA.utils;
  let state;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    state = saved && saved.version === 1 ? saved : window.SYA.initialData();
    const legacyIcons = {
      p_riz25: 'bag', p_riz5: 'bag', p_huile1: 'jar', p_huile5: 'bottle', p_sucre: 'cube',
      p_pates: 'package', p_lait: 'cup', p_cafe: 'cup', p_the: 'cup', p_eau: 'droplet',
      p_jus: 'juice', p_savon: 'soap', p_lessive: 'bubbles', p_piles: 'battery',
      p_cahier: 'notebook', p_stylo: 'pen'
    };
    const productImages = {
      p_riz25: 'assets/img/products/riz-25kg.jpg', p_riz5: 'assets/img/products/riz-5kg.jpg',
      p_huile1: 'assets/img/products/huile-1l.jpg', p_huile5: 'assets/img/products/huile-5l.jpg',
      p_sucre: 'assets/img/products/sucre-1kg.jpg', p_pates: 'assets/img/products/pates-500g.jpg',
      p_lait: 'assets/img/products/lait-poudre.jpg', p_cafe: 'assets/img/products/cafe-soluble.jpg',
      p_the: 'assets/img/products/the-vert.jpg', p_eau: 'assets/img/products/eau-1-5l.jpg',
      p_jus: 'assets/img/products/jus-mangue.jpg', p_savon: 'assets/img/products/savon-menage.jpg',
      p_lessive: 'assets/img/products/lessive-1kg.jpg', p_piles: 'assets/img/products/piles-aa.jpg',
      p_cahier: 'assets/img/products/cahier-200.jpg', p_stylo: 'assets/img/products/stylo-bleu.jpg'
    };
    if (!Array.isArray(state.cashClosings)) state.cashClosings = [];
    state.products.forEach((product) => {
      if (!product.icon) product.icon = legacyIcons[product.id] || 'package';
      if (!product.image && productImages[product.id]) product.image = productImages[product.id];
      if (typeof product.favorite !== 'boolean') product.favorite = ['p_riz5','p_huile1','p_sucre','p_eau','p_savon'].includes(product.id);
      delete product.emoji;
    });
  } catch (_) {
    state = window.SYA.initialData();
  }

  const session = {
    view: 'home', stockFilter: 'all', stockQuery: '', sellQuery: '', sellCategory: 'Tout',
    moneyTab: 'depenses', cart: [], paymentMethod: 'Espèces', amountReceived: '', customerName: '', customerPhone: ''
  };

  function save() { localStorage.setItem(KEY, JSON.stringify(state)); }
  function productById(id) { return state.products.find((product) => product.id === id); }
  function cartDetailed() {
    return session.cart.map((item) => ({ ...item, product: productById(item.productId) })).filter((item) => item.product);
  }
  function cartTotal() { return sum(cartDetailed(), (item) => item.qty * item.price); }
  function cartCount() { return sum(session.cart, (item) => item.qty); }
  function addToCart(productId) {
    const product = productById(productId);
    if (!product || product.stock <= 0) return { ok: false, message: 'Ce produit est fini en stock.' };
    const existing = session.cart.find((item) => item.productId === productId);
    if (existing) {
      if (existing.qty >= product.stock) return { ok: false, message: `Il ne reste que ${product.stock} ${product.unit}(s) en stock.` };
      existing.qty += 1;
    } else {
      session.cart.push({ productId, qty: 1, price: product.sellPrice });
    }
    return { ok: true };
  }
  function setCartQty(productId, qty) {
    const product = productById(productId);
    const item = session.cart.find((entry) => entry.productId === productId);
    if (!item || !product) return;
    if (qty <= 0) session.cart = session.cart.filter((entry) => entry.productId !== productId);
    else item.qty = Math.min(qty, product.stock);
  }
  function setCartPrice(productId, price) {
    const item = session.cart.find((entry) => entry.productId === productId);
    if (item) item.price = Math.max(0, Number(price) || 0);
  }
  function clearCart() {
    session.cart = []; session.amountReceived = ''; session.customerName = ''; session.customerPhone = ''; session.paymentMethod = 'Espèces';
  }

  function completeSale({ method, amountReceived, customerName, customerPhone }) {
    const items = cartDetailed();
    if (!items.length) return { ok: false, message: 'Ajoute au moins un produit avant d’encaisser.' };
    const total = cartTotal();
    const paid = method === 'Crédit' ? Math.min(amountReceived, total) : Math.min(amountReceived || total, total);
    const balance = Math.max(0, total - paid);
    if (balance > 0 && !customerName.trim()) return { ok: false, message: 'Écris le nom du client pour garder le reste à payer.' };
    if (balance > 0 && customerPhone.replace(/\D/g, '').length < 8) return { ok: false, message: 'Ajoute le numéro du client pour pouvoir le relancer.' };

    const ref = `VTE-${state.nextSaleNumber++}`;
    const lines = items.map((item) => ({
      productId: item.productId, name: item.product.name, qty: item.qty, price: item.price, cost: item.product.buyPrice
    }));
    const sale = {
      id: uid('sale'), ref, createdAt: new Date().toISOString(),
      customerName: customerName.trim() || 'Client de passage', customerPhone: customerPhone.trim(),
      method: balance > 0 && paid > 0 ? `${method} + crédit` : method,
      total, paid, balance,
      cost: sum(lines, (line) => line.qty * line.cost), lines
    };
    items.forEach((item) => { item.product.stock -= item.qty; });
    state.sales.unshift(sale);
    if (balance > 0) {
      const due = new Date(); due.setDate(due.getDate() + 7); due.setHours(18, 0, 0, 0);
      state.debts.unshift({
        id: uid('debt'), saleId: sale.id, ref, customerName: sale.customerName, customerPhone: sale.customerPhone,
        total, paid, balance, createdAt: sale.createdAt, dueAt: due.toISOString(),
        note: lines.map((line) => `${line.qty} × ${line.name}`).join(', ')
      });
    }
    save(); clearCart();
    return { ok: true, sale };
  }

  function addProduct(data) {
    const product = { id: uid('product'), active: true, lowAt: Math.max(2, Math.ceil(data.stock * 0.2)), ...data };
    state.products.unshift(product); save(); return product;
  }
  function restock(productId, qty, buyPrice) {
    const product = productById(productId);
    if (!product) return null;
    product.stock += qty;
    if (buyPrice > 0) product.buyPrice = buyPrice;
    save(); return product;
  }
  function updateProduct(productId, changes) {
    const product = productById(productId);
    if (!product) return null;
    Object.assign(product, changes); save(); return product;
  }
  function addExpense(data) {
    const expense = { id: uid('expense'), createdAt: new Date().toISOString(), ...data };
    state.expenses.unshift(expense); save(); return expense;
  }
  function repayDebt(debtId, amount, method) {
    const debt = state.debts.find((entry) => entry.id === debtId);
    if (!debt || amount <= 0) return null;
    const paidNow = Math.min(amount, debt.balance);
    debt.paid += paidNow; debt.balance -= paidNow;
    const sale = state.sales.find((entry) => entry.id === debt.saleId);
    if (sale) { sale.paid += paidNow; sale.balance = Math.max(0, sale.balance - paidNow); }
    state.expenses.unshift({
      id: uid('repayment'), createdAt: new Date().toISOString(), kind: 'remboursement',
      label: `Remboursement de ${debt.customerName}`, category: 'Dette client', amount: -paidNow, method
    });
    save();
    return { debt, paidNow, method };
  }
  function toggleFavorite(productId) {
    const product = productById(productId);
    if (!product) return null;
    product.favorite = !product.favorite; save(); return product;
  }
  function addCashClosing(data) {
    const closing = { id: uid('closing'), createdAt: new Date().toISOString(), ...data };
    state.cashClosings.unshift(closing); save(); return closing;
  }
  function updateShop(changes) { Object.assign(state.shop, changes); save(); }
  function reset() { state = window.SYA.initialData(); save(); clearCart(); }

  function metrics() {
    const todaySales = state.sales.filter((sale) => isToday(sale.createdAt));
    const monthSales = state.sales.filter((sale) => isThisMonth(sale.createdAt));
    const monthExpenses = state.expenses.filter((expense) => isThisMonth(expense.createdAt));
    const businessExpenses = monthExpenses.filter((expense) => expense.kind === 'commerce');
    const personalWithdrawals = monthExpenses.filter((expense) => expense.kind === 'personnel');
    const openDebts = state.debts.filter((debt) => debt.balance > 0);
    const lowStock = state.products.filter((product) => product.active && product.stock <= product.lowAt);
    const todayExpenses = state.expenses.filter((expense) => isToday(expense.createdAt));
    const cashSales = sum(todaySales.filter((sale) => sale.method.startsWith('Espèces')), (sale) => sale.paid);
    const cashRepayments = sum(todayExpenses.filter((expense) => expense.kind === 'remboursement' && expense.method === 'Espèces'), (expense) => Math.abs(expense.amount));
    const cashOut = sum(todayExpenses.filter((expense) => expense.amount > 0 && expense.method === 'Espèces'), (expense) => expense.amount);
    const restockList = lowStock.map((product) => {
      const suggestedQty = Math.max(product.lowAt, (product.lowAt * 3) - product.stock);
      return { product, suggestedQty, estimatedCost: suggestedQty * product.buyPrice };
    });
    return {
      todaySales, monthSales, monthExpenses, businessExpenses, personalWithdrawals, openDebts, lowStock,
      todayTotal: sum(todaySales, (sale) => sale.total),
      todayReceived: sum(todaySales, (sale) => sale.paid),
      todayCredit: sum(todaySales, (sale) => sale.balance),
      monthTotal: sum(monthSales, (sale) => sale.total),
      monthReceived: sum(monthSales, (sale) => sale.paid),
      monthCost: sum(monthSales, (sale) => sale.cost),
      monthMargin: sum(monthSales, (sale) => sale.total - sale.cost),
      monthBusinessExpenses: sum(businessExpenses, (expense) => expense.amount),
      monthWithdrawals: sum(personalWithdrawals, (expense) => expense.amount),
      debtTotal: sum(openDebts, (debt) => debt.balance),
      cashSales, cashRepayments, cashOut, cashExpected: cashSales + cashRepayments - cashOut, restockList,
      restockCost: sum(restockList, (item) => item.estimatedCost),
      stockValue: sum(state.products, (product) => product.stock * product.buyPrice)
    };
  }

  window.SYA.store = {
    get state() { return state; }, session, save, productById, cartDetailed, cartTotal, cartCount,
    addToCart, setCartQty, setCartPrice, clearCart, completeSale, addProduct, restock,
    updateProduct, addExpense, repayDebt, toggleFavorite, addCashClosing, updateShop, reset, metrics
  };
})();
