/* Mode Rumahku (Kamar & Meja Belajar Ilustrasi selaras gaya karakter)
 * Menggunakan 4 latar kamar ilustrasi 1024x576 WebP (assets/rooms/) + pajangan interaktif
 * dengan mode Pratinjau (Try-On) & dompet koin bersama AvatarStudio.
 */
window.RoomStudio = (function () {
  'use strict';

  const KEYS = {
    config: 'kdp_room_art_cfg_v1',
    owned: 'kdp_room_art_owned_v1'
  };

  const ROOM_THEMES = [
    {
      id: 'morning',
      label: 'Kamar Pagi Tropis',
      desc: 'Hangat & cerah untuk mulai belajar',
      price: 0,
      img: 'assets/rooms/room_morning.webp'
    },
    {
      id: 'garden',
      label: 'Kamar Taman Pastel',
      desc: 'Penuh bunga, tanaman, & akuarium',
      price: 90,
      img: 'assets/rooms/room_garden.webp'
    },
    {
      id: 'detective',
      label: 'Kamar Detektif',
      desc: 'Papan peta, globe, & meja baca',
      price: 140,
      img: 'assets/rooms/room_detective.webp'
    },
    {
      id: 'galaxy',
      label: 'Kamar Astronot',
      desc: 'Bintang, teropong, & lampu bulan',
      price: 180,
      img: 'assets/rooms/room_galaxy.webp'
    }
  ];

  const PROP_CATEGORIES = [
    { id: 'all', label: 'Semua (52)' },
    { id: 'alam', label: '🌿 Alam' },
    { id: 'mainan', label: '🎮 Mainan & Hobi' },
    { id: 'belajar', label: '📚 Belajar & Seni' },
    { id: 'fantasi', label: '✨ Fantasi & Luar Angkasa' },
    { id: 'nyaman', label: '🛋️ Nyaman & Unik' }
  ];

  // 52 pajangan unik & seru (tanpa kucing/anjing pajangan!) yang bisa dikoleksi & diletakkan di kamar
  const PROPS = [
    // 🌿 Alam (10)
    { id: 'plant', label: 'Pot Tanaman', cat: 'alam', icon: '🪴', price: 35, pos: 'left: 24%; bottom: 13%;' },
    { id: 'cactus', label: 'Kaktus Mini', cat: 'alam', icon: '🌵', price: 30, pos: 'right: 22%; bottom: 12%;' },
    { id: 'sunflower', label: 'Bunga Matahari', cat: 'alam', icon: '🌻', price: 35, pos: 'left: 33%; bottom: 18%;' },
    { id: 'tulip', label: 'Vas Tulip', cat: 'alam', icon: '🌷', price: 35, pos: 'right: 30%; bottom: 26%;' },
    { id: 'bonsai', label: 'Pohon Bonsai', cat: 'alam', icon: '🌳', price: 55, pos: 'left: 11%; bottom: 14%;' },
    { id: 'aquarium', label: 'Ikan Hias', cat: 'alam', icon: '🐠', price: 65, pos: 'left: 29%; bottom: 42%;' },
    { id: 'mushroom', label: 'Jamur Ajaib', cat: 'alam', icon: '🍄', price: 45, pos: 'right: 17%; bottom: 8%;' },
    { id: 'butterfly', label: 'Kupu-kupu Hias', cat: 'alam', icon: '🦋', price: 40, pos: 'left: 36%; bottom: 64%;' },
    { id: 'shell', label: 'Kerang Laut', cat: 'alam', icon: '🐚', price: 35, pos: 'right: 24%; bottom: 32%;' },
    { id: 'maple', label: 'Daun Musim Gugur', cat: 'alam', icon: '🍁', price: 30, pos: 'left: 18%; bottom: 62%;' },

    // 🎮 Mainan & Hobi (10)
    { id: 'bear', label: 'Boneka Beruang', cat: 'mainan', icon: '🧸', price: 55, pos: 'left: 16%; bottom: 26%;' },
    { id: 'robot_toy', label: 'Robot Mainan', cat: 'mainan', icon: '🤖', price: 70, pos: 'right: 33%; bottom: 12%;' },
    { id: 'guitar', label: 'Gitar Akustik', cat: 'mainan', icon: '🎸', price: 65, pos: 'left: 8%; bottom: 20%;' },
    { id: 'drum', label: 'Drum Mini', cat: 'mainan', icon: '🥁', price: 60, pos: 'right: 12%; bottom: 14%;' },
    { id: 'skate', label: 'Skateboard', cat: 'mainan', icon: '🛹', price: 55, pos: 'left: 28%; bottom: 6%;' },
    { id: 'basketball', label: 'Bola Basket', cat: 'mainan', icon: '🏀', price: 40, pos: 'right: 36%; bottom: 7%;' },
    { id: 'kite', label: 'Layang-layang', cat: 'mainan', icon: '🪁', price: 45, pos: 'right: 16%; bottom: 62%;' },
    { id: 'puzzle', label: 'Puzzle Kayu', cat: 'mainan', icon: '🧩', price: 35, pos: 'left: 36%; bottom: 10%;' },
    { id: 'chess', label: 'Pion Catur', cat: 'mainan', icon: '♟️', price: 45, pos: 'right: 19%; bottom: 28%;' },
    { id: 'gamepad', label: 'Stik Game', cat: 'mainan', icon: '🎮', price: 60, pos: 'left: 21%; bottom: 32%;' },

    // 📚 Belajar & Seni (10)
    { id: 'bag', label: 'Tas Detektif', cat: 'belajar', icon: '🎒', price: 50, pos: 'right: 27%; bottom: 14%;' },
    { id: 'trophy', label: 'Piala Emas', cat: 'belajar', icon: '🏆', price: 75, pos: 'right: 12%; bottom: 38%;' },
    { id: 'globe', label: 'Globe Dunia', cat: 'belajar', icon: '🌍', price: 60, pos: 'right: 18%; bottom: 44%;' },
    { id: 'microscope', label: 'Mikroskop', cat: 'belajar', icon: '🔬', price: 70, pos: 'left: 27%; bottom: 34%;' },
    { id: 'books', label: 'Tumpukan Buku', cat: 'belajar', icon: '📚', price: 40, pos: 'left: 14%; bottom: 38%;' },
    { id: 'telescope', label: 'Teleskop Bintang', cat: 'belajar', icon: '🔭', price: 85, pos: 'right: 9%; bottom: 24%;' },
    { id: 'palette', label: 'Palet Lukis', cat: 'belajar', icon: '🎨', price: 45, pos: 'left: 31%; bottom: 28%;' },
    { id: 'magnifier', label: 'Kaca Pembesar', cat: 'belajar', icon: '🔍', price: 40, pos: 'right: 34%; bottom: 34%;' },
    { id: 'compass', label: 'Kompas Emas', cat: 'belajar', icon: '🧭', price: 55, pos: 'left: 22%; bottom: 44%;' },
    { id: 'clock', label: 'Jam Meja Lucu', cat: 'belajar', icon: '⏰', price: 35, pos: 'right: 28%; bottom: 46%;' },

    // ✨ Fantasi & Luar Angkasa (12)
    { id: 'rocket', label: 'Roket Mainan', cat: 'fantasi', icon: '🚀', price: 85, pos: 'left: 39%; bottom: 16%;' },
    { id: 'moon_lamp', label: 'Lampu Bulan', cat: 'fantasi', icon: '🌙', price: 70, pos: 'right: 38%; bottom: 68%;' },
    { id: 'ufo', label: 'UFO Mini', cat: 'fantasi', icon: '🛸', price: 90, pos: 'left: 26%; bottom: 72%;' },
    { id: 'crystal', label: 'Kristal Ajaib', cat: 'fantasi', icon: '💎', price: 80, pos: 'right: 14%; bottom: 48%;' },
    { id: 'treasure', label: 'Peti Harta', cat: 'fantasi', icon: '🧰', price: 75, pos: 'left: 32%; bottom: 7%;' },
    { id: 'crown', label: 'Mahkota Emas', cat: 'fantasi', icon: '👑', price: 95, pos: 'right: 25%; bottom: 56%;' },
    { id: 'wand', label: 'Tongkat Bintang', cat: 'fantasi', icon: '🪄', price: 65, pos: 'left: 19%; bottom: 52%;' },
    { id: 'balloon', label: 'Balon Udara', cat: 'fantasi', icon: '🎈', price: 45, pos: 'left: 12%; bottom: 68%;' },
    { id: 'castle', label: 'Kastil Mini', cat: 'fantasi', icon: '🏰', price: 110, pos: 'right: 8%; bottom: 52%;' },
    { id: 'lantern', label: 'Lentera Hangat', cat: 'fantasi', icon: '🏮', price: 55, pos: 'right: 40%; bottom: 56%;' },
    { id: 'rainbow', label: 'Hiasan Pelangi', cat: 'fantasi', icon: '🌈', price: 75, pos: 'left: 39%; bottom: 74%;' },
    { id: 'comet', label: 'Bintang Jatuh', cat: 'fantasi', icon: '🌠', price: 85, pos: 'right: 22%; bottom: 74%;' },

    // 🛋️ Nyaman & Unik (10)
    { id: 'cloud_pillow', label: 'Bantal Awan', cat: 'nyaman', icon: '☁️', price: 40, pos: 'left: 12%; bottom: 32%;' },
    { id: 'donut', label: 'Donat Manis', cat: 'nyaman', icon: '🍩', price: 30, pos: 'right: 32%; bottom: 20%;' },
    { id: 'icecream', label: 'Es Krim Mini', cat: 'nyaman', icon: '🍦', price: 35, pos: 'left: 34%; bottom: 24%;' },
    { id: 'teapot', label: 'Teko Teh Hangat', cat: 'nyaman', icon: '🫖', price: 45, pos: 'right: 20%; bottom: 36%;' },
    { id: 'cake', label: 'Kue Ulang Tahun', cat: 'nyaman', icon: '🎂', price: 60, pos: 'left: 26%; bottom: 22%;' },
    { id: 'popcorn', label: 'Popcorn Bioskop', cat: 'nyaman', icon: '🍿', price: 35, pos: 'right: 26%; bottom: 20%;' },
    { id: 'radio', label: 'Radio Retro', cat: 'nyaman', icon: '📻', price: 55, pos: 'left: 9%; bottom: 44%;' },
    { id: 'lamp', label: 'Lampu Tidur', cat: 'nyaman', icon: '💡', price: 40, pos: 'right: 11%; bottom: 64%;' },
    { id: 'gift', label: 'Kotak Kado', cat: 'nyaman', icon: '🎁', price: 50, pos: 'right: 29%; bottom: 8%;' },
    { id: 'camera', label: 'Kamera Antik', cat: 'nyaman', icon: '📷', price: 65, pos: 'left: 29%; bottom: 48%;' }
  ];

  let activeTab = 'themes'; // 'themes' | 'props'
  let propCat = 'all';
  let previewThemeId = null;
  let previewPropId = null;

  function loadJSON(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage errors
    }
  }

  function getConfig() {
    const saved = loadJSON(KEYS.config, {});
    const theme = ROOM_THEMES.some((t) => t.id === saved.theme) ? saved.theme : 'morning';
    const activeProps = Array.isArray(saved.activeProps)
      ? saved.activeProps.filter((id) => PROPS.some((p) => p.id === id))
      : [];
    return { theme, activeProps };
  }

  function getOwned() {
    const saved = loadJSON(KEYS.owned, {});
    const themes = Array.from(new Set([
      ...ROOM_THEMES.filter((t) => t.price === 0).map((t) => t.id),
      ...(Array.isArray(saved.themes) ? saved.themes : [])
    ]));
    const props = Array.from(new Set(Array.isArray(saved.props) ? saved.props : []));
    return { themes, props };
  }

  function saveConfig(next) {
    saveJSON(KEYS.config, next);
  }

  function buyTheme(id) {
    const item = ROOM_THEMES.find((t) => t.id === id);
    if (!item) return { ok: false, reason: 'invalid' };
    const owned = getOwned();
    if (owned.themes.includes(id)) {
      const cfg = getConfig();
      saveConfig({ ...cfg, theme: id });
      return { ok: true, alreadyOwned: true, item };
    }
    if (!window.AvatarStudio) return { ok: false, reason: 'invalid' };
    const spend = window.AvatarStudio.spendCoins(item.price);
    if (!spend.ok) return { ok: false, reason: 'short', missing: spend.missing, item };
    owned.themes.push(id);
    saveJSON(KEYS.owned, owned);
    const cfg = getConfig();
    saveConfig({ ...cfg, theme: id });
    return { ok: true, bought: true, item };
  }

  function toggleOrBuyProp(id) {
    const item = PROPS.find((p) => p.id === id);
    if (!item) return { ok: false, reason: 'invalid' };
    const owned = getOwned();
    const cfg = getConfig();
    if (owned.props.includes(id)) {
      const has = cfg.activeProps.includes(id);
      const nextProps = has
        ? cfg.activeProps.filter((x) => x !== id)
        : [...cfg.activeProps, id];
      saveConfig({ ...cfg, activeProps: nextProps });
      return { ok: true, toggled: !has, item };
    }
    if (!window.AvatarStudio) return { ok: false, reason: 'invalid' };
    const spend = window.AvatarStudio.spendCoins(item.price);
    if (!spend.ok) return { ok: false, reason: 'short', missing: spend.missing, item };
    owned.props.push(id);
    saveJSON(KEYS.owned, owned);
    saveConfig({ ...cfg, activeProps: [...cfg.activeProps, id] });
    return { ok: true, bought: true, item };
  }

  function countOwnedTotal() {
    const owned = getOwned();
    return {
      owned: owned.themes.length + owned.props.length,
      total: ROOM_THEMES.length + PROPS.length
    };
  }

  function renderRoomView(container, hooks) {
    if (!container) return;
    const savedCfg = getConfig();
    const owned = getOwned();
    const displayThemeId = previewThemeId || savedCfg.theme;
    const theme = ROOM_THEMES.find((t) => t.id === displayThemeId) || ROOM_THEMES[0];
    const isPreviewingTheme = Boolean(previewThemeId && previewThemeId !== savedCfg.theme && !owned.themes.includes(previewThemeId));
    const previewProp = (previewPropId && !owned.props.includes(previewPropId))
      ? PROPS.find((p) => p.id === previewPropId) || null
      : null;
    const isPreviewingProp = Boolean(previewProp);
    const coins = window.AvatarStudio ? window.AvatarStudio.getCoinsInfo() : { balance: 0 };
    const counts = countOwnedTotal();
    const avatarHTML = window.AvatarStudio ? window.AvatarStudio.renderFullBodySVG(null, 200, false) : '';

    const shownPropIds = isPreviewingProp && !savedCfg.activeProps.includes(previewProp.id)
      ? [...savedCfg.activeProps, previewProp.id]
      : savedCfg.activeProps;
    const propsOverlayHTML = shownPropIds.map((pid) => {
      const p = PROPS.find((x) => x.id === pid);
      if (!p) return '';
      const isGhost = isPreviewingProp && pid === previewProp.id;
      const title = `${p.label}${isGhost ? ' (Pratinjau)' : ''}`;
      return `<span class="room-prop-sticker${isGhost ? ' is-preview-prop' : ''}" style="${p.pos}" title="${title}" aria-hidden="true">${p.icon}</span>`;
    }).join('');

    let previewBarHTML = '';
    if (isPreviewingProp) {
      const canBuy = coins.balance >= previewProp.price;
      previewBarHTML = `
        <div class="room-preview-bar">
          <span class="preview-pill-badge">👀 Pratinjau: ${previewProp.icon} ${previewProp.label}</span>
          ${canBuy ? `
            <button type="button" class="btn btn-clue btn-sm" data-room-action="buy-preview-prop">
              🪙 Beli &amp; Pasang (${previewProp.price} koin)
            </button>
          ` : `
            <span class="preview-short-note">Kurang ${previewProp.price - coins.balance} koin lagi</span>
          `}
          <button type="button" class="btn-link-reset" data-room-action="reset-preview">↩ Batal</button>
        </div>
      `;
    } else if (isPreviewingTheme) {
      const canBuy = coins.balance >= theme.price;
      previewBarHTML = `
        <div class="room-preview-bar">
          <span class="preview-pill-badge">👀 Pratinjau: ${theme.label}</span>
          ${canBuy ? `
            <button type="button" class="btn btn-clue btn-sm" data-room-action="buy-preview">
              🪙 Beli &amp; Pakai (${theme.price} koin)
            </button>
          ` : `
            <span class="preview-short-note">Kurang ${theme.price - coins.balance} koin lagi</span>
          `}
          <button type="button" class="btn-link-reset" data-room-action="reset-preview">↩ Kembali</button>
        </div>
      `;
    }

    let shopBodyHTML = '';
    if (activeTab === 'themes') {
      shopBodyHTML = `
        <p class="studio-sub">Klik kamar mana saja untuk <b>mencoba pratinjau langsung</b> bersama avatarmu!</p>
        <div class="room-themes-grid">
          ${ROOM_THEMES.map((t) => {
            const isOwn = owned.themes.includes(t.id);
            const isEq = savedCfg.theme === t.id;
            const isPrev = previewThemeId === t.id && !isOwn;
            const tag = isEq ? '✓ Dipakai' : isPrev ? '👀 Dicoba' : isOwn ? (t.price === 0 ? 'Gratis' : 'Pakai') : `🪙 ${t.price}`;
            return `
              <button type="button" class="room-theme-card ${isEq ? 'is-equipped' : ''} ${isPrev ? 'is-previewing' : ''} ${!isOwn ? 'is-locked' : ''}"
                      data-room-theme="${t.id}">
                <img class="room-theme-thumb" src="${t.img}" alt="${t.label}" loading="lazy">
                <span class="shop-card-name">${t.label}</span>
                <span class="room-theme-desc">${t.desc}</span>
                <span class="shop-card-tag ${!isOwn && !isPrev ? 'is-price' : ''}">${tag}</span>
              </button>
            `;
          }).join('')}
        </div>
      `;
    } else {
      const shownProps = propCat === 'all' ? PROPS : PROPS.filter((p) => p.cat === propCat);
      shopBodyHTML = `
        <p class="studio-sub">Klik pajangan mana saja untuk <b>pratinjau langsung</b> di dalam kamar sebelum membeli!</p>
        <div class="cat-filter-row" role="group" aria-label="Filter kategori pajangan">
          ${PROP_CATEGORIES.map((c) => `
            <button type="button" class="cat-filter-pill ${propCat === c.id ? 'is-active' : ''}" data-prop-filter="${c.id}">
              ${c.label}
            </button>
          `).join('')}
        </div>
        <div class="shop-grid room-shop-grid">
          ${shownProps.map((p) => {
            const isOwn = owned.props.includes(p.id);
            const isOn = savedCfg.activeProps.includes(p.id);
            const isPrev = previewPropId === p.id && !isOwn;
            const tag = isOn ? '✓ Terpasang' : isPrev ? '👀 Dicoba' : isOwn ? 'Pasang' : `🪙 ${p.price}`;
            return `
              <button type="button" class="shop-card ${isOn ? 'is-equipped' : ''} ${isPrev ? 'is-previewing' : ''} ${!isOwn ? 'is-locked' : ''}"
                      data-room-prop="${p.id}">
                <span class="shop-icon">${p.icon}</span>
                <span class="shop-card-name">${p.label}</span>
                <span class="shop-card-tag ${!isOwn && !isPrev ? 'is-price' : ''}">${tag}</span>
              </button>
            `;
          }).join('')}
        </div>
      `;
    }

    container.innerHTML = `
      <div class="room-header-bar">
        <span class="studio-coins-pill">🪙 ${coins.balance} Koin Belanja</span>
        <span class="room-collection-pill">🏡 Koleksi: ${counts.owned} / ${counts.total}</span>
        <button type="button" class="btn btn-secondary btn-sm" data-room-action="open-avatar">
          🎨 Edit Avatar
        </button>
      </div>

      <div class="room-stage room-stage-art">
        <img class="room-art-img" src="${theme.img}" alt="${theme.label}" draggable="false">
        ${propsOverlayHTML}
        <div class="room-avatar-overlay room-avatar-grounded">
          ${avatarHTML}
        </div>
      </div>

      ${previewBarHTML}
      <p id="room-msg" class="studio-msg" aria-live="polite"></p>

      <div class="room-shop-card">
        <div class="studio-tabs" role="tablist" aria-label="Kategori dekorasi rumah">
          <button type="button" class="studio-tab ${activeTab === 'themes' ? 'is-active' : ''}" data-room-tab="themes">
            🏡 Tema Kamar
          </button>
          <button type="button" class="studio-tab ${activeTab === 'props' ? 'is-active' : ''}" data-room-tab="props">
            ✨ Pajangan Kamar (52)
          </button>
        </div>
        ${shopBodyHTML}
      </div>
    `;

    const avatarBtn = container.querySelector('[data-room-action="open-avatar"]');
    if (avatarBtn && hooks && hooks.onOpenAvatar) {
      avatarBtn.addEventListener('click', hooks.onOpenAvatar);
    }

    const resetBtn = container.querySelector('[data-room-action="reset-preview"]');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        previewThemeId = null;
        previewPropId = null;
        renderRoomView(container, hooks);
      });
    }

    const buyPrevBtn = container.querySelector('[data-room-action="buy-preview"]');
    if (buyPrevBtn && previewThemeId) {
      buyPrevBtn.addEventListener('click', () => {
        const res = buyTheme(previewThemeId);
        if (res.ok) {
          previewThemeId = null;
          if (hooks && hooks.onUpdate) hooks.onUpdate(res.bought ? 'buy' : 'tap');
          renderRoomView(container, hooks);
          const msgEl = container.querySelector('#room-msg');
          if (msgEl && res.bought) msgEl.textContent = `🎉 Yeay! "${res.item.label}" sudah terpasang!`;
        }
      });
    }

    const buyPrevPropBtn = container.querySelector('[data-room-action="buy-preview-prop"]');
    if (buyPrevPropBtn && previewPropId) {
      buyPrevPropBtn.addEventListener('click', () => {
        const res = toggleOrBuyProp(previewPropId);
        if (res.ok) {
          previewPropId = null;
          if (hooks && hooks.onUpdate) hooks.onUpdate(res.bought ? 'buy' : 'tap');
          renderRoomView(container, hooks);
          const msgEl = container.querySelector('#room-msg');
          if (msgEl && res.bought) msgEl.textContent = `🎉 Yeay! "${res.item.label}" sudah dibeli & dipasang di kamar!`;
        } else if (res.reason === 'short') {
          if (hooks && hooks.onUpdate) hooks.onUpdate('wrong');
          const msgEl = container.querySelector('#room-msg');
          if (msgEl) msgEl.textContent = `🪙 Kurang ${res.missing} koin lagi untuk "${res.item.label}".`;
        }
      });
    }

    container.querySelectorAll('[data-prop-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        propCat = btn.dataset.propFilter;
        if (hooks && hooks.onUpdate) hooks.onUpdate('tap');
        renderRoomView(container, hooks);
      });
    });

    container.querySelectorAll('[data-room-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.roomTab;
        previewThemeId = null;
        previewPropId = null;
        renderRoomView(container, hooks);
      });
    });

    container.querySelectorAll('[data-room-theme]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tid = btn.dataset.roomTheme;
        previewPropId = null;
        if (owned.themes.includes(tid)) {
          previewThemeId = null;
          buyTheme(tid);
          if (hooks && hooks.onUpdate) hooks.onUpdate('tap');
          renderRoomView(container, hooks);
        } else {
          // Pratinjau langsung kamar yang belum dibeli!
          previewThemeId = tid;
          if (hooks && hooks.onUpdate) hooks.onUpdate('tap');
          renderRoomView(container, hooks);
        }
      });
    });

    container.querySelectorAll('[data-room-prop]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pid = btn.dataset.roomProp;
        previewThemeId = null;
        if (owned.props.includes(pid)) {
          previewPropId = null;
          toggleOrBuyProp(pid);
          if (hooks && hooks.onUpdate) hooks.onUpdate('tap');
          renderRoomView(container, hooks);
        } else {
          // Pratinjau langsung pajangan yang belum dibeli (tidak memotong koin sebelum klik Beli!)
          previewPropId = pid;
          if (hooks && hooks.onUpdate) hooks.onUpdate('tap');
          renderRoomView(container, hooks);
        }
      });
    });
  }

  return {
    ROOM_THEMES,
    PROPS,
    getConfig,
    getOwned,
    buyTheme,
    toggleOrBuyProp,
    countOwnedTotal,
    renderRoomView
  };
})();
