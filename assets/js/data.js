(function () {
  const { daysAgo } = window.SYA.utils;

  function product(id, name, category, icon, buyPrice, sellPrice, stock, unit, lowAt, image) {
    return { id, name, category, icon, image, buyPrice, sellPrice, stock, unit, lowAt, active: true, favorite: ['p_riz5','p_huile1','p_sucre','p_eau','p_savon'].includes(id) };
  }
  function sale(id, ref, days, hour, customer, method, paid, lines) {
    const total = lines.reduce((sum, line) => sum + line.qty * line.price, 0);
    const cost = lines.reduce((sum, line) => sum + line.qty * line.cost, 0);
    return {
      id, ref, createdAt: daysAgo(days, hour, (id.length * 7) % 55),
      customerName: customer?.name || 'Client de passage', customerPhone: customer?.phone || '',
      method, total, paid: Math.min(paid, total), balance: Math.max(0, total - paid), cost, lines
    };
  }
  function line(productId, name, qty, price, cost) { return { productId, name, qty, price, cost }; }
  function expense(id, days, hour, label, category, amount, method, kind) {
    return { id, createdAt: daysAgo(days, hour, 15), label, category, amount, method, kind };
  }

  const products = [
    product('p_riz25', 'Riz parfumé 25 kg', 'Alimentation', 'bag', 15500, 17500, 14, 'sac', 4, 'assets/img/products/riz-25kg.jpg'),
    product('p_riz5', 'Riz parfumé 5 kg', 'Alimentation', 'bag', 3400, 4000, 26, 'sac', 6, 'assets/img/products/riz-5kg.jpg'),
    product('p_huile1', 'Huile végétale 1 L', 'Alimentation', 'jar', 1150, 1400, 18, 'bouteille', 6, 'assets/img/products/huile-1l.jpg'),
    product('p_huile5', 'Huile végétale 5 L', 'Alimentation', 'bottle', 5400, 6500, 5, 'bidon', 3, 'assets/img/products/huile-5l.jpg'),
    product('p_sucre', 'Sucre en poudre 1 kg', 'Alimentation', 'cube', 650, 800, 42, 'paquet', 10, 'assets/img/products/sucre-1kg.jpg'),
    product('p_pates', 'Pâtes spaghetti 500 g', 'Alimentation', 'package', 350, 500, 36, 'paquet', 10, 'assets/img/products/pates-500g.jpg'),
    product('p_lait', 'Lait en poudre 400 g', 'Alimentation', 'cup', 1850, 2250, 9, 'boîte', 5, 'assets/img/products/lait-poudre.jpg'),
    product('p_cafe', 'Café soluble 100 g', 'Boissons', 'cup', 950, 1250, 16, 'boîte', 5, 'assets/img/products/cafe-soluble.jpg'),
    product('p_the', 'Thé vert 250 g', 'Boissons', 'cup', 700, 1000, 21, 'paquet', 6, 'assets/img/products/the-vert.jpg'),
    product('p_eau', 'Eau minérale 1,5 L', 'Boissons', 'droplet', 250, 400, 48, 'bouteille', 12, 'assets/img/products/eau-1-5l.jpg'),
    product('p_jus', 'Jus de mangue 1 L', 'Boissons', 'juice', 650, 900, 3, 'bouteille', 6, 'assets/img/products/jus-mangue.jpg'),
    product('p_savon', 'Savon de ménage', 'Maison', 'soap', 200, 300, 64, 'pièce', 15, 'assets/img/products/savon-menage.jpg'),
    product('p_lessive', 'Lessive en poudre 1 kg', 'Maison', 'bubbles', 900, 1200, 11, 'paquet', 5, 'assets/img/products/lessive-1kg.jpg'),
    product('p_piles', 'Piles AA — paquet de 4', 'Maison', 'battery', 600, 900, 19, 'paquet', 6, 'assets/img/products/piles-aa.jpg'),
    product('p_cahier', 'Cahier 200 pages', 'Papeterie', 'notebook', 450, 650, 28, 'pièce', 8, 'assets/img/products/cahier-200.jpg'),
    product('p_stylo', 'Stylo bleu', 'Papeterie', 'pen', 75, 150, 85, 'pièce', 20, 'assets/img/products/stylo-bleu.jpg')
  ];

  const sales = [
    sale('s_today_1', 'VTE-1048', 0, 8, null, 'Espèces', 4800, [line('p_riz5','Riz parfumé 5 kg',1,4000,3400), line('p_sucre','Sucre en poudre 1 kg',1,800,650)]),
    sale('s_today_2', 'VTE-1049', 0, 9, { name: 'Awa Ouédraogo', phone: '70 12 34 56' }, 'Orange Money', 4100, [line('p_huile1','Huile végétale 1 L',2,1400,1150), line('p_pates','Pâtes spaghetti 500 g',2,500,350), line('p_savon','Savon de ménage',1,300,200)]),
    sale('s_today_3', 'VTE-1050', 0, 10, { name: 'Moussa Sawadogo', phone: '76 45 21 09' }, 'Crédit', 5000, [line('p_riz25','Riz parfumé 25 kg',1,17500,15500)]),
    sale('s_today_4', 'VTE-1051', 0, 11, null, 'Moov Money', 2650, [line('p_lait','Lait en poudre 400 g',1,2250,1850), line('p_eau','Eau minérale 1,5 L',1,400,250)]),
    sale('s_today_5', 'VTE-1052', 0, 12, null, 'Espèces', 2100, [line('p_the','Thé vert 250 g',1,1000,700), line('p_sucre','Sucre en poudre 1 kg',1,800,650), line('p_savon','Savon de ménage',1,300,200)]),
    sale('s_yesterday_1', 'VTE-1041', 1, 9, null, 'Espèces', 6500, [line('p_huile5','Huile végétale 5 L',1,6500,5400)]),
    sale('s_yesterday_2', 'VTE-1042', 1, 13, { name: 'Fatimata Kaboré', phone: '71 88 03 42' }, 'Orange Money', 7200, [line('p_riz5','Riz parfumé 5 kg',1,4000,3400), line('p_huile1','Huile végétale 1 L',1,1400,1150), line('p_lessive','Lessive en poudre 1 kg',1,1200,900), line('p_savon','Savon de ménage',2,300,200)]),
    sale('s_yesterday_3', 'VTE-1043', 1, 17, null, 'Espèces', 2750, [line('p_cafe','Café soluble 100 g',1,1250,950), line('p_sucre','Sucre en poudre 1 kg',1,800,650), line('p_pates','Pâtes spaghetti 500 g',1,500,350), line('p_eau','Eau minérale 1,5 L',1,400,250)]),
    sale('s_2d_1', 'VTE-1036', 2, 10, { name: 'Jean-Baptiste Ilboudo', phone: '78 20 66 14' }, 'Crédit', 3000, [line('p_riz5','Riz parfumé 5 kg',2,4000,3400), line('p_huile1','Huile végétale 1 L',1,1400,1150)]),
    sale('s_2d_2', 'VTE-1037', 2, 15, null, 'Moov Money', 9000, [line('p_riz5','Riz parfumé 5 kg',2,4000,3400), line('p_sucre','Sucre en poudre 1 kg',1,800,650), line('p_eau','Eau minérale 1,5 L',1,400,250)]),
    sale('s_3d_1', 'VTE-1030', 3, 9, null, 'Espèces', 17500, [line('p_riz25','Riz parfumé 25 kg',1,17500,15500)]),
    sale('s_3d_2', 'VTE-1031', 3, 16, null, 'Orange Money', 5650, [line('p_lait','Lait en poudre 400 g',2,2250,1850), line('p_the','Thé vert 250 g',1,1000,700), line('p_stylo','Stylo bleu',1,150,75)]),
    sale('s_4d_1', 'VTE-1024', 4, 11, { name: 'Rasmata Compaoré', phone: '70 55 90 31' }, 'Crédit', 0, [line('p_huile5','Huile végétale 5 L',1,6500,5400), line('p_riz5','Riz parfumé 5 kg',1,4000,3400)]),
    sale('s_4d_2', 'VTE-1025', 4, 18, null, 'Espèces', 4300, [line('p_lessive','Lessive en poudre 1 kg',2,1200,900), line('p_savon','Savon de ménage',3,300,200), line('p_piles','Piles AA — paquet de 4',1,900,600), line('p_eau','Eau minérale 1,5 L',1,400,250)]),
    sale('s_5d_1', 'VTE-1018', 5, 10, null, 'Espèces', 12000, [line('p_riz5','Riz parfumé 5 kg',2,4000,3400), line('p_huile1','Huile végétale 1 L',2,1400,1150), line('p_sucre','Sucre en poudre 1 kg',1,800,650), line('p_pates','Pâtes spaghetti 500 g',1,500,350), line('p_savon','Savon de ménage',1,300,200)]),
    sale('s_6d_1', 'VTE-1012', 6, 14, null, 'Orange Money', 9800, [line('p_huile5','Huile végétale 5 L',1,6500,5400), line('p_cafe','Café soluble 100 g',1,1250,950), line('p_lait','Lait en poudre 400 g',1,2250,1850)]),
    sale('s_8d_1', 'VTE-1005', 8, 12, null, 'Espèces', 21000, [line('p_riz25','Riz parfumé 25 kg',1,17500,15500), line('p_huile1','Huile végétale 1 L',2,1400,1150), line('p_sucre','Sucre en poudre 1 kg',1,800,650)]),
    sale('s_1d_extra', 'VTE-1044', 1, 19, null, 'Espèces', 24000, [line('p_riz25','Riz parfumé 25 kg',1,17500,15500), line('p_huile5','Huile végétale 5 L',1,6500,5400)]),
    sale('s_3d_extra', 'VTE-1032', 3, 19, null, 'Orange Money', 17500, [line('p_riz25','Riz parfumé 25 kg',1,17500,15500)]),
    sale('s_5d_extra', 'VTE-1019', 5, 19, null, 'Espèces', 13000, [line('p_huile5','Huile végétale 5 L',2,6500,5400)]),
    sale('s_10d_1', 'VTE-0996', 10, 16, null, 'Moov Money', 7600, [line('p_riz5','Riz parfumé 5 kg',1,4000,3400), line('p_lessive','Lessive en poudre 1 kg',2,1200,900), line('p_cahier','Cahier 200 pages',1,650,450), line('p_stylo','Stylo bleu',1,150,75), line('p_eau','Eau minérale 1,5 L',1,400,250)])
  ];

  const expenses = [
    expense('e_today_1', 0, 7, 'Transport pour récupérer la marchandise', 'Transport', 1500, 'Espèces', 'commerce'),
    expense('e_today_2', 0, 9, 'Recharge Orange Money', 'Téléphone', 1000, 'Orange Money', 'commerce'),
    expense('e_yesterday_1', 1, 18, 'Argent pris pour la maison', 'Retrait personnel', 3000, 'Espèces', 'personnel'),
    expense('e_2d_1', 2, 8, 'Achat de sacs et emballages', 'Fournitures', 3500, 'Espèces', 'commerce'),
    expense('e_3d_1', 3, 12, 'Électricité de la boutique', 'Électricité', 4500, 'Moov Money', 'commerce'),
    expense('e_5d_1', 5, 17, 'Location de la boutique — avance', 'Loyer', 10000, 'Espèces', 'commerce'),
    expense('e_7d_1', 7, 10, 'Réparation de la balance', 'Entretien', 3000, 'Espèces', 'commerce'),
    expense('e_9d_1', 9, 18, 'Argent pris pour la famille', 'Retrait personnel', 5000, 'Orange Money', 'personnel')
  ];

  const debts = [
    { id: 'd_moussa', saleId: 's_today_3', ref: 'VTE-1050', customerName: 'Moussa Sawadogo', customerPhone: '76 45 21 09', total: 17500, paid: 5000, balance: 12500, createdAt: daysAgo(0, 10, 20), dueAt: daysAgo(-6, 18, 0), note: 'Riz parfumé 25 kg' },
    { id: 'd_jean', saleId: 's_2d_1', ref: 'VTE-1036', customerName: 'Jean-Baptiste Ilboudo', customerPhone: '78 20 66 14', total: 9400, paid: 3000, balance: 6400, createdAt: daysAgo(2, 10, 14), dueAt: daysAgo(-4, 18, 0), note: 'Riz et huile' },
    { id: 'd_rasmata', saleId: 's_4d_1', ref: 'VTE-1024', customerName: 'Rasmata Compaoré', customerPhone: '70 55 90 31', total: 10500, paid: 0, balance: 10500, createdAt: daysAgo(4, 11, 28), dueAt: daysAgo(1, 18, 0), note: 'Huile 5 L et riz 5 kg' },
    { id: 'd_awa_old', saleId: '', ref: 'VTE-0987', customerName: 'Awa Ouédraogo', customerPhone: '70 12 34 56', total: 8000, paid: 5000, balance: 3000, createdAt: daysAgo(12, 15, 0), dueAt: daysAgo(2, 18, 0), note: 'Produits alimentaires' }
  ];

  window.SYA.initialData = function () {
    return {
      version: 1,
      shop: { name: 'Boutique Wend Panga', owner: 'Issouf', city: 'Koudougou', phone: '70 00 00 00' },
      products: structuredClone(products),
      sales: structuredClone(sales),
      expenses: structuredClone(expenses),
      cashClosings: [],
      debts: structuredClone(debts),
      nextSaleNumber: 1053
    };
  };
})();
