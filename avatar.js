/* Studio Avatar Mix-and-Match Full-Body & Toko Koin — Kumon & Detektif Pintar
 * Setiap bagian (Rambut + Warna, Baju + Warna, Celana/Rok, Sepatu, Teman, Latar)
 * adalah layer ilustrasi transparan terpisah (480x720 WebP) dari gambar referensi!
 */
window.AvatarStudio = (function () {
  'use strict';

  const KEYS = {
    config: 'kdp_avatar_mix_cfg_v1',
    owned: 'kdp_avatar_mix_owned_v1',
    coinsEarned: 'kdp_coins_earned_v1',
    coinsSpent: 'kdp_coins_spent_v1',
    onboarded: 'kdp_onboarded_v1'
  };

  const DEFAULT_CONFIG = {
    body: 'girl',
    hair: 'girl_bob',
    hairColor: 'brown',
    hijabColor: 'brown',
    top: 'girl_tee',
    topColor: 'orange',
    hoodieColor: 'blue',
    bottom: 'girl_jeans',
    shoes: 'sneakers_orange',
    skin: 'natural',
    pet: 'none',
    bg: 'cream'
  };

  const BODY_DEFAULTS = {
    girl: { hair: 'girl_bob', top: 'girl_tee', topColor: 'orange', bottom: 'girl_jeans', shoes: 'sneakers_orange' },
    boy: { hair: 'boy_short', top: 'boy_tee', topColor: 'blue', bottom: 'boy_cream_shorts', shoes: 'sneakers_blue' }
  };

  const BODY_TYPES = [
    { id: 'girl', label: 'Perempuan', icon: '👧' },
    { id: 'boy', label: 'Laki-laki', icon: '👦' }
  ];

  const HAIR_COLORS = [
    { id: 'brown', label: 'Cokelat', hex: '#5C3A21' },
    { id: 'black', label: 'Hitam', hex: '#1F2937' },
    { id: 'blonde', label: 'Pirang', hex: '#D9A441' },
    { id: 'caramel', label: 'Karamel', hex: '#B46A32' },
    { id: 'ginger', label: 'Jingga', hex: '#C2410C' },
    { id: 'pink', label: 'Pink', hex: '#EC4899' },
    { id: 'purple', label: 'Ungu', hex: '#7C3AED' },
    { id: 'blue', label: 'Biru', hex: '#2563EB' },
    { id: 'mint', label: 'Tosca', hex: '#14B8A6' },
    { id: 'silver', label: 'Perak', hex: '#94A3B8' }
  ];

  const HIJAB_COLORS = [
    { id: 'brown', label: 'Krem', hex: '#E5D3B3' },
    { id: 'pink', label: 'Pink', hex: '#F9A8D4' },
    { id: 'blue', label: 'Biru', hex: '#93C5FD' },
    { id: 'mint', label: 'Mint', hex: '#86EFAC' },
    { id: 'purple', label: 'Lavender', hex: '#C4B5FD' },
    { id: 'yellow', label: 'Kuning', hex: '#FDE68A' }
  ];

  const TEE_COLORS = [
    { id: 'orange', label: 'Jingga', hex: '#F97316' },
    { id: 'green', label: 'Hijau', hex: '#22C55E' },
    { id: 'teal', label: 'Tosca', hex: '#14B8A6' },
    { id: 'blue', label: 'Biru', hex: '#38BDF8' },
    { id: 'red', label: 'Merah', hex: '#EF4444' },
    { id: 'yellow', label: 'Kuning', hex: '#FACC15' },
    { id: 'purple', label: 'Ungu', hex: '#8B5CF6' },
    { id: 'pink', label: 'Pink', hex: '#EC4899' },
    { id: 'cream', label: 'Krem', hex: '#F5E6CC' },
    { id: 'charcoal', label: 'Hitam', hex: '#334155' }
  ];

  const HOODIE_COLORS = [
    { id: 'blue', label: 'Biru', hex: '#38BDF8' },
    { id: 'red', label: 'Merah', hex: '#EF4444' },
    { id: 'green', label: 'Hijau', hex: '#22C55E' },
    { id: 'orange', label: 'Jingga', hex: '#F97316' },
    { id: 'purple', label: 'Ungu', hex: '#8B5CF6' },
    { id: 'charcoal', label: 'Abu Gelap', hex: '#334155' }
  ];

  const SKIN_TONES = [
    { id: 'fair', label: 'Cerah', hex: '#FBE0C6', filter: 'brightness(1.06) saturate(0.95)' },
    { id: 'natural', label: 'Asli', hex: '#F2C59B', filter: 'none' },
    { id: 'warm', label: 'Hangat', hex: '#E6AE7B', filter: 'brightness(0.95) saturate(1.08)' },
    { id: 'tan', label: 'Sawo', hex: '#CE8C5C', filter: 'brightness(0.88) saturate(1.12)' }
  ];

  const HAIRS = {
    girl: [
      { id: 'girl_bob', label: 'Bob Manis', price: 0, recolorable: true },
      { id: 'girl_pigtails', label: 'Kuncir Dua', price: 45, recolorable: true },
      { id: 'girl_ponytail', label: 'Kuncir Tinggi', price: 65, recolorable: true },
      { id: 'girl_hijab', label: 'Hijab Pastel', price: 80, recolorable: true, palette: 'hijab' }
    ],
    boy: [
      { id: 'boy_short', label: 'Pendek Rapi', price: 0, recolorable: true },
      { id: 'boy_parted', label: 'Belah Rapi', price: 40, recolorable: true },
      { id: 'boy_cap', label: 'Topi Bisbol', price: 60, recolorable: true },
      { id: 'boy_flatcap', label: 'Topi Detektif', price: 70, recolorable: true },
      { id: 'boy_messy', label: 'Jambul Keren', price: 80, recolorable: true }
    ]
  };

  const TOPS = {
    girl: [
      { id: 'girl_tee', label: 'Kaos Polos', price: 0, recolorable: true, palette: 'tee' },
      { id: 'girl_tee_stripe', label: 'Kaos Garis', price: 35, recolorable: false },
      { id: 'girl_detective', label: 'Rompi Cokelat', price: 60, recolorable: false },
      { id: 'girl_detective_navy', label: 'Rompi Navy', price: 70, recolorable: false },
      { id: 'girl_detective_sage', label: 'Rompi Sage', price: 75, recolorable: false },
      { id: 'girl_batik', label: 'Tunik Batik', price: 110, recolorable: false },
      { id: 'girl_batik_maroon', label: 'Batik Marun', price: 120, recolorable: false },
      { id: 'girl_batik_indigo', label: 'Batik Indigo', price: 125, recolorable: false },
      { id: 'girl_astro', label: 'Astronot Putih', price: 150, recolorable: false },
      { id: 'girl_astro_pink', label: 'Astronot Pink', price: 165, recolorable: false }
    ],
    boy: [
      { id: 'boy_tee', label: 'Kaos Polos', price: 0, recolorable: true, palette: 'tee' },
      { id: 'boy_tee_stripe', label: 'Kaos Garis', price: 35, recolorable: false },
      { id: 'boy_hoodie', label: 'Jaket Hoodie', price: 65, recolorable: true, palette: 'hoodie' },
      { id: 'boy_detective', label: 'Rompi Cokelat', price: 60, recolorable: false },
      { id: 'boy_detective_navy', label: 'Rompi Navy', price: 70, recolorable: false },
      { id: 'boy_detective_green', label: 'Rompi Hijau', price: 75, recolorable: false },
      { id: 'boy_batik', label: 'Kemeja Batik', price: 110, recolorable: false },
      { id: 'boy_batik_emerald', label: 'Batik Zamrud', price: 120, recolorable: false },
      { id: 'boy_batik_indigo', label: 'Batik Indigo', price: 125, recolorable: false },
      { id: 'boy_hero', label: 'Pahlawan Biru', price: 160, recolorable: false },
      { id: 'boy_hero_gold', label: 'Pahlawan Hitam', price: 185, recolorable: false }
    ]
  };

  const BOTTOMS = {
    girl: [
      { id: 'girl_jeans', label: 'Jeans Pendek', price: 0 },
      { id: 'girl_jeans_black', label: 'Pendek Hitam', price: 35 },
      { id: 'girl_jeans_pink', label: 'Pendek Pink', price: 40 },
      { id: 'girl_cream_long', label: 'Batik & Krem', price: 50 },
      { id: 'girl_long_jeans', label: 'Jeans Panjang', price: 55 },
      { id: 'girl_long_navy', label: 'Panjang Navy', price: 55 },
      { id: 'girl_long_olive', label: 'Panjang Zaitun', price: 60 },
      { id: 'girl_long_pink', label: 'Panjang Pink', price: 60 },
      { id: 'girl_skirt', label: 'Rok Cokelat', price: 65 },
      { id: 'girl_skirt_navy', label: 'Rok Navy', price: 70 },
      { id: 'girl_skirt_maroon', label: 'Rok Marun', price: 75 },
      { id: 'girl_astro', label: 'Astronot Putih', price: 120 }
    ],
    boy: [
      { id: 'boy_cream_shorts', label: 'Pendek Krem', price: 0 },
      { id: 'boy_shorts_navy', label: 'Pendek Navy', price: 35 },
      { id: 'boy_shorts_olive', label: 'Pendek Zaitun', price: 40 },
      { id: 'boy_jogger', label: 'Jogger Sporty', price: 55 },
      { id: 'boy_navy', label: 'Panjang Navy', price: 55 },
      { id: 'boy_jeans_blue', label: 'Jeans Biru', price: 60 },
      { id: 'boy_pants_charcoal', label: 'Abu Gelap', price: 60 },
      { id: 'boy_cargo', label: 'Kargo Cokelat', price: 70 },
      { id: 'boy_cargo_green', label: 'Kargo Hijau', price: 75 },
      { id: 'boy_hero', label: 'Pahlawan Biru', price: 130 },
      { id: 'boy_hero_dark', label: 'Pahlawan Hitam', price: 145 }
    ]
  };

  const SHOES = [
    { id: 'sneakers_orange', label: 'Sneakers Jingga', price: 0 },
    { id: 'sneakers_blue', label: 'Sneakers Biru', price: 0 },
    { id: 'sneakers_green', label: 'Sneakers Hijau', price: 35 },
    { id: 'sneakers_red', label: 'Sneakers Merah', price: 40 },
    { id: 'sneakers_pink', label: 'Sneakers Pink', price: 40 },
    { id: 'sneakers_purple', label: 'Sneakers Ungu', price: 45 },
    { id: 'sneakers_yellow', label: 'Sneakers Kuning', price: 45 },
    { id: 'school_black', label: 'Sepatu Sekolah', price: 45 },
    { id: 'boots_brown', label: 'Bot Cokelat', price: 70 },
    { id: 'boots_maroon', label: 'Bot Marun', price: 75 },
    { id: 'boots_navy', label: 'Bot Navy', price: 75 },
    { id: 'boots_astro', label: 'Bot Astronot', price: 110 },
    { id: 'boots_hero', label: 'Bot Pahlawan', price: 120 },
    { id: 'boots_hero_gold', label: 'Bot Emas', price: 135 }
  ];

  const PETS = [
    { id: 'none', label: 'Tanpa Teman', price: 0, icon: '—', img: null, heightRatio: 0 },
    { id: 'kitten', label: 'Anak Kucing', price: 80, icon: '🐱', img: 'assets/pets/kitten.webp', heightRatio: 0.42 },
    { id: 'puppy', label: 'Anak Anjing', price: 80, icon: '🐶', img: 'assets/pets/puppy.webp', heightRatio: 0.44 },
    { id: 'owl', label: 'Burung Hantu', price: 110, icon: '🦉', img: 'assets/pets/owl.webp', heightRatio: 0.42 },
    { id: 'bunny', label: 'Kelinci Putih', price: 120, icon: '🐰', img: 'assets/pets/bunny.webp', heightRatio: 0.46 },
    { id: 'fox', label: 'Rubah Kecil', price: 140, icon: '🦊', img: 'assets/pets/fox.webp', heightRatio: 0.48 },
    { id: 'panda', label: 'Panda Mini', price: 160, icon: '🐼', img: 'assets/pets/panda.webp', heightRatio: 0.50 },
    { id: 'pony', label: 'Kuda Poni Kecil', price: 180, icon: '🐴', img: 'assets/pets/pony.webp', heightRatio: 0.58 },
    { id: 'rhino', label: 'Badak Kecil', price: 200, icon: '🦏', img: 'assets/pets/rhino.webp', heightRatio: 0.54 },
    { id: 'dragon', label: 'Naga Mungil', price: 220, icon: '🐉', img: 'assets/pets/dragon.webp', heightRatio: 0.52 },
    { id: 'robot', label: 'Robot Pintar', price: 240, icon: '🤖', img: 'assets/pets/robot.webp', heightRatio: 0.50 },
    { id: 'wukong', label: 'Monyet Sun Go Kong', price: 260, icon: '🐒', img: 'assets/pets/wukong.webp', heightRatio: 0.60 }
  ];

  const BACKGROUNDS = [
    { id: 'cream', label: 'Krem Hangat', price: 0, c1: '#FFF8F0', c2: '#FFEDD5' },
    { id: 'sky', label: 'Biru Awan', price: 0, c1: '#E0F2FE', c2: '#BAE6FD' },
    { id: 'mint', label: 'Hijau Taman', price: 0, c1: '#DCFCE7', c2: '#BBF7D0' },
    { id: 'lemon', label: 'Kuning Ceria', price: 40, c1: '#FEF9C3', c2: '#FDE68A' },
    { id: 'sunset', label: 'Langit Senja', price: 50, c1: '#FECACA', c2: '#FDE68A' },
    { id: 'bamboo', label: 'Hutan Bambu', price: 70, c1: '#BBF7D0', c2: '#6EE7B7' },
    { id: 'ocean', label: 'Laut Biru', price: 85, c1: '#BAE6FD', c2: '#60A5FA' },
    { id: 'rainbow', label: 'Pelangi Pastel', price: 100, c1: '#FBCFE8', c2: '#BFDBFE' },
    { id: 'garden', label: 'Taman Bunga', price: 120, c1: '#FCE7F3', c2: '#DCFCE7' },
    { id: 'space', label: 'Luar Angkasa', price: 150, c1: '#1E1B4B', c2: '#4338CA' }
  ];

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

  function hasOnboarded() {
    return Boolean(loadJSON(KEYS.onboarded, false));
  }

  function markOnboarded() {
    saveJSON(KEYS.onboarded, true);
  }

  function getCatalog() {
    return window.OUTFIT_CATALOG || { CATEGORIES: [], SETS: [], byId: () => null, byCategory: () => [] };
  }

  function isCatId(id) {
    return typeof id === 'string' && id.startsWith('cat:');
  }

  function catSetFromId(id) {
    return isCatId(id) ? getCatalog().byId(id.slice(4)) : null;
  }

  function catHairFromId(id) {
    return isCatId(id) && getCatalog().hairById ? getCatalog().hairById(id.slice(4)) : null;
  }

  function getConfig() {
    const saved = loadJSON(KEYS.config, {});
    const body = saved.body === 'boy' ? 'boy' : 'girl';
    const d = BODY_DEFAULTS[body];
    const validHair = (id) => (isCatId(id) && Boolean(catHairFromId(id))) || HAIRS[body].some((x) => x.id === id);
    const validTop = (id) => (isCatId(id) && Boolean(catSetFromId(id))) || TOPS[body].some((x) => x.id === id);
    const validBot = (id) => (isCatId(id) && Boolean(catSetFromId(id))) || BOTTOMS[body].some((x) => x.id === id);
    const validShoe = (id) => (isCatId(id) && Boolean(catSetFromId(id))) || SHOES.some((x) => x.id === id);
    return {
      body,
      hair: validHair(saved.hair) ? saved.hair : d.hair,
      hairColor: HAIR_COLORS.some((x) => x.id === saved.hairColor) ? saved.hairColor : 'brown',
      hijabColor: HIJAB_COLORS.some((x) => x.id === saved.hijabColor) ? saved.hijabColor : 'brown',
      top: validTop(saved.top) ? saved.top : d.top,
      topColor: TEE_COLORS.some((x) => x.id === saved.topColor) ? saved.topColor : d.topColor,
      hoodieColor: HOODIE_COLORS.some((x) => x.id === saved.hoodieColor) ? saved.hoodieColor : 'blue',
      bottom: validBot(saved.bottom) ? saved.bottom : d.bottom,
      shoes: validShoe(saved.shoes) ? saved.shoes : d.shoes,
      skin: SKIN_TONES.some((x) => x.id === saved.skin) ? saved.skin : 'natural',
      pet: PETS.some((x) => x.id === saved.pet) ? saved.pet : 'none',
      bg: BACKGROUNDS.some((x) => x.id === saved.bg) ? saved.bg : 'cream'
    };
  }

  function setConfig(partial) {
    const next = { ...getConfig(), ...partial };
    saveJSON(KEYS.config, next);
    return next;
  }

  function getOwnedMap() {
    const saved = loadJSON(KEYS.owned, {});
    const mergeFree = (list, key) => Array.from(new Set([
      ...list.filter((x) => x.price === 0).map((x) => x.id),
      ...(Array.isArray(saved[key]) ? saved[key] : [])
    ]));
    return {
      hair: mergeFree([...HAIRS.girl, ...HAIRS.boy], 'hair'),
      top: mergeFree([...TOPS.girl, ...TOPS.boy], 'top'),
      bottom: mergeFree([...BOTTOMS.girl, ...BOTTOMS.boy], 'bottom'),
      shoes: mergeFree(SHOES, 'shoes'),
      pet: mergeFree(PETS, 'pet'),
      bg: mergeFree(BACKGROUNDS, 'bg'),
      sets: Array.isArray(saved.sets) ? Array.from(new Set(saved.sets)) : []
    };
  }

  function isOwned(slot, itemId) {
    const map = getOwnedMap();
    if (slot === 'sets') return Boolean(map.sets && map.sets.includes(itemId));
    return Boolean(map[slot] && map[slot].includes(itemId));
  }

  function listForSlot(slot, body) {
    if (slot === 'hair') return HAIRS[body] || HAIRS.girl;
    if (slot === 'top') return TOPS[body] || TOPS.girl;
    if (slot === 'bottom') return BOTTOMS[body] || BOTTOMS.girl;
    if (slot === 'shoes') return SHOES;
    if (slot === 'pet') return PETS;
    if (slot === 'bg') return BACKGROUNDS;
    return [];
  }

  function findItemPrice(slot, itemId, body) {
    if (slot === 'sets') {
      const s = getCatalog().byId(itemId);
      return s ? s.price : 0;
    }
    if (isCatId(itemId)) {
      if (slot === 'hair') {
        const h = catHairFromId(itemId);
        return h ? h.price : 0;
      }
      const s = catSetFromId(itemId);
      if (!s) return 0;
      if (slot === 'top') return s.topPrice;
      if (slot === 'bottom') return s.botPrice;
      if (slot === 'shoes') return s.shoePrice;
    }
    const found = listForSlot(slot, body).find((x) => x.id === itemId);
    return found ? found.price : 0;
  }

  function findItemLabel(slot, itemId, body) {
    if (slot === 'sets') {
      const s = getCatalog().byId(itemId);
      return s ? `Set ${s.label}` : itemId;
    }
    if (isCatId(itemId)) {
      if (slot === 'hair') {
        const h = catHairFromId(itemId);
        return h ? `Rambut ${h.label}` : itemId;
      }
      const s = catSetFromId(itemId);
      if (!s) return itemId;
      const part = slot === 'top' ? 'Atasan' : slot === 'bottom' ? 'Bawahan' : 'Sepatu';
      return `${part} ${s.label}`;
    }
    const found = listForSlot(slot, body).find((x) => x.id === itemId);
    return found ? found.label : itemId;
  }

  function getCoinsInfo() {
    const earned = Number(loadJSON(KEYS.coinsEarned, 0)) || 0;
    const spent = Number(loadJSON(KEYS.coinsSpent, 0)) || 0;
    return { earned, spent, balance: Math.max(0, earned - spent) };
  }

  function awardCoins(amount) {
    const add = Math.max(0, Math.round(Number(amount) || 0));
    saveJSON(KEYS.coinsEarned, (Number(loadJSON(KEYS.coinsEarned, 0)) || 0) + add);
    return getCoinsInfo();
  }

  function spendCoins(amount) {
    const cost = Math.max(0, Math.round(Number(amount) || 0));
    const coins = getCoinsInfo();
    if (coins.balance < cost) {
      return { ok: false, missing: cost - coins.balance, balance: coins.balance };
    }
    saveJSON(KEYS.coinsSpent, coins.spent + cost);
    return { ok: true, balance: coins.balance - cost };
  }

  function buyItem(slot, itemId, bodyArg) {
    const body = bodyArg || getConfig().body;
    const price = findItemPrice(slot, itemId, body);
    const label = findItemLabel(slot, itemId, body);
    if (!label) return { ok: false, reason: 'invalid' };
    if (isOwned(slot, itemId)) {
      if (slot === 'sets') {
        const cid = `cat:${itemId}`;
        setConfig({ top: cid, bottom: cid, shoes: cid });
      } else {
        setConfig({ [slot]: itemId });
      }
      return { ok: true, alreadyOwned: true, item: { id: itemId, label, price } };
    }
    const spend = spendCoins(price);
    if (!spend.ok) {
      return { ok: false, reason: 'short', missing: spend.missing, item: { id: itemId, label, price } };
    }
    const owned = getOwnedMap();
    if (slot === 'sets') {
      const cid = `cat:${itemId}`;
      owned.sets.push(itemId);
      if (!owned.top.includes(cid)) owned.top.push(cid);
      if (!owned.bottom.includes(cid)) owned.bottom.push(cid);
      if (!owned.shoes.includes(cid)) owned.shoes.push(cid);
      saveJSON(KEYS.owned, owned);
      setConfig({ top: cid, bottom: cid, shoes: cid });
    } else {
      owned[slot].push(itemId);
      saveJSON(KEYS.owned, owned);
      setConfig({ [slot]: itemId });
    }
    return { ok: true, bought: true, item: { id: itemId, label, price }, balance: spend.balance };
  }

  // Buy a bundle of locked mix-and-match preview items at a fair adjusted price (-15% if >= 2 pieces!)
  function buyBundle(itemsList, totalPrice, patchCfg) {
    const spend = spendCoins(totalPrice);
    if (!spend.ok) {
      return { ok: false, reason: 'short', missing: spend.missing };
    }
    const owned = getOwnedMap();
    itemsList.forEach(({ slot, id }) => {
      if (slot === 'sets') {
        const cid = `cat:${id}`;
        if (!owned.sets.includes(id)) owned.sets.push(id);
        if (!owned.top.includes(cid)) owned.top.push(cid);
        if (!owned.bottom.includes(cid)) owned.bottom.push(cid);
        if (!owned.shoes.includes(cid)) owned.shoes.push(cid);
      } else if (owned[slot] && !owned[slot].includes(id)) {
        owned[slot].push(id);
      }
    });
    saveJSON(KEYS.owned, owned);
    setConfig(patchCfg);
    return { ok: true, bought: true, balance: spend.balance };
  }

  // ==================== LAYER PATH RESOLVER ====================
  function layerPathsForConfig(cfg) {
    const catHair = catHairFromId(cfg.hair);
    let headPath;
    if (catHair) {
      headPath = catHair.img;
    } else {
      const hairObj = (HAIRS[cfg.body] || HAIRS.girl).find((h) => h.id === cfg.hair) || HAIRS[cfg.body][0];
      if (hairObj.palette === 'hijab') {
        headPath = `assets/avatar/mix/head/${hairObj.id}_${cfg.hijabColor || 'brown'}.webp`;
      } else if (hairObj.recolorable) {
        headPath = `assets/avatar/mix/head/${hairObj.id}_${cfg.hairColor}.webp`;
      } else {
        headPath = `assets/avatar/mix/head/${hairObj.id}_brown.webp`;
      }
    }

    const topSet = catSetFromId(cfg.top);
    const botSet = catSetFromId(cfg.bottom);
    const shoeSet = catSetFromId(cfg.shoes);
    const isFullSameSet = Boolean(topSet && botSet && shoeSet && topSet.id === botSet.id && topSet.id === shoeSet.id);
    const usesCatalog = Boolean(topSet || botSet || shoeSet);

    let topPath;
    if (topSet) {
      topPath = topSet.img;
    } else {
      const topObj = (TOPS[cfg.body] || TOPS.girl).find((t) => t.id === cfg.top) || TOPS[cfg.body][0];
      if (topObj.palette === 'hoodie') topPath = `assets/avatar/mix/top/${topObj.id}_${cfg.hoodieColor || 'blue'}.webp`;
      else if (topObj.recolorable) topPath = `assets/avatar/mix/top/${topObj.id}_${cfg.topColor}.webp`;
      else topPath = `assets/avatar/mix/top/${topObj.id}.webp`;
    }

    const bottomPath = botSet ? botSet.img : `assets/avatar/mix/bottom/${cfg.bottom}.webp`;
    const shoesPath = shoeSet ? shoeSet.img : `assets/avatar/mix/shoes/${cfg.shoes}.webp`;
    const hideBase = isFullSameSet && Boolean(topSet.hideBase);
    return {
      headPath, topPath, bottomPath, shoesPath,
      headIsCat: Boolean(catHair),
      topIsCat: Boolean(topSet),
      botIsCat: Boolean(botSet),
      shoeIsCat: Boolean(shoeSet),
      isFullSameSet,
      usesCatalog,
      hideBase
    };
  }

  // Head-and-shoulders crop (Header button & Coupon card)
  function renderSVG(cfgInput, size = 40) {
    const cfg = { ...DEFAULT_CONFIG, ...(cfgInput || getConfig()) };
    const L = layerPathsForConfig(cfg);
    const skin = SKIN_TONES.find((s) => s.id === cfg.skin) || SKIN_TONES[1];
    const bg = BACKGROUNDS.find((b) => b.id === cfg.bg) || BACKGROUNDS[0];
    const pet = PETS.find((p) => p.id === cfg.pet) || PETS[0];
    const filterStyle = skin.filter !== 'none' ? `filter:${skin.filter};` : '';
    const petHTML = pet.id !== 'none'
      ? (pet.img
        ? `<img class="avatar-pet-mini avatar-pet-mini-img" src="${pet.img}" alt="" aria-hidden="true" draggable="false">`
        : `<span class="avatar-pet-mini" aria-hidden="true">${pet.icon}</span>`)
      : '';
    const headHTML = L.headIsCat
      ? `<img class="avatar-crop-img" src="assets/avatar/base/${cfg.body}.webp" alt="" style="${filterStyle}" draggable="false">
         <img class="avatar-crop-img" src="${L.headPath}" alt="Avatar detektif" draggable="false">`
      : `<img class="avatar-crop-img" src="${L.headPath}" alt="Avatar detektif" style="${filterStyle}" draggable="false">`;
    return `
      <span class="avatar-crop-wrap" style="width:${size}px;height:${size}px;background:linear-gradient(135deg,${bg.c1},${bg.c2});">
        ${headHTML}
        ${petHTML}
      </span>
    `;
  }

  // Full-body stacked mix-and-match sprite + standing companion beside the character!
  function renderFullBodySVG(cfgInput, height = 268, withBackground = true) {
    const cfg = { ...DEFAULT_CONFIG, ...(cfgInput || getConfig()) };
    const L = layerPathsForConfig(cfg);
    const skin = SKIN_TONES.find((s) => s.id === cfg.skin) || SKIN_TONES[1];
    const bg = BACKGROUNDS.find((b) => b.id === cfg.bg) || BACKGROUNDS[0];
    const pet = PETS.find((p) => p.id === cfg.pet) || PETS[0];
    const filterStyle = skin.filter !== 'none' ? `filter:${skin.filter};` : '';
    const hasPet = pet.id !== 'none' && Boolean(pet.img);

    const bgStyle = withBackground
      ? `background:linear-gradient(180deg,${bg.c1},${bg.c2});border:4px solid #FFFFFF;border-radius:24px;box-shadow:0 8px 20px rgba(91,52,32,0.14);`
      : '';

    const petHTML = hasPet
      ? `
        <span class="avatar-companion-slot" data-pet-id="${pet.id}" style="height:${Math.round((pet.heightRatio || 0.46) * 100)}%;" title="Klik untuk mendengar suara ${pet.label}!">
          <span class="avatar-companion-shadow" aria-hidden="true"></span>
          <img class="avatar-companion-img" src="${pet.img}" alt="Teman ${pet.label}" draggable="false">
          <span class="talk-bubble pet-bubble" aria-hidden="true"></span>
        </span>
      `
      : '';

    let outfitLayersHTML;
    if (L.isFullSameSet) {
      outfitLayersHTML = `
        <img class="avatar-layer-img" src="${L.topPath}" alt="" draggable="false">
      `;
    } else {
      const botCls = L.botIsCat ? 'avatar-layer-img cat-clip-bottom' : 'avatar-layer-img';
      const shoeCls = L.shoeIsCat ? 'avatar-layer-img cat-clip-shoes' : 'avatar-layer-img';
      const topCls = L.topIsCat ? 'avatar-layer-img cat-clip-top' : 'avatar-layer-img';
      outfitLayersHTML = `
        <img class="${botCls}" src="${L.bottomPath}" alt="" draggable="false">
        <img class="${shoeCls}" src="${L.shoesPath}" alt="" draggable="false">
        <img class="${topCls}" src="${L.topPath}" alt="" draggable="false">
      `;
    }

    const headLayersHTML = L.headIsCat
      ? `<img class="avatar-layer-img head-clip-only" src="assets/avatar/base/${cfg.body}.webp" alt="" draggable="false">
         <img class="avatar-layer-img" src="${L.headPath}" alt="Rambut detektif" draggable="false">`
      : `<img class="avatar-layer-img" src="${L.headPath}" alt="Karakter detektif" draggable="false">`;

    const faceAnimHTML = `
      <span class="face-lid face-lid-l" aria-hidden="true"></span>
      <span class="face-lid face-lid-r" aria-hidden="true"></span>
      <span class="face-mouth" aria-hidden="true"></span>
    `;

    return `
      <span class="avatar-full-wrap ${withBackground ? 'with-bg' : ''} ${hasPet ? 'has-companion' : ''}" style="height:${height}px;${bgStyle}">
        <span class="avatar-person-slot" title="Klik untuk menyapa!">
          <span class="avatar-person-shadow" aria-hidden="true"></span>
          <span class="avatar-layer-stack" style="${filterStyle}">
            ${outfitLayersHTML}
            ${headLayersHTML}
            ${faceAnimHTML}
          </span>
          <span class="talk-bubble char-bubble" aria-hidden="true"></span>
        </span>
        ${petHTML}
      </span>
    `;
  }

  // ==================== INTERACTIVE MIX-AND-MATCH STUDIO ====================
  let studioTab = 'sets'; // 'sets' | 'hair' | 'top' | 'bottom' | 'shoes' | 'pet' | 'bg'
  let catalogCat = 'all';
  let hairCat = 'all';
  let previewDraft = null;
  let previewSelected = null; // single item OR bundle { isBundle, items, rawTotal, totalPrice, patch, label }

  function clearPreview() {
    previewDraft = null;
    previewSelected = null;
  }

  function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function buildCatalogCatPills(activeCat) {
    const cats = getCatalog().CATEGORIES || [];
    return `
      <div class="cat-filter-row" role="group" aria-label="Filter kategori pakaian">
        ${cats.map((c) => `
          <button type="button" class="cat-filter-pill ${activeCat === c.id ? 'is-active' : ''}" data-cat-filter="${c.id}">
            ${c.label}
          </button>
        `).join('')}
      </div>
    `;
  }

  function buildCatalogPiecesHTML(slot, body, savedCfg) {
    const sets = getCatalog().byCategory(catalogCat);
    const clipCls = slot === 'top' ? 'thumb-cat-top' : slot === 'bottom' ? 'thumb-cat-bottom' : 'thumb-cat-shoes';
    const partLabel = slot === 'top' ? 'Atasan' : slot === 'bottom' ? 'Bawahan' : 'Sepatu';
    const priceKey = slot === 'top' ? 'topPrice' : slot === 'bottom' ? 'botPrice' : 'shoePrice';
    return `
      <div class="cat-pieces-section">
        <p class="studio-sub" style="margin-top:0.9rem">
          <b>🛍️ ${partLabel} dari 100 Set (Bisa Dipilih Terpisah!)</b>
        </p>
        ${buildCatalogCatPills(catalogCat)}
        <div class="shop-grid cat-grid">
          ${sets.map((s) => {
            const cid = `cat:${s.id}`;
            const owned = isOwned(slot, cid);
            const equipped = savedCfg[slot] === cid;
            const isPrev = previewSelected && !previewSelected.isBundle && previewSelected.slot === slot && previewSelected.id === cid;
            const tag = equipped ? '✓ Dipakai' : isPrev ? '👀 Dicoba' : owned ? 'Pakai' : `🪙 ${s[priceKey]}`;
            return `
              <button type="button" class="shop-card cat-card ${equipped ? 'is-equipped' : ''} ${isPrev ? 'is-previewing' : ''} ${!owned ? 'is-locked' : ''}"
                      data-shop-slot="${slot}" data-shop-id="${cid}">
                <span class="layer-thumb-box ${clipCls}"><img src="${s.img}" alt="${partLabel} ${s.label}" loading="lazy" draggable="false"></span>
                <span class="shop-card-name">${s.label}</span>
                <span class="shop-card-tag ${!owned && !isPrev ? 'is-price' : ''}">${tag}</span>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderStudio(root, hooks) {
    if (!root) return;
    const savedCfg = getConfig();
    const cfg = previewDraft ? { ...savedCfg, ...previewDraft } : savedCfg;
    const coins = getCoinsInfo();
    const nameVal = (hooks && hooks.getName ? hooks.getName() : '') || '';
    const isOnboarding = Boolean(hooks && hooks.onboarding);

    const tabs = [
      { id: 'sets', label: '✨ Set (100)' },
      { id: 'hair', label: '💇 Rambut' },
      { id: 'top', label: '👕 Baju' },
      { id: 'bottom', label: '👖 Celana/Rok' },
      { id: 'shoes', label: '👟 Sepatu' },
      { id: 'pet', label: '🐾 Teman' },
      { id: 'bg', label: '🌈 Latar' }
    ];

    const bodySwitchHTML = `
      <div class="shop-grid" style="grid-template-columns:repeat(2,minmax(0,1fr));margin-bottom:0.75rem">
        ${BODY_TYPES.map((b) => `
          <button type="button" class="shop-card compact-card ${cfg.body === b.id ? 'is-equipped' : ''}" data-cfg-body="${b.id}">
            <span>${b.icon} <b>${b.label}</b></span>
          </button>
        `).join('')}
      </div>
    `;

    let bodyHTML = '';
    if (studioTab === 'sets') {
      const sets = getCatalog().byCategory(catalogCat);
      bodyHTML = `
        ${bodySwitchHTML}
        <p class="studio-sub">Pilih <b>1 Set Lengkap &amp; Matching</b> (<b>hemat ~25%!</b> Otomatis membuka Atasan, Bawahan &amp; Sepatunya untuk Mix &amp; Match!):</p>
        ${buildCatalogCatPills(catalogCat)}
        <div class="shop-grid cat-grid">
          ${sets.map((s) => {
            const cid = `cat:${s.id}`;
            const owned = isOwned('sets', s.id) || (isOwned('top', cid) && isOwned('bottom', cid) && isOwned('shoes', cid));
            const equipped = savedCfg.top === cid && savedCfg.bottom === cid && savedCfg.shoes === cid;
            const isPrev = previewSelected && !previewSelected.isBundle && previewSelected.slot === 'sets' && previewSelected.id === s.id;
            const sumParts = s.topPrice + s.botPrice + s.shoePrice;
            const tag = equipped ? '✓ Dipakai' : isPrev ? '👀 Dicoba' : owned ? 'Pakai' : `🪙 ${s.price}`;
            return `
              <button type="button" class="shop-card cat-card ${equipped ? 'is-equipped' : ''} ${isPrev ? 'is-previewing' : ''} ${!owned ? 'is-locked' : ''}"
                      data-shop-slot="sets" data-shop-id="${s.id}">
                <span class="set-thumb-box"><img src="${s.img}" alt="Set ${s.label}" loading="lazy" draggable="false"></span>
                <span class="shop-card-name">${s.label}</span>
                ${!owned && !isPrev ? `<span class="set-strike-price"><s>${sumParts}</s> Hemat ${sumParts - s.price}!</span>` : ''}
                <span class="shop-card-tag ${!owned && !isPrev ? 'is-price' : ''}">${tag}</span>
              </button>
            `;
          }).join('')}
        </div>
      `;
    } else if (studioTab === 'hair') {
      const list = HAIRS[cfg.body];
      const curHairObj = list.find((h) => h.id === cfg.hair) || list[0];
      const isCatHairCur = isCatId(cfg.hair);
      const isHijabPalette = !isCatHairCur && curHairObj.palette === 'hijab';
      const activeHairPal = isHijabPalette ? HIJAB_COLORS : HAIR_COLORS;
      const activeHairColorId = isHijabPalette ? (cfg.hijabColor || 'brown') : cfg.hairColor;
      const catHairCats = getCatalog().HAIR_CATEGORIES || [];
      const catHairList = getCatalog().hairsByCategory ? getCatalog().hairsByCategory(hairCat) : [];
      bodyHTML = `
        ${bodySwitchHTML}
        <p class="studio-sub">Pilih <b>Gaya Rambut</b> (klik item terkunci untuk pratinjau!):</p>
        <div class="shop-grid">
          ${list.map((item) => {
            const owned = isOwned('hair', item.id);
            const equipped = savedCfg.hair === item.id;
            const isPrev = previewSelected && !previewSelected.isBundle && previewSelected.slot === 'hair' && previewSelected.id === item.id;
            const thumb = item.palette === 'hijab'
              ? `assets/avatar/mix/head/${item.id}_${cfg.hijabColor || 'brown'}.webp`
              : item.recolorable
                ? `assets/avatar/mix/head/${item.id}_${cfg.hairColor}.webp`
                : `assets/avatar/mix/head/${item.id}_brown.webp`;
            const tag = equipped ? '✓ Dipakai' : isPrev ? '👀 Dicoba' : owned ? (item.price === 0 ? 'Gratis' : 'Pakai') : `🪙 ${item.price}`;
            return `
              <button type="button" class="shop-card ${equipped ? 'is-equipped' : ''} ${isPrev ? 'is-previewing' : ''} ${!owned ? 'is-locked' : ''}"
                      data-shop-slot="hair" data-shop-id="${item.id}">
                <span class="layer-thumb-box thumb-head"><img src="${thumb}" alt="${item.label}" loading="lazy" draggable="false"></span>
                <span class="shop-card-name">${item.label}</span>
                <span class="shop-card-tag ${!owned && !isPrev ? 'is-price' : ''}">${tag}</span>
              </button>
            `;
          }).join('')}
        </div>
        ${(!isCatHairCur && curHairObj.recolorable) ? `
          <p class="studio-sub" style="margin-top:0.8rem">${isHijabPalette ? 'Warna Hijab (Gratis):' : 'Warna Rambut (Gratis):'}</p>
          <div class="swatch-grid">
            ${activeHairPal.map((c) => `
              <button type="button" class="swatch-btn ${activeHairColorId === c.id ? 'is-selected' : ''}"
                      ${isHijabPalette ? `data-cfg-hijabcolor="${c.id}"` : `data-cfg-haircolor="${c.id}"`}>
                <span class="swatch-dot" style="background:${c.hex}"></span>
                <span>${c.label}</span>
              </button>
            `).join('')}
          </div>
        ` : ''}
        ${catHairList.length > 0 ? `
          <div class="cat-pieces-section">
            <p class="studio-sub" style="margin-top:0.9rem"><b>💇 Katalog 50 Model Rambut (Pendek, Panjang, Unik, Retro &amp; Fantasi!)</b></p>
            <div class="cat-filter-row" role="group" aria-label="Filter kategori rambut">
              ${catHairCats.map((c) => `
                <button type="button" class="cat-filter-pill ${hairCat === c.id ? 'is-active' : ''}" data-hair-filter="${c.id}">
                  ${c.label}
                </button>
              `).join('')}
            </div>
            <div class="shop-grid cat-grid">
              ${catHairList.map((h) => {
                const hid = `cat:${h.id}`;
                const owned = isOwned('hair', hid);
                const equipped = savedCfg.hair === hid;
                const isPrev = previewSelected && !previewSelected.isBundle && previewSelected.slot === 'hair' && previewSelected.id === hid;
                const tag = equipped ? '✓ Dipakai' : isPrev ? '👀 Dicoba' : owned ? 'Pakai' : `🪙 ${h.price}`;
                return `
                  <button type="button" class="shop-card cat-card ${equipped ? 'is-equipped' : ''} ${isPrev ? 'is-previewing' : ''} ${!owned ? 'is-locked' : ''}"
                          data-shop-slot="hair" data-shop-id="${hid}">
                    <span class="layer-thumb-box thumb-head thumb-cat-hair">
                      <img class="head-clip-only" src="assets/avatar/base/${cfg.body}.webp" alt="" loading="lazy" draggable="false">
                      <img src="${h.img}" alt="Rambut ${h.label}" loading="lazy" draggable="false">
                    </span>
                    <span class="shop-card-name">${h.label}</span>
                    <span class="shop-card-tag ${!owned && !isPrev ? 'is-price' : ''}">${tag}</span>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        ` : ''}
      `;
    } else if (studioTab === 'top') {
      const list = TOPS[cfg.body];
      const curTopObj = list.find((t) => t.id === cfg.top) || list[0];
      const isHoodiePal = curTopObj.palette === 'hoodie';
      const activeTopPal = isHoodiePal ? HOODIE_COLORS : TEE_COLORS;
      const activeTopColorId = isHoodiePal ? (cfg.hoodieColor || 'blue') : cfg.topColor;
      bodyHTML = `
        <p class="studio-sub">Pilih <b>Baju / Atasan</b> (padu-padan bebas!):</p>
        <div class="shop-grid">
          ${list.map((item) => {
            const owned = isOwned('top', item.id);
            const equipped = savedCfg.top === item.id;
            const isPrev = previewSelected && previewSelected.slot === 'top' && previewSelected.id === item.id;
            const thumb = item.palette === 'hoodie'
              ? `assets/avatar/mix/top/${item.id}_${cfg.hoodieColor || 'blue'}.webp`
              : item.recolorable
                ? `assets/avatar/mix/top/${item.id}_${cfg.topColor}.webp`
                : `assets/avatar/mix/top/${item.id}.webp`;
            const tag = equipped ? '✓ Dipakai' : isPrev ? '👀 Dicoba' : owned ? (item.price === 0 ? 'Gratis' : 'Pakai') : `🪙 ${item.price}`;
            return `
              <button type="button" class="shop-card ${equipped ? 'is-equipped' : ''} ${isPrev ? 'is-previewing' : ''} ${!owned ? 'is-locked' : ''}"
                      data-shop-slot="top" data-shop-id="${item.id}">
                <span class="layer-thumb-box thumb-top"><img src="${thumb}" alt="${item.label}" loading="lazy" draggable="false"></span>
                <span class="shop-card-name">${item.label}</span>
                <span class="shop-card-tag ${!owned && !isPrev ? 'is-price' : ''}">${tag}</span>
              </button>
            `;
          }).join('')}
        </div>
        ${curTopObj.recolorable ? `
          <p class="studio-sub" style="margin-top:0.8rem">${isHoodiePal ? 'Warna Hoodie (Gratis):' : 'Warna Kaos (Gratis — pilih sesukamu!):'}</p>
          <div class="swatch-grid">
            ${activeTopPal.map((c) => `
              <button type="button" class="swatch-btn ${activeTopColorId === c.id ? 'is-selected' : ''}"
                      ${isHoodiePal ? `data-cfg-hoodiecolor="${c.id}"` : `data-cfg-topcolor="${c.id}"`}>
                <span class="swatch-dot" style="background:${c.hex}"></span>
                <span>${c.label}</span>
              </button>
            `).join('')}
          </div>
        ` : ''}
        ${buildCatalogPiecesHTML('top', cfg.body, savedCfg)}
      `;
    } else if (studioTab === 'bottom' || studioTab === 'shoes' || studioTab === 'pet' || studioTab === 'bg') {
      const slot = studioTab;
      const list = listForSlot(slot, cfg.body);
      bodyHTML = `
        <p class="studio-sub">Klik item mana saja untuk <b>pratinjau langsung</b>. Kumpulkan <b>🪙 Koin</b> untuk membelinya!</p>
        <div class="shop-grid">
          ${list.map((item) => {
            const owned = isOwned(slot, item.id);
            const equipped = savedCfg[slot] === item.id;
            const isPrev = previewSelected && !previewSelected.isBundle && previewSelected.slot === slot && previewSelected.id === item.id;
            let previewHTML;
            if (slot === 'bg') {
              previewHTML = `<span class="shop-color-chip" style="background:linear-gradient(135deg,${item.c1},${item.c2})"></span>`;
            } else if (slot === 'pet' && item.img) {
              previewHTML = `<img class="pet-thumb-img" src="${item.img}" alt="${item.label}" loading="lazy" draggable="false">`;
            } else if (slot === 'bottom') {
              previewHTML = `<span class="layer-thumb-box thumb-bottom"><img src="assets/avatar/mix/bottom/${item.id}.webp" alt="${item.label}" loading="lazy" draggable="false"></span>`;
            } else if (slot === 'shoes') {
              previewHTML = `<span class="layer-thumb-box thumb-shoes"><img src="assets/avatar/mix/shoes/${item.id}.webp" alt="${item.label}" loading="lazy" draggable="false"></span>`;
            } else {
              previewHTML = `<span class="shop-icon">${item.icon}</span>`;
            }
            const tag = equipped ? '✓ Dipakai' : isPrev ? '👀 Dicoba' : owned ? (item.price === 0 ? 'Gratis' : 'Pakai') : `🪙 ${item.price}`;
            return `
              <button type="button" class="shop-card ${equipped ? 'is-equipped' : ''} ${isPrev ? 'is-previewing' : ''} ${!owned ? 'is-locked' : ''}"
                      data-shop-slot="${slot}" data-shop-id="${item.id}">
                ${previewHTML}
                <span class="shop-card-name">${item.label}</span>
                <span class="shop-card-tag ${!owned && !isPrev ? 'is-price' : ''}">${tag}</span>
              </button>
            `;
          }).join('')}
        </div>
        ${(slot === 'bottom' || slot === 'shoes') ? buildCatalogPiecesHTML(slot, cfg.body, savedCfg) : ''}
      `;
    }

    let previewBarHTML = '';
    if (previewSelected && previewSelected.isBundle) {
      const b = previewSelected;
      const canBuy = coins.balance >= b.totalPrice;
      const missing = b.totalPrice - coins.balance;
      const discountNote = b.items.length >= 2 ? `<span class="set-strike-price"><s>${b.rawTotal}</s> Diskon Acak -15%!</span>` : '';
      previewBarHTML = `
        <div class="preview-pill-badge">🎲 ${b.label} (${b.items.length} item baru)</div>
        ${discountNote}
        ${canBuy ? `
          <button type="button" class="btn btn-clue btn-sm preview-action-btn" data-preview-action="buy">
            🪙 Beli Paket (${b.totalPrice} koin)
          </button>
        ` : `<span class="preview-short-note">Kurang ${missing} koin lagi</span>`}
        <button type="button" class="btn-link-reset" data-preview-action="reset">↩ Kembali ke yg dipakai</button>
      `;
    } else if (previewSelected) {
      const canBuy = coins.balance >= previewSelected.item.price;
      const missing = previewSelected.item.price - coins.balance;
      previewBarHTML = `
        <div class="preview-pill-badge">👀 Pratinjau: ${previewSelected.item.label}</div>
        ${canBuy ? `
          <button type="button" class="btn btn-clue btn-sm preview-action-btn" data-preview-action="buy">
            🪙 Beli &amp; Pakai (${previewSelected.item.price} koin)
          </button>
        ` : `<span class="preview-short-note">Kurang ${missing} koin lagi</span>`}
        <button type="button" class="btn-link-reset" data-preview-action="reset">↩ Kembali ke yg dipakai</button>
      `;
    }

    root.innerHTML = `
      ${isOnboarding ? `
        <div class="studio-welcome">
          🎉 <b>Selamat datang!</b> Pilih <b>1 Set Matching</b> dari 100 koleksi atau padu-padankan bebas dengan tombol <b>Acak Mix &amp; Match</b>!
        </div>
      ` : ''}
      <div class="studio-full-layout">
        <div class="studio-preview-col">
          <div class="studio-preview-full">${renderFullBodySVG(cfg, cfg.pet !== 'none' ? 224 : 256, true)}</div>
          <div class="random-btn-row">
            <button type="button" class="btn-random-mix" data-studio-action="random-mix">
              🎲 Acak Mix &amp; Match
            </button>
            <button type="button" class="btn-random-owned" data-studio-action="random-owned" title="Acak khusus item yang sudah dimiliki (Gratis)">
              🆓 Dipunya
            </button>
          </div>
          ${previewBarHTML}
          <span class="studio-coins-pill">🪙 ${coins.balance} Koin Belanja</span>
          <div class="mini-skin-row" role="group" aria-label="Nuansa kulit">
            ${SKIN_TONES.map((s) => `
              <button type="button" class="mini-skin-dot ${cfg.skin === s.id ? 'is-selected' : ''}"
                      style="background:${s.hex}" title="${s.label}" aria-label="Kulit ${s.label}"
                      data-cfg-skin="${s.id}"></button>
            `).join('')}
          </div>
          <label for="studio-name-input" class="studio-name-label">Nama Panggilan Detektif</label>
          <input id="studio-name-input" type="text" class="sync-input" value="${nameVal.replace(/"/g, '&quot;')}" placeholder="Misal: Jingga" maxlength="24">
        </div>

        <div class="studio-controls-col">
          <div class="studio-tabs" role="tablist" aria-label="Kategori padu-padan">
            ${tabs.map((t) => `
              <button type="button" class="studio-tab ${studioTab === t.id ? 'is-active' : ''}" data-studio-tab="${t.id}">
                ${t.label}
              </button>
            `).join('')}
          </div>
          <div class="studio-body">${bodyHTML}</div>
          <p id="studio-msg" class="studio-msg" aria-live="polite"></p>
        </div>
      </div>
    `;

    const nameEl = root.querySelector('#studio-name-input');
    if (nameEl && hooks && hooks.onNameChange) {
      nameEl.addEventListener('input', () => hooks.onNameChange(nameEl.value));
    }

    root.querySelectorAll('[data-studio-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        studioTab = btn.dataset.studioTab;
        renderStudio(root, hooks);
      });
    });

    root.querySelectorAll('[data-cfg-body]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const b = btn.dataset.cfgBody;
        clearPreview();
        setConfig({ body: b, ...BODY_DEFAULTS[b] });
        if (hooks && hooks.onUpdate) hooks.onUpdate('tap');
        renderStudio(root, hooks);
      });
    });

    root.querySelectorAll('[data-cfg-skin]').forEach((btn) => {
      btn.addEventListener('click', () => {
        setConfig({ skin: btn.dataset.cfgSkin });
        if (hooks && hooks.onUpdate) hooks.onUpdate('tap');
        renderStudio(root, hooks);
      });
    });

    root.querySelectorAll('[data-cfg-haircolor]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const hc = btn.dataset.cfgHaircolor;
        if (previewDraft && previewDraft.hair) {
          previewDraft.hairColor = hc;
        } else {
          setConfig({ hairColor: hc });
        }
        if (hooks && hooks.onUpdate) hooks.onUpdate('tap');
        renderStudio(root, hooks);
      });
    });

    root.querySelectorAll('[data-cfg-hijabcolor]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const hc = btn.dataset.cfgHijabcolor;
        if (previewDraft && previewDraft.hair === 'girl_hijab') {
          previewDraft.hijabColor = hc;
        } else {
          setConfig({ hijabColor: hc });
        }
        if (hooks && hooks.onUpdate) hooks.onUpdate('tap');
        renderStudio(root, hooks);
      });
    });

    root.querySelectorAll('[data-cfg-topcolor]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tc = btn.dataset.cfgTopcolor;
        setConfig({ topColor: tc });
        if (hooks && hooks.onUpdate) hooks.onUpdate('tap');
        renderStudio(root, hooks);
      });
    });

    root.querySelectorAll('[data-cfg-hoodiecolor]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const hc = btn.dataset.cfgHoodiecolor;
        if (previewDraft && previewDraft.top === 'boy_hoodie') {
          previewDraft.hoodieColor = hc;
        } else {
          setConfig({ hoodieColor: hc });
        }
        if (hooks && hooks.onUpdate) hooks.onUpdate('tap');
        renderStudio(root, hooks);
      });
    });

    root.querySelectorAll('[data-cat-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        catalogCat = btn.dataset.catFilter;
        if (hooks && hooks.onUpdate) hooks.onUpdate('tap');
        renderStudio(root, hooks);
      });
    });

    root.querySelectorAll('[data-hair-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        hairCat = btn.dataset.hairFilter;
        if (hooks && hooks.onUpdate) hooks.onUpdate('tap');
        renderStudio(root, hooks);
      });
    });

    const randomMixBtn = root.querySelector('[data-studio-action="random-mix"]');
    if (randomMixBtn) {
      randomMixBtn.addEventListener('click', () => {
        const sets = getCatalog().SETS || [];
        const catHairs = getCatalog().HAIRS || [];
        const useCatHair = catHairs.length > 0 && Math.random() < 0.7;
        const pickHairObj = useCatHair
          ? (() => { const h = pickRandom(catHairs); return { id: `cat:${h.id}`, price: h.price }; })()
          : pickRandom(HAIRS[cfg.body]);
        const pickHair = pickHairObj;
        const pickHairCol = pickRandom(HAIR_COLORS).id;
        const pickHijabCol = pickRandom(HIJAB_COLORS).id;
        const pickTeeCol = pickRandom(TEE_COLORS).id;
        const pickHoodieCol = pickRandom(HOODIE_COLORS).id;
        const pickBg = pickRandom(BACKGROUNDS).id;

        // 50% chance full matching 1-set, 50% chance playful mix-and-match across 100 sets!
        let nextTop, nextBot, nextShoe, label;
        const lockedItems = [];
        if (sets.length > 0 && Math.random() < 0.5) {
          const s = pickRandom(sets);
          const cid = `cat:${s.id}`;
          nextTop = cid; nextBot = cid; nextShoe = cid;
          label = `Set ${s.label}`;
          if (!isOwned('sets', s.id) && !(isOwned('top', cid) && isOwned('bottom', cid) && isOwned('shoes', cid))) {
            lockedItems.push({ slot: 'sets', id: s.id, price: s.price });
          }
        } else if (sets.length > 0) {
          const st = pickRandom(sets);
          const sb = pickRandom(sets);
          const ss = pickRandom(sets);
          nextTop = `cat:${st.id}`;
          nextBot = `cat:${sb.id}`;
          nextShoe = `cat:${ss.id}`;
          label = 'Mix & Match Acak';
          if (!isOwned('top', nextTop)) lockedItems.push({ slot: 'top', id: nextTop, price: st.topPrice });
          if (!isOwned('bottom', nextBot)) lockedItems.push({ slot: 'bottom', id: nextBot, price: sb.botPrice });
          if (!isOwned('shoes', nextShoe)) lockedItems.push({ slot: 'shoes', id: nextShoe, price: ss.shoePrice });
        } else {
          nextTop = pickRandom(TOPS[cfg.body]).id;
          nextBot = pickRandom(BOTTOMS[cfg.body]).id;
          nextShoe = pickRandom(SHOES).id;
          label = 'Mix & Match Acak';
        }
        if (!isOwned('hair', pickHair.id)) lockedItems.push({ slot: 'hair', id: pickHair.id, price: pickHair.price });
        if (!isOwned('bg', pickBg)) lockedItems.push({ slot: 'bg', id: pickBg, price: findItemPrice('bg', pickBg, cfg.body) });

        const patch = {
          hair: pickHair.id,
          hairColor: pickHairCol,
          hijabColor: pickHijabCol,
          top: nextTop,
          topColor: pickTeeCol,
          hoodieColor: pickHoodieCol,
          bottom: nextBot,
          shoes: nextShoe,
          bg: pickBg
        };

        if (lockedItems.length === 0) {
          clearPreview();
          setConfig(patch);
          if (hooks && hooks.onUpdate) hooks.onUpdate('tap');
          renderStudio(root, hooks);
          const msgEl = root.querySelector('#studio-msg');
          if (msgEl) msgEl.textContent = `🎲 Yeay! Kombinasi "${label}" langsung dipakai gratis!`;
        } else {
          const rawTotal = lockedItems.reduce((sum, x) => sum + x.price, 0);
          // Diskon otomatis 15% kalau paket acak berisi >= 2 item baru!
          const totalPrice = lockedItems.length >= 2 ? Math.round((rawTotal * 0.85) / 5) * 5 : rawTotal;
          previewDraft = patch;
          previewSelected = { isBundle: true, items: lockedItems, rawTotal, totalPrice, patch, label };
          if (hooks && hooks.onUpdate) hooks.onUpdate('tap');
          renderStudio(root, hooks);
          const msgEl = root.querySelector('#studio-msg');
          if (msgEl) {
            msgEl.textContent = `🎲 Pratinjau "${label}"! Total ${lockedItems.length} item baru = ${totalPrice} koin.`;
          }
        }
      });
    }

    const randomOwnedBtn = root.querySelector('[data-studio-action="random-owned"]');
    if (randomOwnedBtn) {
      randomOwnedBtn.addEventListener('click', () => {
        const owned = getOwnedMap();
        const myHairs = owned.hair.filter((id) => isCatId(id) ? Boolean(catHairFromId(id)) : HAIRS[cfg.body].some((h) => h.id === id));
        const myTops = owned.top.filter((id) => isCatId(id) ? Boolean(catSetFromId(id)) : TOPS[cfg.body].some((t) => t.id === id));
        const myBots = owned.bottom.filter((id) => isCatId(id) ? Boolean(catSetFromId(id)) : BOTTOMS[cfg.body].some((b) => b.id === id));
        const myShoes = owned.shoes.filter((id) => isCatId(id) ? Boolean(catSetFromId(id)) : SHOES.some((s) => s.id === id));
        const myBgs = BACKGROUNDS.filter((b) => owned.bg.includes(b.id));
        clearPreview();
        setConfig({
          hair: pickRandom(myHairs),
          hairColor: pickRandom(HAIR_COLORS).id,
          hijabColor: pickRandom(HIJAB_COLORS).id,
          top: pickRandom(myTops),
          topColor: pickRandom(TEE_COLORS).id,
          hoodieColor: pickRandom(HOODIE_COLORS).id,
          bottom: pickRandom(myBots),
          shoes: pickRandom(myShoes),
          bg: pickRandom(myBgs).id
        });
        if (hooks && hooks.onUpdate) hooks.onUpdate('tap');
        renderStudio(root, hooks);
        const msgEl = root.querySelector('#studio-msg');
        if (msgEl) msgEl.textContent = '🆓 Kombinasi acak dari koleksi milikmu sudah dipakai!';
      });
    }

    const resetBtn = root.querySelector('[data-preview-action="reset"]');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        clearPreview();
        if (hooks && hooks.onUpdate) hooks.onUpdate('tap');
        renderStudio(root, hooks);
      });
    }

    const buyBtn = root.querySelector('[data-preview-action="buy"]');
    if (buyBtn && previewSelected) {
      buyBtn.addEventListener('click', () => {
        if (previewSelected.isBundle) {
          const res = buyBundle(previewSelected.items, previewSelected.totalPrice, previewSelected.patch);
          if (res.ok) {
            const lbl = previewSelected.label;
            clearPreview();
            if (hooks && hooks.onUpdate) hooks.onUpdate('buy');
            renderStudio(root, hooks);
            const msgEl = root.querySelector('#studio-msg');
            if (msgEl) msgEl.textContent = `🎉 Yeay! Paket "${lbl}" berhasil dibeli & langsung dipakai!`;
          }
          return;
        }
        const res = buyItem(previewSelected.slot, previewSelected.id, cfg.body);
        if (res.ok) {
          clearPreview();
          if (hooks && hooks.onUpdate) hooks.onUpdate(res.bought ? 'buy' : 'tap');
          renderStudio(root, hooks);
          const msgEl = root.querySelector('#studio-msg');
          if (msgEl && res.bought) {
            msgEl.textContent = `🎉 Yeay! "${res.item.label}" berhasil dibeli & langsung dipakai!`;
          }
        }
      });
    }

    root.querySelectorAll('[data-shop-slot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const slot = btn.dataset.shopSlot;
        const id = btn.dataset.shopId;

        if (slot === 'sets') {
          const s = getCatalog().byId(id);
          if (!s) return;
          const cid = `cat:${s.id}`;
          const ownedAll = isOwned('sets', s.id) || (isOwned('top', cid) && isOwned('bottom', cid) && isOwned('shoes', cid));
          if (ownedAll) {
            clearPreview();
            setConfig({ top: cid, bottom: cid, shoes: cid });
            if (hooks && hooks.onUpdate) hooks.onUpdate('tap');
            renderStudio(root, hooks);
            return;
          }
          previewDraft = { ...(previewDraft || {}), top: cid, bottom: cid, shoes: cid };
          previewSelected = { slot: 'sets', id: s.id, item: { id: s.id, label: `Set ${s.label}`, price: s.price } };
          if (hooks && hooks.onUpdate) hooks.onUpdate('tap');
          renderStudio(root, hooks);
          const msgEl = root.querySelector('#studio-msg');
          if (msgEl) {
            const cur = getCoinsInfo().balance;
            msgEl.textContent = cur >= s.price
              ? `👀 Pratinjau 1 Set "${s.label}" (${s.price} koin, hemat!) — tekan Beli di kiri!`
              : `👀 Pratinjau 1 Set "${s.label}"! Kurang ${s.price - cur} koin lagi.`;
          }
          return;
        }

        if (isOwned(slot, id)) {
          if (previewDraft && slot in previewDraft) delete previewDraft[slot];
          if (previewSelected && !previewSelected.isBundle && previewSelected.slot === slot) previewSelected = null;
          setConfig({ [slot]: id });
          if (hooks && hooks.onUpdate) hooks.onUpdate('tap');
          renderStudio(root, hooks);
          return;
        }
        const price = findItemPrice(slot, id, cfg.body);
        const label = findItemLabel(slot, id, cfg.body);
        if (!label) return;
        const item = { id, label, price };
        previewDraft = { ...(previewDraft || {}), [slot]: id };
        previewSelected = { slot, id, item };
        if (hooks && hooks.onUpdate) hooks.onUpdate('tap');
        renderStudio(root, hooks);
        const msgEl = root.querySelector('#studio-msg');
        if (msgEl) {
          const cur = getCoinsInfo().balance;
          msgEl.textContent = cur >= item.price
            ? `👀 Pratinjau "${item.label}" — tekan Beli di kiri untuk memilikinya!`
            : `👀 Pratinjau "${item.label}"! Kurang ${item.price - cur} koin lagi.`;
        }
      });
    });
  }

  // ==================== CHARACTER & PET VOICES (Web Audio + Web Speech) ====================
  let voiceCtx = null;
  function withAudioCtx(fn) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!voiceCtx) voiceCtx = new AC();
      if (voiceCtx.state === 'suspended') {
        voiceCtx.resume().then(() => fn(voiceCtx)).catch(() => {});
      } else {
        fn(voiceCtx);
      }
    } catch {
      // Ignore audio errors
    }
  }

  function isSoundOn() {
    return loadJSON('kdp_sound_enabled', true) !== false;
  }

  function glideTone(f0, f1, dur, delay, type, vol) {
    withAudioCtx((ctx) => {
      const t0 = ctx.currentTime + (delay || 0);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type || 'triangle';
      osc.frequency.setValueAtTime(f0, t0);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t0 + dur);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(vol || 0.22, t0 + Math.min(0.025, dur * 0.2));
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.04);
    });
  }

  function speakShort(text, pitch = 1.32, rate = 1.05) {
    if (!isSoundOn()) return false;
    try {
      if (!window.speechSynthesis) return false;
      const synth = window.speechSynthesis;
      if (synth.speaking || synth.pending) synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      const voices = synth.getVoices ? synth.getVoices() : [];
      const idVoice = voices.find((v) => /^id\b/i.test(v.lang)) || voices.find((v) => /indones/i.test(v.name));
      if (idVoice) u.voice = idVoice;
      u.lang = idVoice ? idVoice.lang : 'id-ID';
      u.pitch = pitch;
      u.rate = rate;
      u.volume = 1.0;
      window.setTimeout(() => {
        try { synth.speak(u); } catch {}
      }, 30);
      return true;
    } catch {
      return false;
    }
  }

  function playMeow() {
    withAudioCtx((ctx) => {
      const t0 = ctx.currentTime;
      const osc = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc2.type = 'triangle';
      // "Mi-a-w" pitch curve + harmonic formant filter!
      osc.frequency.setValueAtTime(520, t0);
      osc.frequency.exponentialRampToValueAtTime(860, t0 + 0.14);
      osc.frequency.exponentialRampToValueAtTime(760, t0 + 0.28);
      osc.frequency.exponentialRampToValueAtTime(440, t0 + 0.52);

      osc2.frequency.setValueAtTime(1040, t0);
      osc2.frequency.exponentialRampToValueAtTime(1720, t0 + 0.14);
      osc2.frequency.exponentialRampToValueAtTime(880, t0 + 0.52);

      filter.type = 'bandpass';
      filter.Q.setValueAtTime(2.6, t0);
      filter.frequency.setValueAtTime(950, t0);
      filter.frequency.exponentialRampToValueAtTime(1650, t0 + 0.14);
      filter.frequency.exponentialRampToValueAtTime(680, t0 + 0.52);

      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(0.28, t0 + 0.05);
      gain.gain.setValueAtTime(0.26, t0 + 0.24);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.54);

      osc.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0); osc2.start(t0);
      osc.stop(t0 + 0.56); osc2.stop(t0 + 0.56);
    });
  }

  const PET_SOUNDS = {
    kitten: { text: 'Miaw~!', play: playMeow },
    puppy:  { text: 'Guk! Guk!', play: () => { glideTone(420, 175, 0.12, 0, 'sawtooth', 0.14); glideTone(460, 185, 0.13, 0.17, 'sawtooth', 0.14); } },
    owl:    { text: 'Huu-huu~', play: () => { glideTone(440, 355, 0.2, 0, 'sine', 0.26); glideTone(410, 320, 0.28, 0.26, 'sine', 0.25); } },
    bunny:  { text: 'Cit-cit!', play: () => { glideTone(1120, 1520, 0.1, 0, 'sine', 0.18); glideTone(1200, 1620, 0.1, 0.13, 'sine', 0.18); } },
    fox:    { text: 'Yip-yip!', play: () => { glideTone(620, 1020, 0.09, 0, 'triangle', 0.2); glideTone(1020, 480, 0.1, 0.08, 'triangle', 0.18); glideTone(680, 1060, 0.09, 0.22, 'triangle', 0.2); } },
    panda:  { text: 'Munch~', play: () => { glideTone(320, 390, 0.15, 0, 'triangle', 0.22); glideTone(390, 270, 0.2, 0.16, 'triangle', 0.2); } },
    pony:   { text: 'Hiii-haa!', play: () => { [0, 0.08, 0.16, 0.24].forEach((d, i) => glideTone(660 + i * 75, 760 + i * 50, 0.08, d, 'triangle', 0.2)); glideTone(920, 500, 0.26, 0.32, 'triangle', 0.22); } },
    rhino:  { text: 'Gruff~!', play: () => { glideTone(175, 98, 0.22, 0, 'sawtooth', 0.14); glideTone(158, 88, 0.26, 0.24, 'sawtooth', 0.14); } },
    dragon: { text: 'Roaaar~!', play: () => { glideTone(280, 195, 0.17, 0, 'sawtooth', 0.14); glideTone(240, 120, 0.3, 0.15, 'sawtooth', 0.15); } },
    robot:  { text: 'Bip-bop!', play: () => { glideTone(740, 1140, 0.08, 0, 'square', 0.1); glideTone(1080, 620, 0.09, 0.1, 'square', 0.1); glideTone(820, 1380, 0.1, 0.21, 'square', 0.1); } },
    wukong: { text: 'U-u a-a!', play: () => { glideTone(540, 820, 0.1, 0, 'triangle', 0.22); glideTone(560, 840, 0.1, 0.13, 'triangle', 0.22); glideTone(640, 960, 0.12, 0.26, 'triangle', 0.22); glideTone(940, 600, 0.16, 0.38, 'triangle', 0.2); } }
  };

  function showBubble(slotEl, text, ms = 1250) {
    const b = slotEl.querySelector('.talk-bubble');
    if (!b) return;
    b.textContent = text;
    b.classList.remove('is-visible');
    void b.offsetWidth;
    b.classList.add('is-visible');
    window.setTimeout(() => b.classList.remove('is-visible'), ms);
  }

  // Global tap/click listener: karakter melompat + kedip/gerak bibir + "Hai!", teman melompat + suara khas!
  if (typeof document !== 'undefined') {
    document.addEventListener('click', (e) => {
      const target = e.target && e.target.closest
        ? e.target.closest('.avatar-companion-slot, .room-prop-sticker.is-pet-prop, .avatar-person-slot')
        : null;
      if (!target || target.closest('.avatar-crop-wrap')) return;

      target.classList.remove('is-hopping', 'is-talking');
      void target.offsetWidth;
      target.classList.add('is-hopping');

      if (target.classList.contains('avatar-companion-slot') || target.classList.contains('is-pet-prop')) {
        const pid = target.dataset.petId || '';
        const snd = PET_SOUNDS[pid];
        if (snd) {
          showBubble(target, isSoundOn() ? snd.text : `🔇 ${snd.text}`, 1300);
          if (isSoundOn()) snd.play();
        }
      } else {
        target.classList.add('is-talking');
        const nm = (window.RewardsEngine && window.RewardsEngine.getProfile)
          ? (window.RewardsEngine.getProfile().displayName || '').trim()
          : '';
        const phrases = nm
          ? [`Hai, ${nm}! 👋`, 'Hai! ✨', 'Yuk belajar! 🌟', 'Semangat ya! 💪']
          : ['Hai! 👋', 'Halo teman! ✨', 'Yuk belajar! 🌟'];
        const pick = phrases[Math.floor(Math.random() * phrases.length)];
        const spoken = pick.replace(/[^\p{L}\p{N}\s,!?]/gu, '').trim();
        showBubble(target, isSoundOn() ? pick : `🔇 ${pick}`, 1350);
        if (isSoundOn()) {
          // Selalu bunyikan sapaan nada ceria + ucapan Web Speech (fallback aman!)
          glideTone(523.25, 659.25, 0.11, 0, 'triangle', 0.16);
          glideTone(659.25, 783.99, 0.15, 0.09, 'triangle', 0.16);
          speakShort(spoken, 1.32, 1.05);
        }
        window.setTimeout(() => target.classList.remove('is-talking'), 950);
      }

      window.setTimeout(() => target.classList.remove('is-hopping'), 560);
    });
  }

  return {
    BODY_TYPES,
    HAIR_COLORS,
    HIJAB_COLORS,
    TEE_COLORS,
    HOODIE_COLORS,
    SKIN_TONES,
    HAIRS,
    TOPS,
    BOTTOMS,
    SHOES,
    PETS,
    BACKGROUNDS,
    hasOnboarded,
    markOnboarded,
    clearPreview,
    getConfig,
    setConfig,
    isOwned,
    getCoinsInfo,
    awardCoins,
    spendCoins,
    buyItem,
    buyBundle,
    renderSVG,
    renderFullBodySVG,
    renderStudio
  };
})();
