(function () {
  const { money, esc } = window.SYA.utils;
  const icon = window.SYA.icon;
  let sceneIndex = 0;
  let playing = false;
  let timer = null;
  let audio = null;
  let music = null;
  const effects = {};

  function scenes() {
    const { state, metrics } = window.SYA.store;
    const m = metrics();
    const shop = state.shop.name;
    return [
      {
        id: 'problem', label: 'Le problème', title: 'Où est passé l’argent ?',
        text: 'Commerçant, écoute bien ! Tu vends toute la journée, mais le soir, où est passé l’argent ? Stock fini, dettes oubliées, dépenses mélangées... Les comptes nous échappent !',
        audio: 'assets/audio/01-probleme.mp3', visual: visualProblem()
      },
      {
        id: 'solution', label: 'La solution', title: 'SYA arrive dans ta boutique !',
        text: 'C’est exactement pour ça que SYA arrive dans ta boutique ! Simple, rapide, et fait pour ton quotidien. Regarde bien !',
        audio: 'assets/audio/02-solution.mp3', visual: visualWelcome(shop, m)
      },
      {
        id: 'home', label: 'Accueil', title: 'Tout est clair, en un coup d’œil',
        text: 'Dès le matin, tu vois l’argent reçu, les ventes, les dettes et les produits presque finis. Tout est clair, en un coup d’œil !',
        audio: 'assets/audio/03-accueil.mp3', visual: visualHome(m)
      },
      {
        id: 'sell', label: 'Vendre', title: 'Vendre vite, sans te tromper',
        text: 'Pour vendre, touche la photo du produit ou tes favoris. Espèces, Orange Money, Moov Money ou crédit : SYA calcule tout et prépare le reçu !',
        audio: 'assets/audio/04-vendre.mp3', visual: visualSell()
      },
      {
        id: 'stock', label: 'Stock', title: 'Plus de rupture surprise',
        text: 'Photographie tes produits, suis ton stock et reçois la liste à racheter avant la rupture. Tu peux l’envoyer au fournisseur par WhatsApp !',
        audio: 'assets/audio/05-stock.mp3', visual: visualStock(state.products)
      },
      {
        id: 'money', label: 'Argent', title: 'Chaque franc à sa place',
        text: 'Le soir, SYA te dit combien doit contenir ta caisse. Dépenses, retraits et dettes restent séparés et faciles à retrouver !',
        audio: 'assets/audio/06-argent.mp3', visual: visualMoney(m)
      },
      {
        id: 'month', label: 'Mon mois', title: 'Ce que ton commerce rapporte vraiment',
        text: 'À la fin du mois, tu sais ce que tu as vendu, ce que tu as dépensé, et surtout ce que ton commerce t’a vraiment rapporté !',
        audio: 'assets/audio/07-mois.mp3', visual: visualMonth(m)
      },
      {
        id: 'end', label: 'À toi de jouer', title: 'Prêt à mettre ton commerce en ordre ?',
        text: 'Alors, prêt à mettre ton commerce en ordre ? Commence ta première vente avec SYA. Bon commerce à toi !',
        audio: 'assets/audio/08-commencer.mp3', visual: visualEnd(m)
      }
    ];
  }

  function miniCard(label, value, iconName, tone = '') {
    return `<div class="welcome-mini ${tone}"><span>${icon(iconName)}</span><small>${esc(label)}</small><strong>${esc(value)}</strong></div>`;
  }
  function visualProblem() {
    return `<div class="welcome-screen welcome-screen--problem">
      <div class="welcome-screen__title">Le soir, les questions commencent...</div>
      <div class="problem-grid">
        <div class="problem-card"><span>${icon('wallet')}</span><strong>Où est l’argent ?</strong><small>Ventes et dépenses mélangées</small><b>?</b></div>
        <div class="problem-card"><span>${icon('package')}</span><strong>Le stock est fini !</strong><small>Le client repart sans acheter</small><b>!</b></div>
        <div class="problem-card"><span>${icon('handshake')}</span><strong>Qui me doit encore ?</strong><small>Dettes oubliées dans le cahier</small><b>?</b></div>
        <div class="problem-card"><span>${icon('notebook')}</span><strong>Les comptes sont flous</strong><small>On travaille, mais on ne voit pas le gain</small><b>!</b></div>
      </div>
      <div class="problem-banner">Il faut une solution simple, faite pour le commerçant.</div>
    </div>`;
  }
  function visualWelcome(shop, m) {
    return `<div class="welcome-screen">
      <div class="welcome-screen__head"><img class="welcome-logo" src="assets/img/logo-mark.svg" alt="Logo SYA"><div><strong>SYA</strong><small>${esc(shop)}</small></div><span class="pill">Aujourd’hui</span></div>
      <div class="welcome-mini-grid">${miniCard('Argent reçu', money(m.todayReceived), 'banknote')}${miniCard('Ventes du jour', money(m.todayTotal), 'receipt')}</div>
      <div class="welcome-line"><span>${icon('package')}</span><div><strong>Stock suivi automatiquement</strong><small>Chaque vente met les quantités à jour</small></div></div>
      <div class="welcome-line"><span>${icon('handshake')}</span><div><strong>Dettes clients gardées au propre</strong><small>Qui doit, combien, et depuis quand</small></div></div>
    </div>`;
  }
  function visualHome(m) {
    return `<div class="welcome-screen">
      <div class="welcome-screen__title">Bonjour, voici ta journée</div>
      <div class="welcome-mini-grid">${miniCard('Reçu aujourd’hui', money(m.todayReceived), 'banknote')}${miniCard('À récupérer', money(m.debtTotal), 'handshake', 'orange')}</div>
      <div class="welcome-progress"><div><span>Ventes du jour</span><strong>${money(m.todayTotal)}</strong></div><i><b style="width:72%"></b></i></div>
      <div class="welcome-alert">${icon('alert')}<div><strong>${m.lowStock.length} produit${m.lowStock.length > 1 ? 's' : ''} presque fini${m.lowStock.length > 1 ? 's' : ''}</strong><small>Prépare les prochains achats</small></div></div>
    </div>`;
  }
  function visualSell() {
    const rows = [['assets/img/products/riz-5kg.jpg', 'Riz parfumé 5 kg', '4 000 F'], ['assets/img/products/huile-1l.jpg', 'Huile végétale 1 L', '1 400 F'], ['assets/img/products/sucre-1kg.jpg', 'Sucre 1 kg', '800 F']];
    return `<div class="welcome-screen">
      <div class="welcome-screen__title">Vendre vite avec tes favoris</div><div class="welcome-favorite"><span>${icon('star')}</span><strong>Tes produits rapides sont toujours devant</strong></div>
      ${rows.map(([image, name, price]) => `<div class="welcome-product"><span class="welcome-product__photo"><img src="${image}" alt=""></span><strong>${name}</strong><b>${price}</b></div>`).join('')}
      <div class="welcome-payments"><span class="active">${icon('banknote')} Espèces</span><span class="orange">${icon('smartphone')} Orange Money</span><span class="blue">${icon('smartphone')} Moov Money</span></div>
      <div class="welcome-total"><span>À payer</span><strong>6 200 F</strong></div>
    </div>`;
  }
  function visualStock(products) {
    const shown = [...products].sort((a, b) => (a.stock - a.lowAt) - (b.stock - b.lowAt)).slice(0, 4);
    return `<div class="welcome-screen">
      <div class="welcome-screen__title">Mon stock</div>
      ${shown.map((product) => `<div class="welcome-stock"><span class="welcome-product__photo">${product.image ? `<img src="${esc(product.image)}" alt="">` : icon(product.icon)}</span><div><strong>${esc(product.name)}</strong><i><b style="width:${Math.min(100, Math.max(8, product.stock * 2))}%"></b></i></div><b>${product.stock}</b></div>`).join('')}
      <div class="welcome-alert">${icon('message')}<div><strong>Liste de réassort prête</strong><small>À envoyer au fournisseur par WhatsApp</small></div></div>
    </div>`;
  }
  function visualMoney(m) {
    const debt = m.openDebts[0];
    return `<div class="welcome-screen">
      <div class="welcome-screen__title">Argent, dettes et caisse du soir</div><div class="welcome-cash"><span>Clôture de caisse</span><strong>SYA attend 48 500 F</strong><small>Compte les espèces et vois immédiatement l’écart.</small></div>
      ${debt ? `<div class="welcome-debt"><span>${icon('handshake')}</span><div><strong>${esc(debt.customerName)}</strong><small>Doit encore ${money(debt.balance)}</small></div><b>${icon('message')}</b></div>` : ''}
      <div class="welcome-line"><span>${icon('phone')}</span><div><strong>Relance douce du client</strong><small>Appel ou WhatsApp en un toucher</small></div></div>
    </div>`;
  }
  function visualMonth(m) {
    const result = m.monthMargin - m.monthBusinessExpenses;
    return `<div class="welcome-screen">
      <div class="welcome-screen__title">Mon mois, simplement</div>
      <div class="welcome-result"><small>Résultat du commerce</small><strong>${money(result)}</strong><span>Ventes − achats − dépenses</span></div>
      <div class="welcome-bars">${[42, 58, 48, 76, 64, 92, 70].map((height, index) => `<i class="${index === 5 ? 'active' : ''}" style="height:${height}%"></i>`).join('')}</div>
      <div class="welcome-line"><span>${icon('chart')}</span><div><strong>Les produits qui rapportent le plus</strong><small>Pour acheter plus juste</small></div></div>
    </div>`;
  }
  function visualEnd(m) {
    return `<div class="welcome-screen welcome-screen--end">
      <span class="welcome-end-icon">${icon('check')}</span>
      <div class="welcome-screen__title">Prêt à commencer ?</div>
      <p>Une vente, une dépense, un stock à jour : SYA garde le fil pour toi.</p>
      <div class="welcome-mini-grid">${miniCard('Reçu aujourd’hui', money(m.todayReceived), 'banknote')}${miniCard('Stock en boutique', money(m.stockValue), 'package')}</div>
    </div>`;
  }

  function character() {
    return `
    <svg class="presenter" viewBox="0 0 360 430" role="img" aria-label="Commerçant en boubou et chapeau qui présente SYA">
      <ellipse cx="180" cy="405" rx="112" ry="16" fill="rgba(7,61,47,.16)"/>
      <g class="presenter__body">
        <path d="M92 402c7-92 22-154 48-188 12-16 26-24 40-24s28 8 40 24c26 34 41 96 48 188Z" fill="#0b5d46"/>
        <path d="M112 402c6-78 18-137 38-174l30 30 30-30c20 37 32 96 38 174Z" fill="#fff7e8"/>
        <path d="M150 228l30 30 30-30-12-22h-36Z" fill="#f59e0b"/>
        <path d="M180 258v144" stroke="#0b5d46" stroke-width="5" stroke-linecap="round"/>
        <path d="M128 330h104M122 362h116" stroke="#f59e0b" stroke-width="7" stroke-linecap="round" opacity=".85"/>
        <circle cx="180" cy="292" r="6" fill="#0b5d46"/><circle cx="180" cy="322" r="6" fill="#0b5d46"/>
        <path d="M104 252c-34 22-54 58-58 96l42 10c7-30 20-54 38-72Z" fill="#083f31"/>
        <path d="M46 348c-4 18 5 31 20 34 14 3 25-7 27-22l-5-12Z" fill="#7c4a2d"/>
        <g class="presenter__arm">
          <path d="M256 252c38 14 63 42 78 78l-39 18c-12-28-29-49-51-64Z" fill="#083f31"/>
          <path d="M334 330c10 15 8 31-5 39-12 8-27 2-34-12l1-13Z" fill="#7c4a2d"/>
          <path d="M326 337l24-18" stroke="#7c4a2d" stroke-width="13" stroke-linecap="round"/>
        </g>
      </g>
      <g class="presenter__head">
        <path d="M146 190c0 24 14 40 34 40s34-16 34-40v-42h-68Z" fill="#7c4a2d"/>
        <path d="M140 150c-12 2-18 12-15 24 3 13 14 20 24 17M220 150c12 2 18 12 15 24-3 13-14 20-24 17" fill="#7c4a2d"/>
        <path d="M150 202c7 17 17 26 30 26s23-9 30-26c-8 5-18 8-30 8s-22-3-30-8Z" fill="#2b211c"/>
        <ellipse class="presenter__eye" cx="162" cy="166" rx="4.5" ry="6" fill="#201713"/>
        <ellipse class="presenter__eye" cx="198" cy="166" rx="4.5" ry="6" fill="#201713"/>
        <path d="M151 151c7-4 15-4 22 0M187 151c7-4 15-4 22 0" stroke="#2b211c" stroke-width="5" stroke-linecap="round"/>
        <path d="M180 168v17c0 4-3 6-7 6" fill="none" stroke="#5d3620" stroke-width="4" stroke-linecap="round"/>
        <ellipse class="presenter__mouth" cx="180" cy="204" rx="11" ry="4" fill="#4a2118"/>
        <path d="M104 116c12-42 42-66 76-66s64 24 76 66c-24 12-50 18-76 18s-52-6-76-18Z" fill="#f59e0b"/>
        <path d="M126 88c16-24 34-36 54-36s38 12 54 36c-18 8-36 12-54 12s-36-4-54-12Z" fill="#fff7e8"/>
        <path d="M104 116c24 12 50 18 76 18s52-6 76-18l8 16c-26 13-54 20-84 20s-58-7-84-20Z" fill="#0b5d46"/>
        <circle cx="180" cy="70" r="10" fill="#0b5d46"/><circle cx="180" cy="70" r="4" fill="#fff7e8"/>
      </g>
    </svg>`;
  }

  function playerHtml() {
    const all = scenes();
    const scene = all[sceneIndex];
    return `
      <div class="welcome-player ${playing ? 'is-playing' : ''}" id="welcomePlayer">
        <div class="welcome-stage scene-${scene.id}">
          <div class="welcome-character">
            <span class="welcome-float float-one">${icon(scene.id === 'problem' ? 'alert' : scene.id === 'sell' ? 'cart' : scene.id === 'stock' ? 'package' : scene.id === 'money' ? 'wallet' : scene.id === 'month' ? 'chart' : 'sparkles')}</span>
            <span class="welcome-float float-two">${icon(scene.id === 'problem' ? 'notebook' : 'check')}</span>
            <div class="welcome-bubble"><span>${esc(scene.label)}</span><strong>${esc(scene.title)}</strong></div>
            ${character()}
          </div>
          <div class="welcome-visual">${scene.visual}</div>
        </div>
        <div class="welcome-subtitle" aria-live="polite">${esc(scene.text)}</div>
        <div class="welcome-progressbar"><i id="welcomeProgressBar" style="width:${(sceneIndex / all.length) * 100}%"></i></div>
        <div class="welcome-controls">
          <button class="btn btn-outline small-btn" data-welcome="prev" type="button" ${sceneIndex === 0 ? 'disabled' : ''}>Précédent</button>
          <button class="btn btn-primary welcome-play" data-welcome="toggle" type="button">${icon(playing ? 'pause' : 'play')} ${playing ? 'Pause' : sceneIndex === 0 ? 'Écouter la présentation' : 'Continuer'}</button>
          <button class="btn btn-outline small-btn" data-welcome="next" type="button">${sceneIndex === all.length - 1 ? 'Terminer' : 'Suivant'}</button>
        </div>
        <div class="welcome-dots">${all.map((item, index) => `<button class="${index === sceneIndex ? 'active' : ''}" data-welcome="scene" data-index="${index}" type="button" aria-label="${esc(item.label)}"></button>`).join('')}</div>
        <p class="welcome-note">Présentation courte, environ une minute. Voix, musique et effets sont intégrés à l’application.</p>
      </div>`;
  }

  function renderPlayer() {
    const root = document.querySelector('#welcomeRoot');
    if (root) root.innerHTML = playerHtml();
  }
  function stopTimer() { if (timer) clearTimeout(timer); timer = null; }
  function ensureAudio() {
    if (!audio) {
      audio = new Audio();
      audio.preload = 'auto';
      audio.addEventListener('ended', () => { if (playing) advance(); });
      audio.addEventListener('timeupdate', updateProgress);
      audio.addEventListener('error', () => {
        if (!playing) return;
        const scene = scenes()[sceneIndex];
        timer = setTimeout(advance, Math.max(4500, scene.text.split(/\s+/).length * 360));
      });
    }
    return audio;
  }
  function updateProgress() {
    const bar = document.querySelector('#welcomeProgressBar');
    if (!bar || !audio || !audio.duration) return;
    const total = scenes().length;
    const withinScene = Math.min(1, audio.currentTime / audio.duration);
    bar.style.width = `${((sceneIndex + withinScene) / total) * 100}%`;
  }
  function ensureMusic() {
    if (!music) {
      music = new Audio('assets/audio/musique-presentation.mp3');
      music.loop = true;
      music.preload = 'auto';
      music.volume = 0.16;
    }
    return music;
  }
  function playEffect(name, volume = 0.5) {
    try {
      if (!effects[name]) {
        effects[name] = new Audio(`assets/audio/effet-${name}.mp3`);
        effects[name].preload = 'auto';
      }
      effects[name].volume = volume;
      effects[name].currentTime = 0;
      effects[name].play().catch(() => {});
    } catch (_) {}
  }
  function stopSpeech() {
    stopTimer();
    if (audio) { audio.pause(); }
    if (music) { music.pause(); }
  }
  function speakCurrent() {
    stopTimer();
    if (!playing) return;
    const scene = scenes()[sceneIndex];
    const player = ensureAudio();
    const target = new URL(scene.audio, window.location.href).href;
    if (player.src !== target) {
      player.src = scene.audio;
      player.load();
    }
    player.currentTime = 0;
    const background = ensureMusic();
    if (background.paused) background.play().catch(() => {});
    playEffect(sceneIndex === 0 ? 'pop' : sceneIndex === scenes().length - 1 ? 'reussite' : 'transition', sceneIndex === 0 ? 0.42 : 0.34);
    const promise = player.play();
    if (promise) promise.catch(() => {
      const note = document.querySelector('.welcome-note');
      if (note) note.textContent = 'Touche encore le bouton lecture pour lancer la voix.';
      playing = false;
      renderPlayer();
    });
  }
  function advance() {
    const total = scenes().length;
    if (sceneIndex >= total - 1) {
      playing = false;
      stopSpeech();
      renderPlayer();
      return;
    }
    sceneIndex += 1;
    renderPlayer();
    speakCurrent();
  }
  function open() {
    sceneIndex = 0;
    playing = false;
    stopSpeech();
    window.SYA.ui.openModal('Bienvenue dans SYA', 'Une courte présentation pour découvrir ton commerce en ordre.',
      '<div id="welcomeRoot"></div>',
      '<button class="btn btn-outline" data-welcome="close" type="button">Passer</button><button class="btn btn-primary" data-welcome="start-selling" type="button">Commencer à vendre</button>');
    renderPlayer();
    const player = ensureAudio();
    player.src = scenes()[0].audio;
    player.load();
    setTimeout(() => {
      const modal = document.querySelector('.modal');
      if (modal) modal.scrollTop = 0;
      document.querySelector('.modal .close-btn')?.focus({ preventScroll: true });
    }, 90);
  }
  function close() {
    playing = false;
    stopSpeech();
    localStorage.setItem('sya-welcome-seen', '1');
    window.SYA.ui.closeModal();
  }
  function handle(action, target) {
    if (action === 'toggle') {
      if (playing) {
        playing = false;
        stopTimer();
        if (audio) audio.pause();
        if (music) music.pause();
        renderPlayer();
      } else {
        playing = true;
        renderPlayer();
        if (audio && audio.src && audio.currentTime > 0 && !audio.ended) {
          ensureMusic().play().catch(() => {});
          audio.play().catch(() => { playing = false; renderPlayer(); });
        } else {
          speakCurrent();
        }
      }
    }
    if (action === 'next') {
      const wasPlaying = playing;
      stopSpeech();
      if (sceneIndex >= scenes().length - 1) { close(); return; }
      sceneIndex += 1; renderPlayer();
      if (wasPlaying) speakCurrent();
    }
    if (action === 'prev') {
      const wasPlaying = playing;
      stopSpeech();
      sceneIndex = Math.max(0, sceneIndex - 1); renderPlayer();
      if (wasPlaying) speakCurrent();
    }
    if (action === 'scene') {
      const wasPlaying = playing;
      stopSpeech();
      sceneIndex = Number(target.dataset.index) || 0; renderPlayer();
      if (wasPlaying) speakCurrent();
    }
    if (action === 'close') close();
    if (action === 'start-selling') {
      close();
      document.querySelector('.side-nav [data-view="sell"], .bottom-nav [data-view="sell"]')?.click();
    }
  }

  document.addEventListener('click', (event) => {
    const target = event.target.closest('[data-welcome]');
    if (target) handle(target.dataset.welcome, target);
    if (event.target.closest('[data-action="close-modal"], [data-action="backdrop"]') && document.querySelector('#welcomePlayer')) {
      playing = false; stopSpeech(); localStorage.setItem('sya-welcome-seen', '1');
    }
  });

  window.SYA.welcome = { open, close, character };
})();
