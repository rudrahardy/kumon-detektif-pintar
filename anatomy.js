/* Tubuhku 3D — Laboratorium Anatomi Manusia 3D (Gaya Museum Anak / Three.js r149 Lokal, 100% Offline)
 * Terinspirasi gaya diorama edukasi ramah anak:
 * - Proporsi imut & tidak menyeramkan (rambut cokelat, mata berbinar, senyum ceria, celana biru)
 * - Tekstur PBR prosedural (serat otot & tendon, pori tulang gading, lipatan otak, paru-paru)
 * - 5 lapisan bisa dibuka/tutup: Kulit (Peach / Kaca Cyan X-Ray), Otot, Tulang, Organ Dalam, & Saraf & Darah
 * - Bedah 3D memisahkan tiap lapisan ke alas bundar berwarna (Biru/Oranye/Kuning/Cyan/Ungu)
 * - Animasi jantung berdetak, paru-paru bernapas, raycaster klik organ langsung, suara Bacakan, & Kuis!
 */
window.AnatomyLab = (function () {
  'use strict';

  const SEEN_KEY = 'kdp_anatomy_seen_v1';

  const ORGANS = [
    {
      id: 'brain',
      name: 'Otak',
      system: 'Sistem Saraf',
      icon: '🧠',
      color: '#EC4899',
      parts: ['Belahan Otak Besar', 'Otak Kecil (Cerebellum)', 'Batang Otak'],
      func: 'Otak adalah pusat komando tubuh! Ia mengatur pikiran, ingatan, perasaan, cara belajar matematika, serta memberi perintah ke tangan dan kaki.',
      care: [
        'Tidur cukup 9–10 jam setiap malam agar otak segar kembali.',
        'Makan makanan bergizi seperti ikan, telur, sayur, dan buah.',
        'Rajin membaca, bermain teka-teki, dan pakai helm saat naik sepeda!'
      ],
      fact: 'Otak anak-anak memiliki sekitar 86 miliar sel saraf yang saling terhubung seperti jaringan internet super cepat!'
    },
    {
      id: 'eyes',
      name: 'Mata',
      system: 'Indra Penglihatan',
      icon: '👁️',
      color: '#0284C7',
      parts: ['Bola Mata (Sclera)', 'Kornea & Iris', '4 Pita Otot Mata', 'Saraf Optik'],
      func: 'Mata menangkap cahaya di sekitar lalu mengirim gambarnya ke otak, sehingga kita bisa melihat warna, tulisan, dan wajah orang tersayang.',
      care: [
        'Ikuti aturan 20-20-20: tiap 20 menit melihat layar, lihat jauh 20 detik.',
        'Membaca di tempat yang terang dan jangan terlalu dekat dengan buku/HP.',
        'Makan wortel, bayam, dan pepaya yang kaya vitamin A.'
      ],
      fact: 'Mata manusia berkedip sekitar 15–20 kali setiap menit agar permukaannya tetap lembap dan bersih!'
    },
    {
      id: 'lungs',
      name: 'Paru-paru',
      system: 'Sistem Pernapasan',
      icon: '🫁',
      color: '#FB7185',
      parts: ['Trakea Bercincin', 'Cabang Bronkus', 'Paru Kanan & Kiri'],
      func: 'Paru-paru bertugas menghirup oksigen dari udara segar ke dalam darah dan membuang karbon dioksida saat kita mengembuskan napas.',
      care: [
        'Bermain dan berolahraga di udara segar yang banyak pepohonannya.',
        'Jauhi asap rokok dan pakai masker jika berada di jalan berdebu.',
        'Berlatih tarik napas dalam lewat hidung saat lelah atau gugup.'
      ],
      fact: 'Paru-paru kiri sedikit lebih kecil daripada paru-paru kanan supaya memberi ruang bagi jantung!'
    },
    {
      id: 'heart',
      name: 'Jantung',
      system: 'Sistem Peredaran Darah',
      icon: '💓',
      color: '#EF4444',
      parts: ['Otot Jantung', 'Lengkung Aorta (3 Cabang)', 'Vena Kava', 'Arteri Pulmonalis'],
      func: 'Jantung bekerja seperti pompa super kuat yang memompa darah berisi oksigen dan makanan ke seluruh tubuh tanpa pernah berhenti!',
      care: [
        'Aktif bergerak minimal 60 menit sehari: lari, berenang, atau main bola.',
        'Kurangi makanan terlalu asin, terlalu manis, dan gorengan berlebihan.',
        'Perbanyak minum air putih dan makan buah segar setiap hari.'
      ],
      fact: 'Ukuran jantungmu kira-kira sebesar kepalan tanganmu sendiri, dan ia berdetak sekitar 100.000 kali sehari!'
    },
    {
      id: 'liver',
      name: 'Hati',
      system: 'Pencernaan & Penyaring',
      icon: '🤎',
      color: '#9A3412',
      parts: ['Lobus Kanan Besar', 'Lobus Kiri', 'Kantung Empedu (Hijau)'],
      func: 'Hati menyaring zat sisa dari darah, menyimpan energi cadangan, dan membuat cairan empedu untuk membantu mencerna lemak makanan.',
      care: [
        'Minum air putih yang cukup setiap hari agar tubuh bersih.',
        'Cuci tangan sebelum makan agar kuman tidak masuk ke tubuh.',
        'Hindari minuman bersoda dan jajanan yang terlalu banyak pewarna.'
      ],
      fact: 'Hati adalah satu-satunya organ dalam manusia yang bisa tumbuh memperbaiki bagian dirinya sendiri!'
    },
    {
      id: 'stomach',
      name: 'Lambung',
      system: 'Sistem Pencernaan',
      icon: '🍲',
      color: '#F59E0B',
      parts: ['Esofagus (Pipa Makan)', 'Kantong Lambung Huruf J', 'Saluran Duodenum'],
      func: 'Lambung adalah kantong otot tempat makanan yang kamu kunyah diaduk dan dihancurkan menjadi bubur halus agar mudah diserap tubuh.',
      care: [
        'Makan teratur (sarapan, makan siang, makan malam) dan jangan telat.',
        'Kunyah makanan pelan-pelan supaya kerja lambung lebih ringan.',
        'Jangan langsung berbaring atau lari kencang tepat setelah makan.'
      ],
      fact: 'Di dalam lambung ada cairan asam kuat yang membantu membunuh kuman yang ikut masuk bersama makanan!'
    },
    {
      id: 'intestine',
      name: 'Usus',
      system: 'Sistem Pencernaan',
      icon: '🌀',
      color: '#D97706',
      parts: ['Usus Halus Melingkar', 'Usus Besar Bersegmen (Haustra)', 'Rektum'],
      func: 'Usus halus menyerap sari makanan menjadi energi untuk bermain dan belajar, sementara usus besar menyerap air dan membuang sisa makanan.',
      care: [
        'Makan makanan berserat seperti pisang, pepaya, apel, dan sayur.',
        'Minum air putih yang cukup supaya pencernaan selalu lancar.',
        'Jangan menahan keinginan ke toilet agar perut tetap nyaman.'
      ],
      fact: 'Kalau direntangkan lurus, panjang usus halus orang dewasa bisa mencapai sekitar 6 meter!'
    },
    {
      id: 'kidneys',
      name: 'Ginjal',
      system: 'Sistem Penyaringan',
      icon: '🫘',
      color: '#7C2D12',
      parts: ['Ginjal Kanan & Kiri', 'Aorta & Vena Ginjal', 'Saluran Ureter'],
      func: 'Sepasang ginjal berbentuk seperti kacang merah ini menyaring kotoran dari darah dan membuangnya bersama kelebihan air sebagai urine.',
      care: [
        'Minum air putih teratur 6–8 gelas sehari agar ginjal ringan bekerja.',
        'Jangan terlalu banyak makan camilan yang sangat asin.',
        'Hindari menahan buang air kecil terlalu lama.'
      ],
      fact: 'Putar model ke BELAKANG untuk melihat ginjal! Keduanya menyaring sekitar 180 liter darah setiap hari.'
    },
    {
      id: 'skeleton',
      name: 'Tulang & Tengkorak',
      system: 'Sistem Rangka',
      icon: '🦴',
      color: '#64748B',
      parts: ['Tengkorak & Rahang', 'Tulang Selangka & Belikat', 'Tulang Rawan Kostal', 'Tulang Belakang', 'Panggul'],
      func: 'Rangka tulang memberi bentuk tubuh, membuat kita berdiri tegak, melindungi organ penting (seperti otak & jantung), serta jadi tumpuan otot.',
      care: [
        'Minum susu, makan ikan teri/salmon, tahu, tempe, dan sayur hijau.',
        'Berjemur pagi sebentar agar tubuh mendapat vitamin D alami.',
        'Duduk dengan punggung tegak saat belajar atau menulis.'
      ],
      fact: 'Manusia dewasa memiliki 206 tulang, dan tulang terpanjang sekaligus terkuat ada di paha!'
    },
    {
      id: 'muscles',
      name: 'Otot',
      system: 'Sistem Gerak',
      icon: '💪',
      color: '#DC2626',
      parts: ['Otot Wajah & Leher', 'Dada & Perut', 'Trapezius & Punggung', 'Lengan & Kaki', 'Tendon Achilles'],
      func: 'Otot menempel di tulang dan bisa mengencang atau mengendur agar kita dapat berjalan, berlari, melompat, menulis, bahkan tersenyum!',
      care: [
        'Lakukan pemanasan sebelum olahraga supaya otot tidak kram.',
        'Makan makanan berprotein seperti telur, ayam, ikan, dan kacang.',
        'Rutin bermain aktif dan beristirahat cukup setelah beraktivitas.'
      ],
      fact: 'Wajah manusia punya lebih dari 40 otot kecil — butuh belasan otot hanya untuk tersenyum lebar!'
    },
    {
      id: 'vascular',
      name: 'Saraf & Pembuluh Darah',
      system: 'Saraf & Kardiovaskular',
      icon: '⚡',
      color: '#7C3AED',
      parts: ['Sumsum Tulang Belakang', 'Jaringan Saraf Kuning', 'Arteri Merah', 'Vena Biru'],
      func: 'Pembuluh darah merah (arteri) membawa oksigen dari jantung ke seluruh tubuh, pembuluh biru (vena) mengembalikannya, dan kabel saraf kuning mengirim pesan secepat kilat dari otak!',
      care: [
        'Rajin bergerak, melompat, atau bersepeda agar aliran darah lancar.',
        'Minum air putih cukup dan tidur teratur untuk menjaga kesehatan saraf.',
        'Jaga keamanan saat bermain agar kepala dan tulang belakang terlindungi.'
      ],
      fact: 'Jika seluruh pembuluh darah di tubuh manusia disambung memanjang, panjangnya bisa mengelilingi Bumi lebih dari dua kali!'
    }
  ];

  const QUIZ = [
    { q: 'Organ mana yang bekerja seperti pompa untuk mengalirkan darah ke seluruh tubuh?', options: ['Jantung', 'Lambung', 'Paru-paru', 'Ginjal'], answer: 'Jantung' },
    { q: 'Saat kamu menarik napas udara segar, organ mana yang mengembang?', options: ['Paru-paru', 'Hati', 'Usus', 'Otak'], answer: 'Paru-paru' },
    { q: 'Apa fungsi utama rangka tulang di dalam tubuh kita?', options: ['Membuat tubuh tegak & melindungi organ', 'Mencerna makanan menjadi bubur', 'Menyaring kotoran darah', 'Melihat warna di sekitar'], answer: 'Membuat tubuh tegak & melindungi organ' },
    { q: 'Aturan 20-20-20 bermanfaat untuk menjaga kesehatan organ apa?', options: ['Mata', 'Lambung', 'Ginjal', 'Otot'], answer: 'Mata' },
    { q: 'Putar model 3D ke belakang — organ berbentuk kacang yang menyaring darah adalah?', options: ['Ginjal', 'Otak', 'Paru-paru', 'Usus'], answer: 'Ginjal' },
    { q: 'Di lapisan Saraf & Darah, pembuluh berwarna merah bertugas membawa?', options: ['Darah kaya oksigen ke seluruh tubuh', 'Makanan yang baru dikunyah', 'Suara dari telinga', 'Cairan empedu dari hati'], answer: 'Darah kaya oksigen ke seluruh tubuh' }
  ];

  // State
  let yaw = 0.22;         // Full 360° horizontal orbit (rad)
  let pitch = 0.08;       // Vertical tilt (rad)
  let camDist = 8.4;      // Zoom distance
  let explode = 0;        // 0..100
  let autoSpin = false;
  let activePreset = 'front';
  let skinMode = 'peach'; // 'peach' (warm cutaway doll) | 'xray' (cyan glass shell like poster!)
  let cuteFaces = true;   // optional cute decal faces on the 8 main organs (PDF p.7!)
  let inspectMode = false; // zoomed-in 360° solo view of selected organ (PDF p.7!)
  let layers = { skin: true, muscles: false, skeleton: true, organs: true, vascular: false };
  let selectedId = 'heart';
  let quizActive = false;
  let quizIndex = 0;
  let quizScore = 0;
  let quizPicked = null;
  let rewardedOnce = false;

  let glState = null;

  function loadSeen() {
    try {
      const raw = window.localStorage.getItem(SEEN_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr.filter((id) => ORGANS.some((o) => o.id === id)) : [];
    } catch { return []; }
  }

  function markSeen(id) {
    const list = loadSeen();
    if (!list.includes(id)) {
      list.push(id);
      try { window.localStorage.setItem(SEEN_KEY, JSON.stringify(list)); } catch {}
    }
    return list;
  }

  function speakOrgan(o) {
    try {
      if (!window.speechSynthesis) return;
      const synth = window.speechSynthesis;
      if (synth.speaking || synth.pending) synth.cancel();
      const text = `${o.name}, bagian dari ${o.system}. ${o.func} Cara menjaganya: ${o.care.join('. ')}. Tahukah kamu? ${o.fact}`;
      const u = new SpeechSynthesisUtterance(text);
      const voices = synth.getVoices ? synth.getVoices() : [];
      const idv = voices.find((v) => /^id\b/i.test(v.lang)) || voices.find((v) => /indones/i.test(v.name));
      if (idv) u.voice = idv;
      u.lang = idv ? idv.lang : 'id-ID';
      u.rate = 0.98;
      u.pitch = 1.08;
      window.setTimeout(() => { try { synth.speak(u); } catch {} }, 30);
    } catch {}
  }

  // ==================== PROCEDURAL PBR CANVAS TEXTURES (100% OFFLINE) ====================
  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }

  function makeMuscleTextures(THREE) {
    const dc = makeCanvas(256, 256);
    const ctx = dc.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#DFBCA8');    // soft warm tendon top
    grad.addColorStop(0.11, '#C94D3B'); // warm terracotta belly
    grad.addColorStop(0.5, '#B33B2C');
    grad.addColorStop(0.89, '#C94D3B');
    grad.addColorStop(1, '#DFBCA8');    // soft warm tendon bottom
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    const bc = makeCanvas(256, 256);
    const bctx = bc.getContext('2d');
    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, 256, 256);

    // Subtle soft muscle striations (friendly museum look, NOT harsh stripes)
    for (let i = 0; i < 48; i++) {
      const x = i * 5.4;
      const alpha = 0.08 + (i % 3) * 0.04;
      ctx.strokeStyle = i % 2 === 0 ? `rgba(110,24,18,${alpha})` : `rgba(248,192,168,${alpha * 0.85})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(x + Math.sin(i * 0.6) * 3, 86, x - Math.cos(i * 0.6) * 3, 170, x, 256);
      ctx.stroke();

      bctx.strokeStyle = i % 2 === 0 ? 'rgba(65,65,65,0.28)' : 'rgba(195,195,195,0.28)';
      bctx.lineWidth = 1.4;
      bctx.beginPath();
      bctx.moveTo(x, 0);
      bctx.bezierCurveTo(x + Math.sin(i * 0.6) * 3, 86, x - Math.cos(i * 0.6) * 3, 170, x, 256);
      bctx.stroke();
    }

    const map = new THREE.CanvasTexture(dc);
    const bumpMap = new THREE.CanvasTexture(bc);
    map.encoding = THREE.sRGBEncoding;
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
    return { map, bumpMap };
  }

  function makeBoneTexture(THREE) {
    const c = makeCanvas(256, 256);
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, '#E2D3B4');
    g.addColorStop(0.5, '#EDE1C8');
    g.addColorStop(1, '#D6C29E');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 42; i++) {
      ctx.fillStyle = `rgba(148,125,92,${0.06 + (i % 3) * 0.035})`;
      ctx.beginPath();
      ctx.ellipse((i * 47) % 256, (i * 83) % 256, 18 + (i % 12), 8 + (i % 7), i * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    return t;
  }

  function makeBrainTextures(THREE) {
    const dc = makeCanvas(256, 256);
    const ctx = dc.getContext('2d');
    ctx.fillStyle = '#F79CB3';
    ctx.fillRect(0, 0, 256, 256);

    const bc = makeCanvas(256, 256);
    const bctx = bc.getContext('2d');
    bctx.fillStyle = '#C8C8C8';
    bctx.fillRect(0, 0, 256, 256);

    // Organic winding gyri/sulci swirls (replaces horizontal stripes!)
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    bctx.lineCap = 'round';
    bctx.lineJoin = 'round';
    const folds = [
      [[24,38],[52,18],[88,36],[112,62],[84,84],[42,74]],
      [[140,26],[178,16],[214,34],[232,68],[198,86],[154,72]],
      [[18,108],[58,92],[92,118],[78,154],[36,148]],
      [[112,102],[152,96],[176,130],[146,162],[108,142]],
      [[188,106],[228,96],[244,136],[212,164],[184,142]],
      [[26,184],[68,168],[102,196],[86,232],[42,226]],
      [[118,182],[162,172],[196,204],[170,236],[122,228]],
      [[202,184],[238,176],[246,216],[216,236]],
      [[64,48],[96,52],[132,32],[158,56]],
      [[78,128],[122,126],[156,112]],
      [[82,202],[132,206],[174,190]]
    ];
    folds.forEach((pts) => {
      const drawPath = (c2d) => {
        c2d.beginPath();
        c2d.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) {
          const prev = pts[i - 1], cur = pts[i];
          c2d.quadraticCurveTo(prev[0], prev[1], (prev[0] + cur[0]) / 2, (prev[1] + cur[1]) / 2);
        }
        const last = pts[pts.length - 1];
        c2d.lineTo(last[0], last[1]);
        c2d.stroke();
      };
      ctx.strokeStyle = 'rgba(182, 74, 108, 0.48)';
      ctx.lineWidth = 7;
      drawPath(ctx);
      ctx.strokeStyle = 'rgba(255, 214, 224, 0.45)';
      ctx.lineWidth = 2.5;
      drawPath(ctx);
      bctx.strokeStyle = '#363636';
      bctx.lineWidth = 8;
      drawPath(bctx);
    });
    const map = new THREE.CanvasTexture(dc);
    const bumpMap = new THREE.CanvasTexture(bc);
    map.encoding = THREE.sRGBEncoding;
    return { map, bumpMap };
  }

  function makeLungTexture(THREE) {
    const c = makeCanvas(256, 256);
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(128, 128, 20, 128, 128, 160);
    g.addColorStop(0, '#FFB5C1');
    g.addColorStop(1, '#EC7D90');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    // Soft lobule cells
    ctx.strokeStyle = 'rgba(202, 78, 102, 0.25)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 36; i++) {
      const px = (i * 59) % 256;
      const py = (i * 89) % 256;
      ctx.beginPath();
      ctx.arc(px, py, 14 + (i % 9), 0, Math.PI * 2);
      ctx.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    return t;
  }

  // Soft airy contact shadow under feet (replaces chunky plastic pedestal discs!)
  function makeShadowTexture(THREE) {
    const c = makeCanvas(128, 128);
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
    g.addColorStop(0, 'rgba(30, 64, 110, 0.28)');
    g.addColorStop(0.55, 'rgba(30, 64, 110, 0.11)');
    g.addColorStop(1, 'rgba(30, 64, 110, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }

  function makeFloorShadow(THREE, tex, scaleX, scaleZ) {
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(scaleX || 1.55, scaleZ || 0.92), mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = -2.145;
    return mesh;
  }

  // Optional cute organ decal faces (eyes + rosy cheeks + tiny smile, per PDF p.7 Gambar 6!)
  function makeCuteOrganFace(THREE, x, y, z, scale) {
    const g = new THREE.Group();
    const s = scale || 1;
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1E293B });
    const glintMat = new THREE.MeshBasicMaterial({ color: 0xFFFFFF });
    const cheekMat = new THREE.MeshBasicMaterial({ color: 0xFB7185, transparent: true, opacity: 0.55 });
    const smileMat = new THREE.MeshBasicMaterial({ color: 0x7F1D1D });
    [-0.045, 0.045].forEach((ex) => {
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.014 * s, 10, 8), eyeMat);
      e.position.set(ex * s, 0.008 * s, 0);
      const gl = new THREE.Mesh(new THREE.SphereGeometry(0.005 * s, 6, 6), glintMat);
      gl.position.set((ex + 0.004) * s, 0.013 * s, 0.01 * s);
      const ch = new THREE.Mesh(new THREE.SphereGeometry(0.015 * s, 8, 6), cheekMat);
      ch.scale.set(1.3, 0.7, 0.35);
      ch.position.set(ex * 1.45 * s, -0.015 * s, -0.002 * s);
      g.add(e, gl, ch);
    });
    const sm = new THREE.Mesh(new THREE.TorusGeometry(0.02 * s, 0.004 * s, 6, 12, Math.PI), smileMat);
    sm.rotation.z = Math.PI;
    sm.position.set(0, -0.012 * s, 0);
    g.add(sm);
    g.position.set(x, y, z);
    return g;
  }

  // ==================== BUILD HELPERS ====================
  function tagOrgan(obj, organId, clickableList, matList) {
    obj.traverse((child) => {
      if (child.isMesh) {
        child.userData.organId = organId;
        clickableList.push(child);
        if (matList && child.material && child.material.emissive) {
          matList.push(child.material);
        }
      }
    });
  }

  function createLimb(THREE, rTop, rBot, len, mat, segs) {
    const s = segs || 18;
    const g = new THREE.Group();
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, len, s), mat);
    const c1 = new THREE.Mesh(new THREE.SphereGeometry(rTop, s, 14), mat);
    const c2 = new THREE.Mesh(new THREE.SphereGeometry(rBot, s, 14), mat);
    c1.position.y = len / 2;
    c2.position.y = -len / 2;
    g.add(cyl, c1, c2);
    return g;
  }

  function createHand(THREE, side, mat, fingerScale) {
    const fs = fingerScale || 1;
    const g = new THREE.Group();
    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.095 * fs, 16, 12), mat);
    palm.scale.set(0.85, 1.05, 0.48);
    g.add(palm);
    // 4 cute fingers + thumb
    const fSpecs = [
      [-0.06, -0.09, 0.085, 0.022, 0.16],
      [-0.022, -0.105, 0.105, 0.023, 0.05],
      [0.018, -0.105, 0.10, 0.022, -0.04],
      [0.055, -0.088, 0.082, 0.02, -0.14]
    ];
    fSpecs.forEach(([fx, fy, flen, fr, rz]) => {
      const f = createLimb(THREE, fr * fs, fr * 0.78 * fs, flen * fs, mat, 10);
      f.position.set(fx * side * fs, fy * fs, 0.008);
      f.rotation.z = rz * side;
      g.add(f);
    });
    const thumb = createLimb(THREE, 0.025 * fs, 0.02 * fs, 0.075 * fs, mat, 10);
    thumb.position.set(-side * 0.088 * fs, -0.02 * fs, 0.022);
    thumb.rotation.z = side * -0.78;
    g.add(thumb);
    return g;
  }

  function createBoneHand(THREE, side, mat) {
    const g = new THREE.Group();
    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 10), mat);
    palm.scale.set(1.0, 0.9, 0.45);
    g.add(palm);
    [[-0.048, -0.08, 0.08, 0.16], [-0.016, -0.095, 0.095, 0.05], [0.016, -0.092, 0.09, -0.05], [0.046, -0.078, 0.072, -0.15]].forEach(([x, y, l, rz]) => {
      const f = createLimb(THREE, 0.013, 0.01, l, mat, 8);
      f.position.set(x * side, y, 0.005);
      f.rotation.z = rz * side;
      g.add(f);
    });
    const thumb = createLimb(THREE, 0.015, 0.012, 0.065, mat, 8);
    thumb.position.set(-side * 0.075, -0.02, 0.015);
    thumb.rotation.z = -side * 0.72;
    g.add(thumb);
    return g;
  }

  function createCuteFoot(THREE, side, mat) {
    const g = new THREE.Group();
    const arch = new THREE.Mesh(new THREE.SphereGeometry(0.115, 16, 12), mat);
    arch.scale.set(0.84, 0.52, 1.48);
    arch.position.set(0, 0, 0.06);
    g.add(arch);
    // 5 cute rounded toes
    for (let i = 0; i < 5; i++) {
      const t = new THREE.Mesh(new THREE.SphereGeometry(0.032 - i * 0.003, 10, 8), mat);
      const tx = side * (-0.06 + i * 0.03);
      t.scale.set(0.85, 0.72, 1.15);
      t.position.set(tx, -0.02, 0.215 - Math.abs(i - 0.5) * 0.012);
      g.add(t);
    }
    return g;
  }

  function createBoneTube(THREE, pts, r, mat, segs) {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
    return new THREE.Mesh(new THREE.TubeGeometry(curve, segs || 22, r, 10, false), mat);
  }

  // ==================== BUILD TRUE 3D HUMAN SCENE ====================
  function buildScene(canvas) {
    const THREE = window.THREE;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 70);

    // Balanced warm Pixar-studio 3-point lighting (prevents blown-out pale colors!)
    scene.add(new THREE.HemisphereLight(0xFFFDF8, 0x8CB9E8, 0.64));
    const key = new THREE.DirectionalLight(0xFFF4E0, 0.86);
    key.position.set(4.5, 6.2, 6.2);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x7DD3FC, 0.45);
    rim.position.set(-5.2, 3.2, -5.0);
    scene.add(rim);
    const fill = new THREE.PointLight(0xFDE68A, 0.24, 18);
    fill.position.set(-2.6, 1.4, 4.5);
    scene.add(fill);

    // Shared PBR textures (100% offline canvas)
    const musTex = makeMuscleTextures(THREE);
    const boneTex = makeBoneTexture(THREE);
    const brainTex = makeBrainTextures(THREE);
    const lungTex = makeLungTexture(THREE);

    const bodyRoot = new THREE.Group();
    bodyRoot.position.y = 0.02;
    scene.add(bodyRoot);

    // Subtle airy floor contact shadows (zero clunky plastic pedestal discs!)
    const shadowTex = makeShadowTexture(THREE);
    const shMain = makeFloorShadow(THREE, shadowTex, 1.55, 0.92);
    const shSkel = makeFloorShadow(THREE, shadowTex, 1.35, 0.80);
    const shMus = makeFloorShadow(THREE, shadowTex, 1.45, 0.85);
    const shOrg = makeFloorShadow(THREE, shadowTex, 1.15, 0.72);
    const shVasc = makeFloorShadow(THREE, shadowTex, 1.35, 0.80);
    bodyRoot.add(shMain, shSkel, shMus, shOrg, shVasc);

    const clickable = [];
    const organMats = {};
    const ensureMatList = (id) => (organMats[id] = organMats[id] || []);

    // ==================== 1. KULIT (Warm Cute Child Doll / Cyan X-Ray Shell) ====================
    const skinGroup = new THREE.Group();
    const skinPeachMat = new THREE.MeshPhysicalMaterial({
      color: 0xF0AE80, roughness: 0.44, metalness: 0.0, clearcoat: 0.06,
      transparent: true, opacity: 0.30, depthWrite: false
    });
    const skinOpaqueMat = new THREE.MeshPhysicalMaterial({
      color: 0xEEAA7C, roughness: 0.50, metalness: 0.0, clearcoat: 0.05
    });
    const skinXrayMat = new THREE.MeshPhysicalMaterial({
      color: 0x5EEAD4, roughness: 0.2, metalness: 0.05, clearcoat: 0.5,
      emissive: 0x0E7490, emissiveIntensity: 0.28,
      transparent: true, opacity: 0.34, depthWrite: false
    });
    const shortsMat = new THREE.MeshStandardMaterial({ color: 0x2F6399, roughness: 0.65, transparent: true, opacity: 0.96 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x5B321C, roughness: 0.66, transparent: true, opacity: 1.0 });
    const eyeDarkMat = new THREE.MeshStandardMaterial({ color: 0x2C1810, roughness: 0.2 });
    const eyeWhiteMat = new THREE.MeshPhysicalMaterial({ color: 0xFFFFFF, roughness: 0.14, clearcoat: 0.6 });
    const cheekMat = new THREE.MeshBasicMaterial({ color: 0xEE7F98, transparent: true, opacity: 0.5 });

    const skinHeadMeshes = [];
    const skinBodyMeshes = [];
    const addSkinHead = (m) => { skinHeadMeshes.push(m); skinGroup.add(m); return m; };
    const addSkinBody = (m) => { skinBodyMeshes.push(m); skinGroup.add(m); return m; };

    // Head (stays solid warm peach in cutaway mode — zero ghostly skull under cheeks!)
    const sHead = addSkinHead(new THREE.Mesh(new THREE.SphereGeometry(0.57, 30, 24), skinOpaqueMat));
    sHead.scale.set(0.98, 0.96, 0.92);
    sHead.position.set(0, 1.62, 0);
    // Ears
    [-0.55, 0.55].forEach((ex) => {
      const ear = addSkinHead(new THREE.Mesh(new THREE.SphereGeometry(0.115, 16, 12), skinOpaqueMat));
      ear.scale.set(0.52, 1.05, 0.75);
      ear.position.set(ex, 1.59, -0.02);
    });
    // Neck
    const sNeck = addSkinBody(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.20, 0.30, 18), skinPeachMat));
    sNeck.position.set(0, 1.07, 0);

    // Torso (smooth sculpted child shape)
    const torsoPts = [
      new THREE.Vector2(0.01, -0.32),
      new THREE.Vector2(0.47, -0.26),
      new THREE.Vector2(0.48, -0.04),
      new THREE.Vector2(0.44, 0.30),
      new THREE.Vector2(0.54, 0.78),
      new THREE.Vector2(0.47, 0.96),
      new THREE.Vector2(0.20, 1.0),
      new THREE.Vector2(0.01, 1.0)
    ];
    const sTorso = addSkinBody(new THREE.Mesh(new THREE.LatheGeometry(torsoPts, 30), skinPeachMat));
    sTorso.scale.set(1.02, 1, 0.64);

    // Arms + hands with 5 cute fingers
    [-1, 1].forEach((side) => {
      const arm = createLimb(THREE, 0.155, 0.115, 0.98, skinPeachMat, 18);
      arm.position.set(side * 0.72, 0.36, 0.01);
      arm.rotation.z = side * 0.32;
      arm.traverse((c) => { if (c.isMesh) skinBodyMeshes.push(c); });
      skinGroup.add(arm);
      const hand = createHand(THREE, side, skinPeachMat, 1.0);
      hand.position.set(side * 0.90, -0.15, 0.03);
      hand.rotation.z = side * 0.22;
      hand.traverse((c) => { if (c.isMesh) skinBodyMeshes.push(c); });
      skinGroup.add(hand);
    });

    // Legs + cute feet with toes (flush at pedestal top!)
    [-1, 1].forEach((side) => {
      const leg = createLimb(THREE, 0.205, 0.125, 1.72, skinPeachMat, 20);
      leg.position.set(side * 0.24, -1.16, 0);
      leg.rotation.z = side * -0.025;
      leg.traverse((c) => { if (c.isMesh) skinBodyMeshes.push(c); });
      skinGroup.add(leg);
      const foot = createCuteFoot(THREE, side, skinPeachMat);
      foot.position.set(side * 0.26, -2.09, 0.03);
      foot.traverse((c) => { if (c.isMesh) skinBodyMeshes.push(c); });
      skinGroup.add(foot);
    });

    // Friendly doll face details (shown in Peach mode, softened in X-Ray mode!)
    const faceExtras = new THREE.Group();
    [-0.19, 0.19].forEach((ex) => {
      const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.105, 18, 14), eyeWhiteMat);
      sclera.scale.set(0.95, 1.08, 0.65);
      sclera.position.set(ex, 1.61, 0.46);
      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.072, 16, 12), eyeDarkMat);
      iris.scale.set(0.95, 1.05, 0.5);
      iris.position.set(ex, 1.60, 0.515);
      const spark = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), new THREE.MeshBasicMaterial({ color: 0xFFFFFF }));
      spark.position.set(ex + 0.025, 1.63, 0.545);
      // Cute eyebrow
      const brow = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.016, 8, 16, Math.PI * 0.72), hairMat);
      brow.position.set(ex, 1.72, 0.47);
      brow.rotation.z = Math.PI * 0.14;
      // Rosy cheek
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), cheekMat);
      cheek.scale.set(1.25, 0.65, 0.25);
      cheek.position.set(ex * 1.48, 1.49, 0.45);
      faceExtras.add(sclera, iris, spark, brow, cheek);
    });
    // Button nose
    const sNose = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 10), skinOpaqueMat);
    sNose.scale.set(1.0, 0.85, 0.9);
    sNose.position.set(0, 1.54, 0.53);
    faceExtras.add(sNose);
    // Happy warm smile
    const smile = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.024, 10, 22, Math.PI), new THREE.MeshBasicMaterial({ color: 0xD9534F }));
    smile.rotation.z = Math.PI;
    smile.position.set(0, 1.44, 0.49);
    faceExtras.add(smile);

    // Cute sculpted brown hair (matching reference center boy!)
    const hairGroup = new THREE.Group();
    const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.585, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
    hairCap.scale.set(1.01, 0.99, 0.96);
    hairCap.position.set(0, 1.66, -0.02);
    hairCap.rotation.x = -0.22;
    hairGroup.add(hairCap);
    // Soft front bangs tufts
    [[-0.24, 1.96, 0.36, 0.16, 0.4], [-0.04, 1.99, 0.41, 0.18, 0.1], [0.18, 1.97, 0.39, 0.17, -0.22], [0.35, 1.89, 0.28, 0.14, -0.5]].forEach(([hx, hy, hz, hr, rz]) => {
      const tuft = new THREE.Mesh(new THREE.SphereGeometry(hr, 14, 12), hairMat);
      tuft.scale.set(1.15, 0.82, 0.72);
      tuft.position.set(hx, hy, hz);
      tuft.rotation.z = rz;
      hairGroup.add(tuft);
    });
    // Back hair fullness
    const backHair = new THREE.Mesh(new THREE.SphereGeometry(0.52, 18, 14), hairMat);
    backHair.scale.set(1.02, 0.95, 0.72);
    backHair.position.set(0, 1.62, -0.22);
    hairGroup.add(backHair);
    faceExtras.add(hairGroup);

    // Cute blue shorts on outer doll (like the center figure in the poster!)
    const shortsGroup = new THREE.Group();
    const waistband = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.48, 0.28, 24), shortsMat);
    waistband.scale.set(1.0, 1, 0.68);
    waistband.position.set(0, -0.18, 0);
    shortsGroup.add(waistband);
    [-0.22, 0.22].forEach((lx) => {
      const legShort = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.23, 0.38, 20), shortsMat);
      legShort.scale.set(1.0, 1, 0.85);
      legShort.position.set(lx, -0.44, 0);
      shortsGroup.add(legShort);
    });
    faceExtras.add(shortsGroup);

    skinGroup.add(faceExtras);
    bodyRoot.add(skinGroup);

    // ==================== 2. OTOT (Sculpted Solid Anatomical Muscle Figure — Zero Gaps!) ====================
    const muscleGroup = new THREE.Group();
    const musMat = new THREE.MeshStandardMaterial({
      color: 0xFFFFFF, map: musTex.map, bumpMap: musTex.bumpMap, bumpScale: 0.025,
      roughness: 0.46, metalness: 0.03, emissive: 0x000000
    });
    const musDark = new THREE.MeshStandardMaterial({
      color: 0xE8C8BE, map: musTex.map, bumpMap: musTex.bumpMap, bumpScale: 0.028,
      roughness: 0.50, metalness: 0.03, emissive: 0x000000
    });
    const tendonMat = new THREE.MeshStandardMaterial({
      color: 0xE8D4C2, roughness: 0.44, metalness: 0.02, emissive: 0x000000
    });

    // Friendly sculpted muscular head (soft warm face + cute nose + smile!)
    const mHead = new THREE.Mesh(new THREE.SphereGeometry(0.51, 26, 22), musMat);
    mHead.scale.set(0.95, 0.96, 0.91);
    mHead.position.set(0, 1.62, 0);
    muscleGroup.add(mHead);
    [-0.48, 0.48].forEach((ex) => {
      const mEar = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), musDark);
      mEar.scale.set(0.52, 1.05, 0.72);
      mEar.position.set(ex, 1.59, -0.02);
      muscleGroup.add(mEar);
    });
    // Friendly warm brown eyes with soft orbicularis contour & eyebrows
    [-0.175, 0.175].forEach((ex) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.108, 0.022, 8, 18), musDark);
      ring.position.set(ex, 1.62, 0.415);
      const ew = new THREE.Mesh(new THREE.SphereGeometry(0.088, 14, 12), eyeWhiteMat);
      ew.scale.set(0.95, 1.02, 0.6);
      ew.position.set(ex, 1.62, 0.425);
      const ir = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 10), eyeDarkMat);
      ir.position.set(ex, 1.615, 0.472);
      const sp = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), new THREE.MeshBasicMaterial({ color: 0xFFFFFF }));
      sp.position.set(ex + 0.02, 1.64, 0.50);
      const brow = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.015, 8, 14, Math.PI * 0.72), musDark);
      brow.position.set(ex, 1.72, 0.44);
      brow.rotation.z = Math.PI * 0.14;
      muscleGroup.add(ring, ew, ir, sp, brow);
    });
    // Cute nose + warm gentle smile (never scary!)
    const mNose = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 10), musDark);
    mNose.scale.set(0.95, 0.88, 1.0);
    mNose.position.set(0, 1.54, 0.48);
    const mSmile = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.02, 8, 18, Math.PI), new THREE.MeshStandardMaterial({ color: 0x8F2D24, roughness: 0.45 }));
    mSmile.rotation.z = Math.PI;
    mSmile.position.set(0, 1.45, 0.44);
    muscleGroup.add(mNose, mSmile);
    // Subtle cream aponeurosis crown cap
    const galea = new THREE.Mesh(new THREE.SphereGeometry(0.514, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.36), tendonMat);
    galea.scale.set(0.93, 0.96, 0.89);
    galea.position.set(0, 1.63, -0.02);
    muscleGroup.add(galea);

    // SOLID sculpted muscular neck (eliminates floating head / stick neck!)
    const mNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.21, 0.34, 20), musDark);
    mNeck.position.set(0, 1.08, -0.01);
    muscleGroup.add(mNeck);
    [-1, 1].forEach((side) => {
      const scm = createLimb(THREE, 0.048, 0.042, 0.32, musMat, 12);
      scm.position.set(side * 0.095, 1.07, 0.075);
      scm.rotation.z = side * 0.32;
      muscleGroup.add(scm);
    });

    // SOLID anatomical Lathe torso + pelvis (ZERO gaps from front, side, OR back!)
    const mTorsoPts = [
      new THREE.Vector2(0.01, -0.34),
      new THREE.Vector2(0.41, -0.28),
      new THREE.Vector2(0.44, -0.06),
      new THREE.Vector2(0.39, 0.26),
      new THREE.Vector2(0.49, 0.72),
      new THREE.Vector2(0.44, 0.92),
      new THREE.Vector2(0.21, 0.98),
      new THREE.Vector2(0.01, 0.98)
    ];
    const mCore = new THREE.Mesh(new THREE.LatheGeometry(mTorsoPts, 28), musDark);
    mCore.scale.set(1.04, 1, 0.64);
    muscleGroup.add(mCore);

    // Subtle cream linea alba (center front seam)
    const linea = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.66, 0.05), tendonMat);
    linea.position.set(0, 0.22, 0.275);
    muscleGroup.add(linea);

    // Flush cream thoracolumbar fascia diamond (posterior lower back!)
    const fascia = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.36, 4), tendonMat);
    fascia.scale.set(0.95, 1.0, 0.16);
    fascia.rotation.z = Math.PI;
    fascia.position.set(0, 0.14, -0.255);
    muscleGroup.add(fascia);
    // Subtle center spine groove on back
    const backGroove = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.72, 0.04), musDark);
    backGroove.position.set(0, 0.56, -0.25);
    muscleGroup.add(backGroove);

    // Low-profile sculpted muscle relief (flush against solid core!)
    [-1, 1].forEach((side) => {
      // Fan Pectoral
      const pec = new THREE.Mesh(new THREE.SphereGeometry(0.215, 20, 14), musMat);
      pec.scale.set(1.16, 0.72, 0.44);
      pec.position.set(side * 0.21, 0.66, 0.19);
      muscleGroup.add(pec);
      // Back trapezius (upper shoulder slope)
      const trap = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), musMat);
      trap.scale.set(1.1, 0.92, 0.4);
      trap.position.set(side * 0.15, 0.80, -0.18);
      trap.rotation.z = side * -0.44;
      muscleGroup.add(trap);
      // Back latissimus dorsi (smooth V-shape flush to torso)
      const lat = new THREE.Mesh(new THREE.SphereGeometry(0.23, 16, 12), musMat);
      lat.scale.set(0.92, 1.24, 0.42);
      lat.position.set(side * 0.24, 0.44, -0.17);
      lat.rotation.z = side * 0.24;
      muscleGroup.add(lat);
      // Back gluteus maximus (friendly sculpted rounded contour)
      const glute = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 14), musMat);
      glute.scale.set(0.98, 0.92, 0.72);
      glute.position.set(side * 0.20, -0.19, -0.16);
      muscleGroup.add(glute);

      // Shoulders (deltoid cap)
      const delt = new THREE.Mesh(new THREE.SphereGeometry(0.168, 18, 14), musMat);
      delt.scale.set(1.05, 1.05, 0.86);
      delt.position.set(side * 0.52, 0.80, 0);
      muscleGroup.add(delt);
      // Upper arm
      const bi = createLimb(THREE, 0.112, 0.092, 0.46, musMat, 16);
      bi.position.set(side * 0.64, 0.50, 0.01);
      bi.rotation.z = side * 0.30;
      muscleGroup.add(bi);
      // Forearm
      const fa = createLimb(THREE, 0.092, 0.068, 0.46, musDark, 16);
      fa.position.set(side * 0.78, 0.10, 0.02);
      fa.rotation.z = side * 0.28;
      muscleGroup.add(fa);
      // Wrist tendon cuff
      const wTend = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.058, 0.055, 12), tendonMat);
      wTend.position.set(side * 0.86, -0.09, 0.03);
      wTend.rotation.z = side * 0.24;
      muscleGroup.add(wTend);
      // Muscle hand
      const mHand = createHand(THREE, side, musDark, 0.95);
      mHand.position.set(side * 0.90, -0.16, 0.03);
      mHand.rotation.z = side * 0.22;
      muscleGroup.add(mHand);

      // Thigh quadriceps (smoothly meets pelvis!)
      const th = createLimb(THREE, 0.172, 0.122, 0.82, musMat, 18);
      th.position.set(side * 0.225, -0.66, 0.01);
      muscleGroup.add(th);
      // Kneecap warm tendon patch
      const kTend = new THREE.Mesh(new THREE.SphereGeometry(0.092, 14, 12), tendonMat);
      kTend.scale.set(0.92, 1.22, 0.52);
      kTend.position.set(side * 0.235, -1.07, 0.08);
      muscleGroup.add(kTend);
      // Calf gastrocnemius reaching seamlessly DOWN into ankle!
      const ca = createLimb(THREE, 0.125, 0.072, 0.96, musDark, 18);
      ca.position.set(side * 0.245, -1.56, -0.01);
      muscleGroup.add(ca);
      // Soft Achilles tendon strip flush on back ankle
      const ach = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.032, 0.36, 10), tendonMat);
      ach.position.set(side * 0.245, -1.88, -0.055);
      muscleGroup.add(ach);
      // Solid ankle joint directly into foot!
      const mAnkle = new THREE.Mesh(new THREE.SphereGeometry(0.076, 12, 10), musDark);
      mAnkle.position.set(side * 0.25, -2.02, 0.0);
      muscleGroup.add(mAnkle);
      // Muscle foot flush on pedestal
      const mFoot = createCuteFoot(THREE, side, musDark);
      mFoot.position.set(side * 0.26, -2.09, 0.03);
      muscleGroup.add(mFoot);
    });
    // 6-pack abs (gentle rounded relief flush on core)
    for (let r = 0; r < 3; r++) {
      [-0.105, 0.105].forEach((ax) => {
        const ab = new THREE.Mesh(new THREE.SphereGeometry(0.098, 14, 12), musMat);
        ab.scale.set(1.06, 0.88, 0.44);
        ab.position.set(ax, 0.39 - r * 0.195, 0.235);
        muscleGroup.add(ab);
      });
    }
    tagOrgan(muscleGroup, 'muscles', clickable, ensureMatList('muscles'));
    bodyRoot.add(muscleGroup);

    // ==================== 3. RANGKA TULANG (Warm Ivory Museum Skeleton) ====================
    const skelGroup = new THREE.Group();
    const boneMat = new THREE.MeshStandardMaterial({
      color: 0xFFFFFF, map: boneTex, roughness: 0.38, metalness: 0.04, emissive: 0x000000
    });
    const cartMat = new THREE.MeshStandardMaterial({ color: 0x9FB4C7, roughness: 0.48 }); // light blue-grey costal cartilage (PDF p.4!)
    const socketMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9 });

    // Skull cranium + brow + cheekbones + jaw + cute smiling teeth!
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.455, 28, 22), boneMat);
    skull.scale.set(0.95, 0.96, 0.94);
    skull.position.set(0, 1.66, -0.02);
    skelGroup.add(skull);
    const jaw = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.175, 0.21, 18), boneMat);
    jaw.scale.set(1.06, 1, 0.86);
    jaw.position.set(0, 1.32, 0.06);
    skelGroup.add(jaw);
    // Cute rounded teeth arc
    const teeth = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.036, 8, 16, Math.PI), new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.25 }));
    teeth.rotation.x = Math.PI / 2;
    teeth.rotation.z = Math.PI;
    teeth.position.set(0, 1.34, 0.19);
    skelGroup.add(teeth);
    // Friendly rounded eye sockets
    [-0.155, 0.155].forEach((ex) => {
      const sock = new THREE.Mesh(new THREE.SphereGeometry(0.112, 16, 12), socketMat);
      sock.scale.set(1.0, 0.96, 0.55);
      sock.position.set(ex, 1.59, 0.34);
      skelGroup.add(sock);
      const cheekB = new THREE.Mesh(new THREE.SphereGeometry(0.082, 12, 10), boneMat);
      cheekB.scale.set(1.2, 0.65, 0.72);
      cheekB.position.set(ex * 1.48, 1.47, 0.28);
      skelGroup.add(cheekB);
    });
    const nasal = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.10, 6), socketMat);
    nasal.position.set(0, 1.47, 0.39);
    skelGroup.add(nasal);

    // S-curved spine (15 vertebrae + dorsal spinous bumps!)
    for (let i = 0; i < 15; i++) {
      const t = i / 14;
      const vy = 1.18 - i * 0.108;
      const vz = -0.15 + Math.sin(t * Math.PI * 1.65) * 0.045;
      const v = new THREE.Mesh(new THREE.CylinderGeometry(0.068 + t * 0.025, 0.072 + t * 0.025, 0.076, 12), boneMat);
      v.position.set(0, vy, vz);
      const sp = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.055, 0.085), boneMat);
      sp.position.set(0, vy - 0.01, vz - 0.075);
      skelGroup.add(v, sp);
    }
    // Clavicles (collarbones) & back shoulder blades (scapulae!)
    [-1, 1].forEach((side) => {
      const cl = createBoneTube(THREE, [[side * 0.06, 0.90, 0.18], [side * 0.26, 0.93, 0.14], [side * 0.48, 0.87, 0.03]], 0.03, boneMat, 14);
      skelGroup.add(cl);
      const scap = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.28, 3), boneMat);
      scap.scale.set(1.1, 1.0, 0.22);
      scap.rotation.z = Math.PI + side * 0.22;
      scap.position.set(side * 0.24, 0.72, -0.21);
      skelGroup.add(scap);
    });
    // Flat sternum
    const stern = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.56, 0.048), boneMat);
    stern.position.set(0, 0.62, 0.235);
    skelGroup.add(stern);

    // 7 curved 3D rib pairs wrapping smoothly to sternum
    for (let i = 0; i < 7; i++) {
      const ry = 0.86 - i * 0.102;
      const rw = 0.34 + Math.sin((i / 6) * Math.PI) * 0.08;
      const rd = 0.21 + Math.sin((i / 6) * Math.PI) * 0.045;
      [-1, 1].forEach((side) => {
        const endZ = i < 5 ? 0.22 : 0.14;
        const endX = i < 5 ? side * 0.05 : side * 0.18;
        const rib = createBoneTube(THREE, [
          [0, ry + 0.03, -0.15],
          [side * rw * 0.72, ry + 0.01, -0.12],
          [side * rw, ry - 0.03, 0.04],
          [side * rw * 0.68, ry - 0.05, rd],
          [endX, ry - 0.04, endZ]
        ], 0.024, i < 5 ? boneMat : cartMat, 18);
        skelGroup.add(rib);
      });
    }

    // Butterfly pelvis (iliac wings + sacrum + pubic arch)
    [-1, 1].forEach((side) => {
      const wingShape = new THREE.Shape();
      wingShape.moveTo(0, -0.05);
      wingShape.bezierCurveTo(side * 0.22, 0.18, side * 0.42, 0.06, side * 0.34, -0.18);
      wingShape.bezierCurveTo(side * 0.26, -0.32, side * 0.10, -0.34, side * 0.04, -0.18);
      wingShape.closePath();
      const wingGeo = new THREE.ExtrudeGeometry(wingShape, { depth: 0.08, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 3 });
      wingGeo.center();
      const wing = new THREE.Mesh(wingGeo, boneMat);
      wing.position.set(side * 0.20, -0.22, -0.02);
      wing.rotation.y = side * -0.22;
      skelGroup.add(wing);
    });
    const sacrum = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.22, 8), boneMat);
    sacrum.rotation.x = Math.PI;
    sacrum.position.set(0, -0.22, -0.11);
    skelGroup.add(sacrum);

    // Arm bones (humerus + dual forearm radius/ulna + skeleton hands) & leg bones (femur + patella + tibia/fibula + feet!)
    [-1, 1].forEach((side) => {
      const hum = createLimb(THREE, 0.056, 0.044, 0.50, boneMat, 12);
      hum.position.set(side * 0.63, 0.54, 0);
      hum.rotation.z = side * 0.32;
      skelGroup.add(hum);
      // Elbow joint knob
      const elb = new THREE.Mesh(new THREE.SphereGeometry(0.054, 12, 10), boneMat);
      elb.position.set(side * 0.72, 0.31, 0.01);
      skelGroup.add(elb);
      // Dual radius & ulna
      const rad = createLimb(THREE, 0.024, 0.022, 0.44, boneMat, 10);
      rad.position.set(side * 0.78, 0.09, 0.028);
      rad.rotation.z = side * 0.27;
      const uln = createLimb(THREE, 0.026, 0.019, 0.44, boneMat, 10);
      uln.position.set(side * 0.82, 0.09, 0.0);
      uln.rotation.z = side * 0.27;
      skelGroup.add(rad, uln);
      const bHand = createBoneHand(THREE, side, boneMat);
      bHand.position.set(side * 0.89, -0.14, 0.02);
      bHand.rotation.z = side * 0.22;
      skelGroup.add(bHand);

      // Hip ball + Femur
      const hip = new THREE.Mesh(new THREE.SphereGeometry(0.082, 12, 10), boneMat);
      hip.position.set(side * 0.22, -0.34, 0);
      const fem = createLimb(THREE, 0.064, 0.052, 0.74, boneMat, 14);
      fem.position.set(side * 0.23, -0.71, 0);
      // Kneecap
      const pat = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), boneMat);
      pat.scale.set(0.95, 0.9, 0.55);
      pat.position.set(side * 0.235, -1.08, 0.068);
      // Tibia + Fibula
      const tib = createLimb(THREE, 0.05, 0.04, 0.86, boneMat, 12);
      tib.position.set(side * 0.235, -1.56, 0);
      const fib = createLimb(THREE, 0.02, 0.017, 0.82, boneMat, 8);
      fib.position.set(side * 0.295, -1.56, -0.02);
      // Cute bony foot
      const bFoot = createCuteFoot(THREE, side, boneMat);
      bFoot.scale.set(0.86, 0.72, 0.92);
      bFoot.position.set(side * 0.26, -2.09, 0.03);
      skelGroup.add(hip, fem, pat, tib, fib, bFoot);
    });
    tagOrgan(skelGroup, 'skeleton', clickable, ensureMatList('skeleton'));
    bodyRoot.add(skelGroup);

    // ==================== 4. ORGAN DALAM (8 Aset Modular Sesuai Blueprint PDF!) ====================
    const organGroup = new THREE.Group();
    const organFaces = [];
    const organMap = {};
    const addFace = (parent, x, y, z, s) => {
      const f = makeCuteOrganFace(THREE, x, y, z, s);
      organFaces.push(f);
      parent.add(f);
    };

    // 1. Brain (hemisfer + lipatan gyri + cerebellum + batang otak — PDF p.8!)
    const brainG = new THREE.Group();
    const brainMat = new THREE.MeshPhysicalMaterial({
      color: 0xFFFFFF, map: brainTex.map, bumpMap: brainTex.bumpMap, bumpScale: 0.045,
      roughness: 0.48, clearcoat: 0.25, emissive: 0x000000
    });
    [-0.115, 0.115].forEach((bx) => {
      const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.245, 26, 22), brainMat);
      lobe.scale.set(0.84, 0.98, 1.15);
      lobe.position.set(bx, 1.72, -0.02);
      brainG.add(lobe);
    });
    const cereb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 18, 14), brainMat);
    cereb.scale.set(1.22, 0.72, 0.78);
    cereb.position.set(0, 1.49, -0.20);
    const brainStem = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.044, 0.18, 12), new THREE.MeshStandardMaterial({ color: 0xF9A8D4, roughness: 0.48 }));
    brainStem.position.set(0, 1.41, -0.08);
    brainStem.rotation.x = 0.22;
    brainG.add(cereb, brainStem);
    addFace(brainG, 0, 1.70, 0.275, 1.45);
    tagOrgan(brainG, 'brain', clickable, ensureMatList('brain'));
    organMap.brain = brainG;
    organGroup.add(brainG);

    // 2. Eyes (sclera + cornea clearcoat 1.0 + 4 pink eye muscles + yellow optic nerve — PDF p.8!)
    const eyesG = new THREE.Group();
    const eyeIrisMat = new THREE.MeshStandardMaterial({ color: 0x0EA5E9, roughness: 0.16, emissive: 0x000000 });
    const opticMat = new THREE.MeshStandardMaterial({ color: 0xFDE047, roughness: 0.42 });
    const eMusMat = new THREE.MeshStandardMaterial({ color: 0xF472B6, roughness: 0.48 });
    [-0.155, 0.155].forEach((ex) => {
      const ew = new THREE.Mesh(new THREE.SphereGeometry(0.088, 18, 14), eyeWhiteMat);
      ew.position.set(ex, 1.59, 0.36);
      const ir = new THREE.Mesh(new THREE.SphereGeometry(0.052, 14, 12), eyeIrisMat);
      ir.position.set(ex, 1.59, 0.422);
      const pu = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10), new THREE.MeshBasicMaterial({ color: 0x0F172A }));
      pu.position.set(ex, 1.59, 0.455);
      const sp = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 8), new THREE.MeshBasicMaterial({ color: 0xFFFFFF }));
      sp.position.set(ex + 0.02, 1.615, 0.468);
      // 4 pita otot penggerak mata di belakang bola mata
      [[0, 0.068], [0, -0.068], [0.068, 0], [-0.068, 0]].forEach(([ox, oy]) => {
        const band = createBoneTube(THREE, [[ex + ox, 1.59 + oy, 0.34], [ex + ox * 0.55, 1.59 + oy * 0.55, 0.24], [ex * 0.8, 1.59, 0.16]], 0.012, eMusMat, 8);
        eyesG.add(band);
      });
      const nerve = createBoneTube(THREE, [[ex, 1.59, 0.28], [ex * 0.5, 1.60, 0.15], [0, 1.61, 0.05]], 0.018, opticMat, 10);
      eyesG.add(ew, ir, pu, sp, nerve);
    });
    tagOrgan(eyesG, 'eyes', clickable, ensureMatList('eyes'));
    organMap.eyes = eyesG;
    organGroup.add(eyesG);

    // 3. Paru-paru & Trakea (cincin trakea + bronkus + paru salmon membulat — PDF p.8!)
    const trachMat = new THREE.MeshStandardMaterial({ color: 0xFDA4AF, roughness: 0.42 });
    const lungsG = new THREE.Group();
    lungsG.position.set(0, 0.56, 0.02);
    const trachLocal = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.056, 0.42, 14), trachMat);
    trachLocal.position.set(0, 0.37, 0.01);
    lungsG.add(trachLocal);
    for (let r = 0; r < 5; r++) {
      const tr = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.012, 8, 16), new THREE.MeshStandardMaterial({ color: 0xFFF1F2, roughness: 0.35 }));
      tr.rotation.x = Math.PI / 2;
      tr.position.set(0, 0.22 + r * 0.072, 0.01);
      lungsG.add(tr);
    }
    lungsG.add(
      createBoneTube(THREE, [[0, 0.18, 0.01], [0.16, 0.08, 0.01]], 0.028, trachMat, 8),
      createBoneTube(THREE, [[0, 0.18, 0.01], [-0.16, 0.08, 0.01]], 0.028, trachMat, 8)
    );
    const lungMat = new THREE.MeshPhysicalMaterial({
      color: 0xFFFFFF, map: lungTex, roughness: 0.38, clearcoat: 0.28, emissive: 0x000000
    });
    const lungR = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 20), lungMat);
    lungR.scale.set(0.84, 1.44, 0.72);
    lungR.position.set(-0.225, 0, 0);
    const lungL = new THREE.Mesh(new THREE.SphereGeometry(0.20, 24, 20), lungMat);
    lungL.scale.set(0.82, 1.34, 0.72);
    lungL.position.set(0.225, -0.02, 0);
    lungsG.add(lungR, lungL);
    addFace(lungsG, -0.225, -0.02, 0.165, 1.0);
    addFace(lungsG, 0.225, -0.03, 0.155, 0.92);
    tagOrgan(lungsG, 'lungs', clickable, ensureMatList('lungs'));
    organMap.lungs = lungsG;
    organGroup.add(lungsG);

    // 4. Jantung (kerucut miring kiri + lengkung Aorta 3 cabang + Vena Kava + Arteri Pulmonalis — PDF p.8!)
    const heartG = new THREE.Group();
    heartG.position.set(0.085, 0.50, 0.145);
    const hShape = new THREE.Shape();
    hShape.moveTo(0, -0.14);
    hShape.bezierCurveTo(0.145, -0.04, 0.18, 0.12, 0.08, 0.14);
    hShape.bezierCurveTo(0.02, 0.15, 0, 0.09, 0, 0.07);
    hShape.bezierCurveTo(0, 0.09, -0.02, 0.15, -0.08, 0.14);
    hShape.bezierCurveTo(-0.18, 0.12, -0.145, -0.04, 0, -0.14);
    const hGeo = new THREE.ExtrudeGeometry(hShape, { depth: 0.09, bevelEnabled: true, bevelSegments: 5, steps: 1, bevelSize: 0.045, bevelThickness: 0.045 });
    hGeo.center();
    const heartMat = new THREE.MeshPhysicalMaterial({ color: 0xE63946, roughness: 0.26, clearcoat: 0.65, emissive: 0x220000 });
    const hMesh = new THREE.Mesh(hGeo, heartMat);
    hMesh.rotation.z = -0.16;
    const aortaMat = new THREE.MeshStandardMaterial({ color: 0xDC2626, roughness: 0.3 });
    const venaMat = new THREE.MeshStandardMaterial({ color: 0x2563EB, roughness: 0.3 });
    const arch = createBoneTube(THREE, [[0, 0.10, 0], [0.01, 0.23, -0.01], [-0.07, 0.23, -0.03], [-0.08, 0.11, -0.04]], 0.034, aortaMat, 14);
    // 3 cabang kecil atas lengkung aorta
    [-0.045, -0.01, 0.025].forEach((bx) => {
      const br = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.08, 8), aortaMat);
      br.position.set(bx, 0.275, -0.02);
      heartG.add(br);
    });
    const svc = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.16, 10), venaMat);
    svc.position.set(-0.11, 0.16, -0.02);
    // Arteri pulmonalis biru melintang rapi di bagian atas jantung (tidak menutup wajah!)
    const pulm = createBoneTube(THREE, [[-0.03, 0.135, 0.055], [0.05, 0.165, 0.06], [0.125, 0.155, 0.02]], 0.022, venaMat, 10);
    heartG.add(hMesh, arch, svc, pulm);
    addFace(heartG, 0.01, -0.005, 0.095, 1.0);
    tagOrgan(heartG, 'heart', clickable, ensureMatList('heart'));
    organMap.heart = heartG;
    organGroup.add(heartG);

    // 5. Hati & Kantung Empedu hijau (PDF p.8!)
    const liverG = new THREE.Group();
    const liverMat = new THREE.MeshPhysicalMaterial({ color: 0x9C3D28, roughness: 0.30, clearcoat: 0.5, emissive: 0x000000 });
    const livR = new THREE.Mesh(new THREE.SphereGeometry(0.20, 22, 16), liverMat);
    livR.scale.set(1.22, 0.68, 0.72);
    livR.position.set(-0.15, 0.19, 0.10);
    livR.rotation.z = 0.20;
    const livL = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), liverMat);
    livL.scale.set(1.3, 0.58, 0.65);
    livL.position.set(0.02, 0.24, 0.10);
    const gall = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), new THREE.MeshPhysicalMaterial({ color: 0x22C55E, roughness: 0.26, clearcoat: 0.5 }));
    gall.scale.set(0.85, 1.32, 0.85);
    gall.position.set(-0.15, 0.08, 0.13);
    liverG.add(livR, livL, gall);
    addFace(liverG, -0.14, 0.20, 0.245, 1.05);
    tagOrgan(liverG, 'liver', clickable, ensureMatList('liver'));
    organMap.liver = liverG;
    organGroup.add(liverG);

    // 6. Lambung (esofagus pendek + kantong J + duodenum — PDF p.8!)
    const stomG = new THREE.Group();
    const stomMat = new THREE.MeshPhysicalMaterial({ color: 0xF5A89C, roughness: 0.42, clearcoat: 0.32, emissive: 0x000000 });
    const esoph = createBoneTube(THREE, [[0.01, 0.52, 0.02], [0.02, 0.38, 0.04], [0.03, 0.32, 0.05]], 0.032, stomMat, 10);
    const stomMesh = createBoneTube(THREE, [
      [0.03, 0.33, 0.05],
      [0.16, 0.22, 0.06],
      [0.21, 0.11, 0.06],
      [0.12, 0.06, 0.06],
      [0.01, 0.10, 0.05]
    ], 0.098, stomMat, 22);
    const duod = createBoneTube(THREE, [[0.01, 0.10, 0.05], [-0.06, 0.08, 0.05], [-0.08, 0.01, 0.06]], 0.038, stomMat, 8);
    stomG.add(esoph, stomMesh, duod);
    addFace(stomG, 0.16, 0.16, 0.16, 0.95);
    tagOrgan(stomG, 'stomach', clickable, ensureMatList('stomach'));
    organMap.stomach = stomG;
    organGroup.add(stomG);

    // 7. Ginjal & Ureter (kanan sedikit lebih rendah + aorta/vena + 2 ureter krem — PDF p.8!)
    const kidG = new THREE.Group();
    const kidMat = new THREE.MeshPhysicalMaterial({ color: 0x8F2D24, roughness: 0.32, clearcoat: 0.46, emissive: 0x000000 });
    const ureterMat = new THREE.MeshStandardMaterial({ color: 0xFDE68A, roughness: 0.45 });
    const renA = createBoneTube(THREE, [[-0.20, 0.06, -0.13], [0, 0.06, -0.10], [0.20, 0.04, -0.13]], 0.018, aortaMat, 10);
    const renV = createBoneTube(THREE, [[-0.20, 0.02, -0.14], [0, 0.02, -0.11], [0.20, 0.00, -0.14]], 0.018, venaMat, 10);
    const kStemA = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.36, 10), aortaMat);
    kStemA.position.set(-0.025, 0.02, -0.10);
    const kStemV = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.36, 10), venaMat);
    kStemV.position.set(0.025, 0.02, -0.11);
    kidG.add(renA, renV, kStemA, kStemV);
    [-0.21, 0.21].forEach((kx) => {
      const ky = kx < 0 ? 0.03 : 0.06; // Right kidney slightly lower than left!
      const k = new THREE.Mesh(new THREE.SphereGeometry(0.092, 18, 14), kidMat);
      k.scale.set(0.76, 1.32, 0.72);
      k.position.set(kx, ky, -0.13);
      k.rotation.z = kx < 0 ? 0.22 : -0.22;
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), new THREE.MeshStandardMaterial({ color: 0xFBBF24, roughness: 0.42 }));
      cap.position.set(kx, ky + 0.115, -0.13);
      // Saluran ureter krem kekuningan menjulur ke bawah
      const ureter = createBoneTube(THREE, [[kx * 0.72, ky - 0.04, -0.12], [kx * 0.48, -0.16, -0.10], [kx * 0.35, -0.28, -0.07]], 0.013, ureterMat, 10);
      kidG.add(k, cap, ureter);
      addFace(kidG, kx, ky, -0.20, 0.75);
    });
    tagOrgan(kidG, 'kidneys', clickable, ensureMatList('kidneys'));
    organMap.kidneys = kidG;
    organGroup.add(kidG);

    // 8. Usus Halus (krem) + Usus Besar Haustra (terakota) + Rektum (PDF p.8!)
    const intG = new THREE.Group();
    const intMat = new THREE.MeshPhysicalMaterial({ color: 0xF7BFA8, roughness: 0.4, clearcoat: 0.24, emissive: 0x000000 });
    const coil = createBoneTube(THREE, [
      [-0.16, -0.02, 0.09], [0.16, -0.03, 0.10],
      [-0.17, -0.09, 0.10], [0.17, -0.11, 0.10],
      [-0.15, -0.17, 0.09], [0.15, -0.19, 0.10],
      [-0.13, -0.25, 0.08], [0.09, -0.27, 0.07]
    ], 0.048, intMat, 56);
    const colonMat = new THREE.MeshPhysicalMaterial({ color: 0xD97068, roughness: 0.38, clearcoat: 0.3, emissive: 0x000000 });
    const colonPts = [
      [-0.24, -0.27, 0.07], [-0.26, -0.12, 0.08], [-0.24, 0.01, 0.09],
      [-0.08, 0.03, 0.10], [0.08, 0.03, 0.10], [0.24, 0.01, 0.09],
      [0.26, -0.12, 0.08], [0.24, -0.27, 0.07]
    ];
    const colon = createBoneTube(THREE, colonPts, 0.06, colonMat, 44);
    const rectum = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.04, 0.13, 12), colonMat);
    rectum.position.set(0.0, -0.34, 0.05);
    intG.add(coil, colon, rectum);
    const cCurve = new THREE.CatmullRomCurve3(colonPts.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
    for (let i = 0; i <= 16; i++) {
      const pt = cCurve.getPoint(i / 16);
      const pouch = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), colonMat);
      pouch.position.copy(pt);
      intG.add(pouch);
    }
    addFace(intG, 0, -0.12, 0.155, 1.1);
    tagOrgan(intG, 'intestine', clickable, ensureMatList('intestine'));
    organMap.intestine = intG;
    organGroup.add(intG);

    bodyRoot.add(organGroup);

    // ==================== 5. SARAF & PEMBULUH DARAH (Matching poster bottom-left card!) ====================
    const vascGroup = new THREE.Group();
    const vRed = new THREE.MeshStandardMaterial({ color: 0xEF4444, roughness: 0.3, emissive: 0x450A0A, emissiveIntensity: 0.25 });
    const vBlue = new THREE.MeshStandardMaterial({ color: 0x3B82F6, roughness: 0.3, emissive: 0x172554, emissiveIntensity: 0.25 });
    const vNerve = new THREE.MeshStandardMaterial({ color: 0xFACC15, roughness: 0.32, emissive: 0x713F12, emissiveIntensity: 0.28 });

    // Central spinal cord + descending aorta + inferior vena cava
    vascGroup.add(
      createBoneTube(THREE, [[0, 1.48, -0.12], [0, 0.6, -0.13], [0, -0.22, -0.12]], 0.022, vNerve, 20),
      createBoneTube(THREE, [[-0.04, 0.56, 0.04], [-0.045, 0.1, -0.02], [-0.04, -0.26, 0.0]], 0.024, vRed, 16),
      createBoneTube(THREE, [[0.04, 0.56, 0.03], [0.045, 0.1, -0.03], [0.04, -0.26, -0.01]], 0.024, vBlue, 16)
    );
    // Branches into neck/brain, arms, torso ribs, and legs!
    [-1, 1].forEach((side) => {
      // Carotid/jugular up to brain
      vascGroup.add(
        createBoneTube(THREE, [[side * 0.04, 0.85, 0.04], [side * 0.08, 1.25, 0.03], [side * 0.14, 1.56, 0.0]], 0.015, vRed, 12),
        createBoneTube(THREE, [[side * 0.09, 0.85, 0.02], [side * 0.12, 1.25, 0.01], [side * 0.18, 1.52, -0.02]], 0.014, vBlue, 12)
      );
      // Arm arteries, veins & nerves
      vascGroup.add(
        createBoneTube(THREE, [[side * 0.05, 0.78, 0.03], [side * 0.48, 0.82, 0.02], [side * 0.72, 0.34, 0.02], [side * 0.88, -0.14, 0.03]], 0.015, vRed, 18),
        createBoneTube(THREE, [[side * 0.05, 0.74, 0.01], [side * 0.48, 0.77, 0.0], [side * 0.76, 0.32, 0.01], [side * 0.91, -0.14, 0.02]], 0.014, vBlue, 18),
        createBoneTube(THREE, [[0, 0.86, -0.11], [side * 0.45, 0.84, -0.02], [side * 0.69, 0.36, -0.01], [side * 0.86, -0.12, 0.01]], 0.012, vNerve, 18)
      );
      // Leg arteries, veins & sciatic nerves
      vascGroup.add(
        createBoneTube(THREE, [[side * 0.04, -0.26, 0.0], [side * 0.21, -0.45, 0.04], [side * 0.23, -1.08, 0.02], [side * 0.25, -2.02, 0.05]], 0.017, vRed, 18),
        createBoneTube(THREE, [[side * 0.06, -0.26, -0.02], [side * 0.25, -0.46, 0.02], [side * 0.26, -1.08, 0.0], [side * 0.27, -2.02, 0.02]], 0.016, vBlue, 18),
        createBoneTube(THREE, [[0, -0.22, -0.11], [side * 0.20, -0.48, -0.05], [side * 0.22, -1.10, -0.05], [side * 0.24, -1.98, -0.03]], 0.013, vNerve, 18)
      );
      // Subtle rib nerve arcs
      for (let k = 0; k < 4; k++) {
        const ry = 0.68 - k * 0.16;
        vascGroup.add(createBoneTube(THREE, [[0, ry, -0.12], [side * 0.28, ry - 0.02, -0.06], [side * 0.30, ry - 0.04, 0.12]], 0.008, vNerve, 10));
      }
    });
    tagOrgan(vascGroup, 'vascular', clickable, ensureMatList('vascular'));
    bodyRoot.add(vascGroup);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let rafId = 0;

    function updateResize() {
      const parent = canvas.parentElement;
      if (!parent) return;
      const w = Math.max(240, parent.clientWidth);
      const h = Math.max(360, parent.clientHeight);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }

    const boxTmp = new THREE.Box3();
    const centerTmp = new THREE.Vector3();
    const sizeTmp = new THREE.Vector3();

    function applyState() {
      const canInspect = inspectMode && Boolean(organMap[selectedId]);
      organFaces.forEach((f) => { f.visible = cuteFaces; });

      // Apply Peach vs X-Ray Cyan shell style!
      const onlySkin = layers.skin && !layers.muscles && !layers.skeleton && !layers.organs && !layers.vascular;
      const useXray = skinMode === 'xray';
      const peekHead = selectedId === 'brain' || selectedId === 'eyes';

      if (canInspect) {
        // Solo modular organ inspection (PDF p.7 Gambar 6!) — spin 360° up close!
        skinGroup.visible = false;
        muscleGroup.visible = false;
        skelGroup.visible = false;
        vascGroup.visible = false;
        organGroup.visible = true;
        organGroup.position.set(0, 0, 0);
        Object.keys(organMap).forEach((k) => { organMap[k].visible = (k === selectedId); });
        [shMain, shSkel, shMus, shOrg, shVasc].forEach((s) => { s.visible = false; });

        const targetOrg = organMap[selectedId];
        boxTmp.setFromObject(targetOrg);
        boxTmp.getCenter(centerTmp);
        boxTmp.getSize(sizeTmp);
        const maxDim = Math.max(sizeTmp.x, sizeTmp.y, sizeTmp.z, 0.25);
        const d = maxDim * 2.55;
        camera.position.set(
          centerTmp.x + Math.sin(yaw) * Math.cos(pitch) * d,
          centerTmp.y + Math.sin(pitch) * d,
          centerTmp.z + Math.cos(yaw) * Math.cos(pitch) * d
        );
        camera.lookAt(centerTmp);
        return;
      }

      // Restore all organs visible inside organGroup
      Object.keys(organMap).forEach((k) => { organMap[k].visible = true; });
      skinGroup.visible = layers.skin;
      muscleGroup.visible = layers.muscles;
      skelGroup.visible = layers.skeleton;
      organGroup.visible = layers.organs;
      vascGroup.visible = layers.vascular;

      skinHeadMeshes.forEach((m) => {
        if (useXray) m.material = skinXrayMat;
        else if (peekHead && !onlySkin) m.material = skinPeachMat;
        else m.material = skinOpaqueMat;
      });
      skinBodyMeshes.forEach((m) => {
        if (useXray) m.material = skinXrayMat;
        else if (onlySkin) m.material = skinOpaqueMat;
        else m.material = skinPeachMat;
      });
      faceExtras.visible = !useXray || onlySkin;
      shortsGroup.visible = !useXray;
      hairGroup.visible = !useXray && (!peekHead || onlySkin);

      // Fan layers horizontally with airy soft floor contact shadows (NO thick cylinder pedestals!)
      const e = explode / 100;
      const isExploded = e > 0.08;
      let activeLayerCount = 1;

      if (isExploded) {
        const order = [];
        if (layers.skeleton) order.push({ g: skelGroup, s: shSkel });
        if (layers.muscles) order.push({ g: muscleGroup, s: shMus });
        if (layers.organs) order.push({ g: organGroup, s: shOrg });
        if (layers.vascular) order.push({ g: vascGroup, s: shVasc });
        if (layers.skin) order.push({ g: skinGroup, s: shMain });
        activeLayerCount = order.length;
        const spacing = 2.02 * e;
        const start = -((order.length - 1) * spacing) / 2;
        [shMain, shSkel, shMus, shOrg, shVasc].forEach((sh) => { sh.visible = false; });
        order.forEach((item, idx) => {
          const x = start + idx * spacing;
          item.g.position.set(x, 0, 0);
          item.s.position.set(x, -2.145, 0);
          item.s.visible = true;
        });
        skinPeachMat.opacity = 0.72;
        skinXrayMat.opacity = 0.42;
      } else {
        skelGroup.position.set(0, 0, 0);
        muscleGroup.position.set(0, 0, 0);
        organGroup.position.set(0, 0, 0);
        vascGroup.position.set(0, 0, 0);
        skinGroup.position.set(0, 0, 0);
        skinPeachMat.opacity = layers.muscles ? 0.24 : 0.30;
        skinXrayMat.opacity = 0.34;

        [shSkel, shMus, shOrg, shVasc].forEach((sh) => { sh.visible = false; });
        shMain.visible = true;
        shMain.position.set(0, -2.145, 0);
        activeLayerCount = [layers.skin, layers.muscles, layers.skeleton, layers.organs, layers.vascular].filter(Boolean).length;
      }

      // Highlight selected organ cleanly with warm emissive glow
      Object.keys(organMats).forEach((oid) => {
        const isSel = oid === selectedId;
        organMats[oid].forEach((m) => {
          if (m.emissive) {
            if (isSel) {
              m.emissive.setHex(oid === 'vascular' ? 0x6D28D9 : 0x552200);
              m.emissiveIntensity = 0.42;
            } else {
              m.emissive.setHex(oid === 'heart' ? 0x220000 : (oid === 'vascular' ? 0x1E1B4B : 0x000000));
              m.emissiveIntensity = oid === 'heart' ? 0.20 : 0.14;
            }
          }
        });
      });

      // Aspect-aware framing so Bedah 3D NEVER crops outer figures on narrow OR wide viewports!
      let dist = camDist;
      if (isExploded) {
        const spacing = 2.02 * e;
        const halfW = ((activeLayerCount - 1) * spacing) / 2 + 1.05;
        const halfH = 2.48;
        const tanV = Math.tan((camera.fov * Math.PI) / 360);
        const tanH = tanV * Math.max(0.55, camera.aspect);
        const fitDist = Math.max(halfH / tanV, halfW / tanH) * 1.06;
        dist = Math.max(camDist, fitDist);
      }
      camera.position.set(
        Math.sin(yaw) * Math.cos(pitch) * dist,
        0.08 + Math.sin(pitch) * dist,
        Math.cos(yaw) * Math.cos(pitch) * dist
      );
      camera.lookAt(0, -0.05, 0);
    }

    function animate(time) {
      rafId = requestAnimationFrame(animate);
      if (autoSpin) yaw += 0.007;
      const t = time * 0.001;
      // Heartbeat ~75 BPM double-beat lub-dub (PDF p.9!)
      const beat = 1 + Math.max(0, Math.sin(t * 7.85)) * 0.07 + Math.max(0, Math.sin(t * 7.85 - 0.65)) * 0.035;
      heartG.scale.set(beat, beat, beat);
      // Gentle breathing every ~4 seconds (PDF p.9!)
      const br = 1 + Math.sin(t * 1.57) * 0.05;
      lungsG.scale.set(br, 1 + Math.sin(t * 1.57) * 0.025, br);

      applyState();
      renderer.render(scene, camera);
    }

    updateResize();
    applyState();
    rafId = requestAnimationFrame(animate);

    const onResize = () => updateResize();
    window.addEventListener('resize', onResize);

    // Drag to orbit 360°, wheel zoom, & Raycaster click-to-select organ
    let dragging = false, moved = 0, sx = 0, sy = 0, syaw = 0, spitch = 0;
    const onDown = (ev) => {
      dragging = true; moved = 0; sx = ev.clientX; sy = ev.clientY; syaw = yaw; spitch = pitch;
      try { canvas.setPointerCapture(ev.pointerId); } catch {}
    };
    const onMove = (ev) => {
      if (!dragging) return;
      const dx = ev.clientX - sx;
      const dy = ev.clientY - sy;
      moved += Math.abs(dx) + Math.abs(dy);
      yaw = syaw - dx * 0.011;
      pitch = Math.max(-0.42, Math.min(0.66, spitch + dy * 0.008));
    };
    const onUp = (ev) => {
      dragging = false;
      if (moved < 8 && glState && glState.onPickOrgan) {
        const rect = canvas.getBoundingClientRect();
        pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const visibleHits = clickable.filter((m) => {
          let p = m;
          while (p) { if (!p.visible) return false; p = p.parent; }
          return true;
        });
        const hits = raycaster.intersectObjects(visibleHits, false);
        if (hits.length > 0) {
          const organHit = hits.find((h) => h.object.userData.organId && h.object.userData.organId !== 'muscles' && h.object.userData.organId !== 'skeleton') || hits[0];
          const oid = organHit.object.userData.organId;
          if (oid) glState.onPickOrgan(oid);
        }
      }
    };
    const onWheel = (ev) => {
      ev.preventDefault();
      camDist = Math.max(4.4, Math.min(14.5, camDist + ev.deltaY * 0.004));
    };

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', () => { dragging = false; });
    canvas.addEventListener('wheel', onWheel, { passive: false });

    return {
      canvas,
      onPickOrgan: null,
      updateResize,
      dispose: () => {
        cancelAnimationFrame(rafId);
        window.removeEventListener('resize', onResize);
        renderer.dispose();
      }
    };
  }

  function updateInfoPanel(root, hooks) {
    const seen = markSeen(selectedId);
    const activeOrgan = ORGANS.find((o) => o.id === selectedId) || ORGANS[0];
    const allSeen = seen.length >= ORGANS.length;

    const progEl = root.querySelector('.anat-progress-pill');
    if (progEl) progEl.innerHTML = `🧬 Dipelajari: <b>${seen.length} / ${ORGANS.length}</b> organ ${allSeen ? '✅' : ''}`;

    root.querySelectorAll('[data-anat-select]').forEach((btn) => {
      const id = btn.dataset.anatSelect;
      btn.classList.toggle('is-active', id === selectedId);
      btn.classList.toggle('is-seen', seen.includes(id));
    });

    const box = root.querySelector('.anat-detail-box');
    const canInspect = ['brain', 'eyes', 'lungs', 'heart', 'liver', 'stomach', 'intestine', 'kidneys'].includes(activeOrgan.id);
    if (box) {
      box.style.setProperty('--org-color', activeOrgan.color);
      box.innerHTML = `
        <div class="anat-detail-head">
          <div class="anat-detail-icon">${activeOrgan.icon}</div>
          <div>
            <span class="anat-sys-badge">${activeOrgan.system}</span>
            <h4 class="anat-organ-title">${activeOrgan.name}</h4>
          </div>
          <div class="anat-detail-actions">
            ${canInspect ? `<button type="button" class="btn btn-clue btn-sm" data-anat-action="inspect">${inspectMode ? '↩ Tubuh Utuh' : '🔍 Lihat 3D'}</button>` : ''}
            <button type="button" class="btn btn-secondary btn-sm anat-speak-btn" data-anat-action="speak">🔊 Bacakan</button>
          </div>
        </div>
        ${Array.isArray(activeOrgan.parts) && activeOrgan.parts.length ? `
          <div class="anat-parts-row">
            ${activeOrgan.parts.map((pt) => `<span class="anat-part-chip">• ${pt}</span>`).join('')}
          </div>
        ` : ''}
        <div class="anat-section">
          <h5>✨ Apa Fungsinya?</h5>
          <p>${activeOrgan.func}</p>
        </div>
        <div class="anat-section">
          <h5>💚 Cara Menjaga Kesehatannya</h5>
          <ul>${activeOrgan.care.map((c) => `<li>${c}</li>`).join('')}</ul>
        </div>
        <div class="anat-fact-box">
          <strong>💡 Tahukah Kamu?</strong> ${activeOrgan.fact}
        </div>
      `;
      const sp = box.querySelector('[data-anat-action="speak"]');
      if (sp) sp.addEventListener('click', () => speakOrgan(activeOrgan));
      const ins = box.querySelector('[data-anat-action="inspect"]');
      if (ins) ins.addEventListener('click', () => {
        inspectMode = !inspectMode;
        if (inspectMode) {
          yaw = activeOrgan.id === 'kidneys' ? Math.PI - 0.18 : 0.25;
          pitch = 0.08;
          explode = 0;
        } else {
          camDist = 8.4;
          yaw = 0.22;
        }
        if (hooks && hooks.onTap) hooks.onTap();
        updateInfoPanel(root, hooks);
      });
    }

    if (allSeen && !rewardedOnce) {
      rewardedOnce = true;
      if (hooks && hooks.onComplete) hooks.onComplete('explore', ORGANS.length);
    }
  }

  function renderQuizHTML() {
    if (quizIndex >= QUIZ.length) {
      return `
        <div class="anat-quiz-card">
          <h3>🎉 Kuis Anatomi Selesai!</h3>
          <p class="anat-quiz-score">Skor kamu: <b>${quizScore} / ${QUIZ.length}</b></p>
          <p>Kamu makin pintar menjaga kesehatan tubuhmu! Misi Detektif juga sudah siap dibuka.</p>
          <div style="display:flex;gap:0.6rem;justify-content:center;flex-wrap:wrap;margin-top:0.8rem">
            <button type="button" class="btn btn-primary" data-anat-action="retry-quiz">🔁 Ulangi Kuis</button>
            <button type="button" class="btn btn-secondary" data-anat-action="toggle-quiz">🫀 Lihat Tubuh 3D</button>
          </div>
        </div>
      `;
    }
    const cur = QUIZ[quizIndex];
    return `
      <div class="anat-quiz-card">
        <span class="anat-sys-badge">Soal ${quizIndex + 1} dari ${QUIZ.length} · Skor ${quizScore}</span>
        <h4 class="anat-quiz-q">${cur.q}</h4>
        <div class="anat-quiz-opts">
          ${cur.options.map((opt) => {
            const isPicked = quizPicked === opt;
            const isRight = opt === cur.answer;
            let cls = '';
            if (quizPicked !== null) {
              if (isRight) cls = 'is-correct';
              else if (isPicked) cls = 'is-wrong';
            }
            return `<button type="button" class="anat-quiz-btn ${cls}" data-anat-opt="${opt}" ${quizPicked !== null ? 'disabled' : ''}>${opt}</button>`;
          }).join('')}
        </div>
        ${quizPicked !== null ? `
          <div style="margin-top:0.85rem">
            <p style="font-weight:800;color:${quizPicked === cur.answer ? 'var(--green-dark)' : 'var(--red-dark)'}">
              ${quizPicked === cur.answer ? '✅ Hebat! Jawabanmu benar!' : `💡 Jawaban yang tepat: ${cur.answer}`}
            </p>
            <button type="button" class="btn btn-primary" data-anat-action="next-quiz">
              ${quizIndex < QUIZ.length - 1 ? 'Soal Berikutnya →' : 'Lihat Hasil 🎉'}
            </button>
          </div>
        ` : ''}
      </div>
    `;
  }

  function render(root, hooks) {
    if (!root) return;
    if (glState) { glState.dispose(); glState = null; }
    const seen = markSeen(selectedId);
    const activeOrgan = ORGANS.find((o) => o.id === selectedId) || ORGANS[0];
    const allSeen = seen.length >= ORGANS.length;
    const hasThree = Boolean(window.THREE && window.THREE.WebGLRenderer);

    root.innerHTML = `
      <div class="anat-topbar">
        <div class="anat-progress-pill">
          🧬 Dipelajari: <b>${seen.length} / ${ORGANS.length}</b> organ ${allSeen ? '✅' : ''}
        </div>
        <div class="anat-view-btns">
          <button type="button" class="toggle-chip ${activePreset === 'front' ? 'is-active' : ''}" data-anat-preset="front">Depan</button>
          <button type="button" class="toggle-chip ${activePreset === 'back' ? 'is-active' : ''}" data-anat-preset="back">Belakang</button>
          <button type="button" class="toggle-chip ${activePreset === 'side' ? 'is-active' : ''}" data-anat-preset="side">Samping</button>
          <button type="button" class="toggle-chip ${activePreset === 'explode' ? 'is-active' : ''}" data-anat-preset="explode">✨ Bedah 3D!</button>
          <button type="button" class="toggle-chip ${autoSpin ? 'is-active' : ''}" data-anat-action="spin">⟳ Putar</button>
          <button type="button" class="btn btn-clue btn-sm" data-anat-action="toggle-quiz">
            ${quizActive ? '↩ Kembali ke 3D' : '🧪 Kuis Anatomi'}
          </button>
        </div>
      </div>

      ${quizActive ? renderQuizHTML() : `
        <div class="anat-layout">
          <div class="anat-stage-card">
            <div class="anat-layer-pills" role="group" aria-label="Pilih lapisan tubuh">
              <button type="button" class="anat-layer-btn ${layers.skin ? 'is-on' : ''}" data-anat-layer="skin">🧑 Kulit</button>
              <button type="button" class="anat-layer-btn ${layers.muscles ? 'is-on' : ''}" data-anat-layer="muscles">💪 Otot</button>
              <button type="button" class="anat-layer-btn ${layers.skeleton ? 'is-on' : ''}" data-anat-layer="skeleton">🦴 Tulang</button>
              <button type="button" class="anat-layer-btn ${layers.organs ? 'is-on' : ''}" data-anat-layer="organs">🫀 Organ</button>
              <button type="button" class="anat-layer-btn ${layers.vascular ? 'is-on' : ''}" data-anat-layer="vascular">⚡ Saraf & Darah</button>
            </div>

            ${hasThree ? `
              <div class="anat-shell-bar">
                <div class="anat-shell-toggle" role="group" aria-label="Tampilan kulit luar">
                  <button type="button" class="anat-shell-btn ${skinMode === 'peach' ? 'is-active' : ''}" data-anat-skin="peach">🧑 Kulit Hangat</button>
                  <button type="button" class="anat-shell-btn ${skinMode === 'xray' ? 'is-active' : ''}" data-anat-skin="xray">💠 Kaca Cyan</button>
                  <button type="button" class="anat-shell-btn ${cuteFaces ? 'is-active' : ''}" data-anat-action="faces">😊 Wajah Organ</button>
                </div>
              </div>
            ` : ''}

            <div class="anat-gl-wrap">
              ${hasThree
                ? `<canvas id="anat-gl-canvas" class="anat-gl-canvas" aria-label="Model 3D anatomi tubuh manusia"></canvas>
                   <div class="anat-zoom-btns" role="group" aria-label="Zoom 3D">
                     <button type="button" class="anat-zoom-btn" data-anat-zoom="in" title="Perbesar">+</button>
                     <button type="button" class="anat-zoom-btn" data-anat-zoom="out" title="Perkecil">−</button>
                   </div>`
                : `<div class="anat-fallback">WebGL tidak tersedia di browser ini. Gunakan tombol organ di samping untuk belajar!</div>`}
            </div>

            <div class="anat-slider-wrap">
              <label for="anat-explode-slider">🔪 Bedah 3D:</label>
              <input id="anat-explode-slider" type="range" min="0" max="100" value="${explode}">
              <span>${explode}%</span>
            </div>
            <p class="anat-drag-note">↔️ Tarik 360° untuk memutar • Scroll/+− untuk zoom • <b>Ketuk langsung organ 3D!</b></p>
          </div>

          <div class="anat-info-card">
            <div class="anat-organ-pills" role="group" aria-label="Pilih organ tubuh">
              ${ORGANS.map((o) => `
                <button type="button" class="anat-organ-chip ${o.id === selectedId ? 'is-active' : ''} ${seen.includes(o.id) ? 'is-seen' : ''}"
                        data-anat-select="${o.id}">
                  <span>${o.icon}</span> ${o.name}
                </button>
              `).join('')}
            </div>

            <div class="anat-detail-box" style="--org-color:${activeOrgan.color};"></div>
          </div>
        </div>
      `}
    `;

    const toggleQuizBtn = root.querySelector('[data-anat-action="toggle-quiz"]');
    if (toggleQuizBtn) {
      toggleQuizBtn.addEventListener('click', () => {
        quizActive = !quizActive;
        if (quizActive) { quizIndex = 0; quizScore = 0; quizPicked = null; }
        render(root, hooks);
      });
    }

    if (quizActive) {
      root.querySelectorAll('[data-anat-opt]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (quizPicked !== null) return;
          quizPicked = btn.dataset.anatOpt;
          if (quizPicked === QUIZ[quizIndex].answer) quizScore += 1;
          render(root, hooks);
        });
      });
      const nextQ = root.querySelector('[data-anat-action="next-quiz"]');
      if (nextQ) nextQ.addEventListener('click', () => {
        quizIndex += 1; quizPicked = null;
        if (quizIndex >= QUIZ.length && hooks && hooks.onComplete) hooks.onComplete('quiz', quizScore);
        render(root, hooks);
      });
      const retryQ = root.querySelector('[data-anat-action="retry-quiz"]');
      if (retryQ) retryQ.addEventListener('click', () => {
        quizIndex = 0; quizScore = 0; quizPicked = null;
        render(root, hooks);
      });
      return;
    }

    updateInfoPanel(root, hooks);

    const canvas = root.querySelector('#anat-gl-canvas');
    if (hasThree && canvas) {
      try {
        glState = buildScene(canvas);
        glState.onPickOrgan = (oid) => {
          selectedId = oid;
          if (hooks && hooks.onTap) hooks.onTap();
          updateInfoPanel(root, hooks);
        };
      } catch (err) {
        console.warn('WebGL init failed:', err);
        canvas.replaceWith(Object.assign(document.createElement('div'), {
          className: 'anat-fallback',
          textContent: 'Mode 3D WebGL tidak bisa dimuat di perangkat ini. Pilih organ lewat tombol di samping untuk belajar!'
        }));
      }
    }

    const syncUI = () => {
      root.querySelectorAll('[data-anat-preset]').forEach((pb) => pb.classList.toggle('is-active', !inspectMode && pb.dataset.anatPreset === activePreset));
      root.querySelectorAll('[data-anat-layer]').forEach((lb) => lb.classList.toggle('is-on', layers[lb.dataset.anatLayer]));
      root.querySelectorAll('[data-anat-skin]').forEach((sb) => sb.classList.toggle('is-active', sb.dataset.anatSkin === skinMode));
      const fb = root.querySelector('[data-anat-action="faces"]');
      if (fb) fb.classList.toggle('is-active', cuteFaces);
      const s = root.querySelector('#anat-explode-slider');
      if (s) { s.value = String(explode); if (s.nextElementSibling) s.nextElementSibling.textContent = `${explode}%`; }
      const sp = root.querySelector('[data-anat-action="spin"]');
      if (sp) sp.classList.toggle('is-active', autoSpin);
    };

    const facesBtn = root.querySelector('[data-anat-action="faces"]');
    if (facesBtn) {
      facesBtn.addEventListener('click', () => {
        cuteFaces = !cuteFaces;
        syncUI();
        if (hooks && hooks.onTap) hooks.onTap();
      });
    }

    root.querySelectorAll('[data-anat-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = btn.dataset.anatPreset;
        activePreset = p;
        inspectMode = false;
        autoSpin = false;
        if (p === 'front') { yaw = 0; pitch = 0.08; explode = 0; camDist = 8.4; layers = { skin: true, muscles: false, skeleton: true, organs: true, vascular: false }; }
        else if (p === 'back') { yaw = Math.PI; pitch = 0.08; explode = 0; camDist = 8.4; layers = { skin: false, muscles: true, skeleton: false, organs: false, vascular: false }; }
        else if (p === 'side') { yaw = Math.PI * 0.44; pitch = 0.08; explode = 0; camDist = 8.4; layers = { skin: true, muscles: false, skeleton: true, organs: true, vascular: false }; }
        else if (p === 'explode') { yaw = 0; pitch = 0.06; explode = 100; camDist = 8.4; layers = { skin: true, muscles: true, skeleton: true, organs: true, vascular: false }; }
        syncUI();
        updateInfoPanel(root, hooks);
        if (hooks && hooks.onTap) hooks.onTap();
      });
    });

    root.querySelectorAll('[data-anat-skin]').forEach((btn) => {
      btn.addEventListener('click', () => {
        skinMode = btn.dataset.anatSkin;
        inspectMode = false;
        layers.skin = true;
        syncUI();
        updateInfoPanel(root, hooks);
        if (hooks && hooks.onTap) hooks.onTap();
      });
    });

    const spinBtn = root.querySelector('[data-anat-action="spin"]');
    if (spinBtn) {
      spinBtn.addEventListener('click', () => {
        autoSpin = !autoSpin;
        syncUI();
        if (hooks && hooks.onTap) hooks.onTap();
      });
    }

    root.querySelectorAll('[data-anat-zoom]').forEach((btn) => {
      btn.addEventListener('click', () => {
        camDist = Math.max(4.4, Math.min(14.5, camDist + (btn.dataset.anatZoom === 'in' ? -0.9 : 0.9)));
      });
    });

    root.querySelectorAll('[data-anat-layer]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.anatLayer;
        inspectMode = false;
        layers[k] = !layers[k];
        if (!layers.skin && !layers.muscles && !layers.skeleton && !layers.organs && !layers.vascular) layers.organs = true;
        syncUI();
        updateInfoPanel(root, hooks);
        if (hooks && hooks.onTap) hooks.onTap();
      });
    });

    const slider = root.querySelector('#anat-explode-slider');
    if (slider) {
      slider.addEventListener('input', () => {
        explode = Number(slider.value);
        inspectMode = false;
        activePreset = explode >= 80 ? 'explode' : 'custom';
        syncUI();
      });
    }

    root.querySelectorAll('[data-anat-select]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedId = btn.dataset.anatSelect;
        if (selectedId === 'muscles') { inspectMode = false; layers = { skin: false, muscles: true, skeleton: false, organs: false, vascular: false }; explode = 0; }
        else if (selectedId === 'skeleton') { inspectMode = false; layers = { skin: false, muscles: false, skeleton: true, organs: false, vascular: false }; explode = 0; }
        else if (selectedId === 'vascular') { inspectMode = false; layers = { skin: true, muscles: false, skeleton: false, organs: false, vascular: true }; skinMode = 'xray'; explode = 0; }
        else if (!inspectMode) {
          layers.organs = true; layers.muscles = false;
          if (selectedId === 'kidneys') { yaw = Math.PI - 0.25; pitch = 0.08; camDist = 6.8; layers = { skin: false, muscles: false, skeleton: true, organs: true, vascular: false }; explode = 0; }
          else if (selectedId === 'brain' || selectedId === 'eyes') { camDist = 5.4; pitch = 0.14; yaw = 0.24; }
          else if (camDist < 7.0) { camDist = 8.4; pitch = 0.08; }
        } else {
          yaw = selectedId === 'kidneys' ? Math.PI - 0.18 : 0.25;
          pitch = 0.08;
        }
        syncUI();
        if (hooks && hooks.onTap) hooks.onTap();
        updateInfoPanel(root, hooks);
      });
    });
  }

  return {
    ORGANS,
    QUIZ,
    render
  };
})();
