(function () {
  const paths = {
    home: '<path d="m3 10 9-7 9 7"/><path d="M5 9v11h14V9"/><path d="M9 20v-6h6v6"/>',
    cart: '<circle cx="9" cy="20" r="1.6"/><circle cx="18" cy="20" r="1.6"/><path d="M3 3h2l2.4 12.2a2 2 0 0 0 2 1.6h8.9a2 2 0 0 0 2-1.6L22 7H6"/>',
    package: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="m4 7.5 8 4.5 8-4.5"/><path d="M12 12v9"/>',
    wallet: '<path d="M4 7a2 2 0 0 1 2-2h12v3"/><path d="M4 7v11a2 2 0 0 0 2 2h14a1 1 0 0 0 1-1v-9a1 1 0 0 0-1-1H6a2 2 0 0 1-2-2Z"/><circle cx="16.5" cy="14.5" r="1" fill="currentColor" stroke="none"/>',
    chart: '<path d="M4 4v16h16"/><path d="m7 15 4-4 3 3 5-6"/><path d="M15 8h4v4"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/>',
    bell: '<path d="M18 9a6 6 0 1 0-12 0c0 6-2.5 7-2.5 7h17S18 15 18 9Z"/><path d="M10 20a2.2 2.2 0 0 0 4 0"/>',
    receipt: '<path d="M6 3h12v18l-2-1.4L14 21l-2-1.4L10 21l-2-1.4L6 21V3Z"/><path d="M9 8h6M9 12h6M9 16h4"/>',
    banknote: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 9h.01M18 15h.01"/>',
    smartphone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
    handshake: '<path d="m8 12-4.5-3.5L6 5l4 2h4l4-2 2.5 3.5L16 12"/><path d="m8 12 3.2 3.2a2 2 0 0 0 2.8 0L16 13.5"/><path d="m5.5 10.5 2 2M18.5 10.5l-2 2"/>',
    alert: '<path d="M12 3 2.8 19h18.4L12 3Z"/><path d="M12 9v4M12 17h.01"/>',
    store: '<path d="M4 10v10h16V10"/><path d="M3 6.5 5 3h14l2 3.5a3 3 0 0 1-6 1.5 3 3 0 0 1-6 0 3 3 0 0 1-6-1.5Z"/><path d="M9 20v-6h6v6"/>',
    expense: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/>',
    house: '<path d="m3 10 9-7 9 7"/><path d="M5 9v11h14V9"/><path d="M10 20v-5h4v5"/>',
    check: '<path d="m4.5 12.5 5 5L19.5 7"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 6a2 2 0 0 1 2-2Z"/>',
    message: '<path d="M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5Z"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01"/>',
    printer: '<path d="M7 8V3h10v5"/><rect x="4" y="8" width="16" height="8" rx="2"/><path d="M7 13h10v8H7z"/>',
    save: '<path d="M5 3h12l4 4v14H5z"/><path d="M8 3v6h8V3M8 21v-7h8v7"/>',
    play: '<path d="M8 5v14l11-7Z" fill="currentColor" stroke="none"/>',
    pause: '<path d="M8 5v14M16 5v14" stroke-width="3"/>',
    undo: '<path d="M9 7 4 12l5 5"/><path d="M4 12h9a7 7 0 0 1 0 14h-3"/>',
    bag: '<path d="M6 8h12l1 13H5L6 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/><path d="M9 13h6"/>',
    bottle: '<path d="M10 2.5h4M10.5 2.5v4L8 9v11a1.5 1.5 0 0 0 1.5 1.5h5A1.5 1.5 0 0 0 16 20V9l-2.5-2.5v-4"/><path d="M8 14h8"/>',
    jar: '<path d="M7 5h10M8 5v3l-1.5 2v9A1.5 1.5 0 0 0 8 20.5h8a1.5 1.5 0 0 0 1.5-1.5v-9L16 8V5"/><path d="M7 14h10"/>',
    cube: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>',
    cup: '<path d="M5 8h11v6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5V8Z"/><path d="M16 10h1.5a3.5 3.5 0 0 1 0 7H16"/><path d="M8 3.5c0 1-1 1.2-1 2.2M12 3.5c0 1-1 1.2-1 2.2"/>',
    droplet: '<path d="M12 3s6 6.6 6 11a6 6 0 0 1-12 0c0-4.4 6-11 6-11Z"/><path d="M9.5 14a2.5 2.5 0 0 0 2.5 2.5"/>',
    juice: '<path d="M7 8h10v13H7z"/><path d="m7 8 2-4h6l2 4"/><path d="m14 4 2-2"/><circle cx="12" cy="14" r="2.5"/>',
    soap: '<rect x="3" y="9" width="18" height="10" rx="4"/><path d="M8 14h8"/><circle cx="17" cy="5.5" r="1.7"/><circle cx="20" cy="8" r="1.2"/>',
    bubbles: '<circle cx="8" cy="15" r="4"/><circle cx="16" cy="10" r="5"/><circle cx="18.5" cy="18" r="2.5"/><path d="M14.5 7.5a2.5 2.5 0 0 1 2 2"/>',
    battery: '<rect x="3" y="8" width="16" height="8" rx="2"/><path d="M22 11v2"/><path d="m11 9.5-2.5 3h3L9 15.5"/>',
    notebook: '<path d="M6 3h13v18H6z"/><path d="M6 3a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2"/><path d="M9 8h6M9 12h6"/>',
    pen: '<path d="m15.5 4.5 4 4L9 19l-5 1 1-5L15.5 4.5Z"/><path d="m13.5 6.5 4 4"/>',
    bread: '<path d="M5 10a4 4 0 0 1 1-7.8A6 6 0 0 1 12 4a6 6 0 0 1 6-1.8A4 4 0 0 1 19 10v9H5v-9Z"/><path d="m9 8 1.5 2M13.5 8 15 10"/>',
    egg: '<path d="M12 3c3.5 0 7 6.2 7 11a7 7 0 0 1-14 0c0-4.8 3.5-11 7-11Z"/><circle cx="12" cy="14.5" r="2.5"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.9l-5.4 2.9 1.1-6.1L3.2 9.4l6.1-.8L12 3Z"/>',
    camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    sparkles: '<path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3Z"/><path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z"/>'
  };

  function icon(name, className = '') {
    const body = paths[name] || paths.package;
    return `<svg class="icon ${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;
  }

  window.SYA = window.SYA || {};
  window.SYA.icon = icon;
})();
