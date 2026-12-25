/* Katalog 100 Set Pakaian Matching & Mix-and-Match (dari Lembar 01–10 PDF)
 * Setiap set memakai 1 file transparan 480x720 WebP di assets/catalog/sets/s001..s100.webp.
 * Bisa dipakai 1 SET lengkap (diskon bundel!) atau di-mix terpisah (Atasan / Bawahan / Sepatu).
 */
window.OUTFIT_CATALOG = (function () {
  'use strict';

  const CATEGORIES = [
    { id: 'all', label: 'Semua (100)' },
    { id: 'kasual', label: '👕 Kasual' },
    { id: 'alam', label: '🌿 Berkebun' },
    { id: 'sekolah', label: '🎒 Sekolah' },
    { id: 'profesi1', label: '👨‍⚕️ Profesi 1' },
    { id: 'profesi2', label: '🚀 Sains' },
    { id: 'olahraga', label: '⚽ Olahraga' },
    { id: 'tradisi', label: '🌺 Nusantara & Dunia' },
    { id: 'dingin', label: '🧣 Piyama & Dingin' },
    { id: 'dongeng', label: '🦸 Dongeng & Hero' },
    { id: 'pantai', label: '🏖️ Pantai & Pesta' }
  ];

  // Nama tepat sesuai urutan 5×2 di setiap lembar PDF (s001..s100)
  const RAW = {
    kasual: {
      base: 70, tp: 30, bp: 30, sp: 25,
      names: [
        'Kaos Garis & Jeans', 'Hoodie Mint & Kargo', 'Kardigan Krem & Rok', 'Kaos Bintang & Jogger', 'Jaket Denim & Bot',
        'Sweater Ungu & Rok', 'Flanel Merah & Korduroi', 'Polo Garis Hijau', 'Gaun Kemeja Peach', 'Jaket Varsity Hijau'
      ]
    },
    alam: {
      base: 80, tp: 35, bp: 35, sp: 25,
      names: [
        'Overall Jeans & Flanel', 'Celemek Kebun Hijau', 'Jaket Hutan Kuning', 'Gaun Bunga Kuning', 'Kemeja Flanel Petani',
        'Tunik Zaitun & Linen', 'Gaun Matahari & Bot', 'Rompi Pancing & Kargo', 'Kardigan & Overall', 'Celemek Kulit Pengrajin'
      ]
    },
    sekolah: {
      base: 90, tp: 40, bp: 35, sp: 30,
      names: [
        'SD Merah Putih (Celana)', 'SD Merah Putih (Rok)', 'Pramuka Penggalang (Celana)', 'Pramuka Penggalang (Rok)', 'Seragam Sailor Navy',
        'Jas Akademi Biru', 'Rompi Rajut & Rok Kotak', 'Celemek Lukis Seni', 'Marching Band Merah', 'Toga Wisuda Cilik'
      ]
    },
    profesi1: {
      base: 100, tp: 45, bp: 40, sp: 30,
      names: [
        'Dokter & Stetoskop', 'Koki Cilik', 'Pemadam Kebakaran', 'Polisi Cilik', 'Pilot Pesawat',
        'Detektif Jas Panjang', 'Ilmuwan Lab', 'Pembuat Roti Pink', 'Pak Pos Cilik', 'Dokter Hewan'
      ]
    },
    profesi2: {
      base: 115, tp: 50, bp: 45, sp: 35,
      names: [
        'Astronot Lengkap', 'Mekanik Bengkel', 'Pekerja Konstruksi', 'Fotografer Alam', 'Jaket Kulit Bintang',
        'Pelukis Studio', 'Penyelam Biru', 'Penjelajah Safari', 'Barista Cilik', 'Pembalap Merah'
      ]
    },
    olahraga: {
      base: 90, tp: 40, bp: 35, sp: 30,
      names: [
        'Jersey Sepak Bola', 'Jersey Basket Biru', 'Seragam Tenis Putih', 'Seragam Karate', 'Tracksuit Tosca',
        'Pesepeda Jingga', 'Seragam Bisbol', 'Tutu Balet Pink', 'Tie-Dye & Skateboard', 'Pendaki Gunung'
      ]
    },
    tradisi: {
      base: 120, tp: 55, bp: 45, sp: 35,
      names: [
        'Batik Jawa Klasik', 'Kebaya Pink Nusantara', 'Beskap Hitam Jawa', 'Adat Bali Putih', 'Kebaya Bali Kuning',
        'Kimono Sakura Biru', 'Hanbok Korea Pastel', 'Cheongsam Merah', 'Kilt Skotlandia', 'Gaun Pesta Meksiko'
      ]
    },
    dingin: {
      base: 95, tp: 40, bp: 40, sp: 30,
      names: [
        'Piyama Bintang Biru', 'Onesie Dino Hijau', 'Jas Hujan Kuning', 'Jas Hujan Kodok', 'Sweater & Syal Merah',
        'Parka Salju Merah', 'Jaket Beruang Cokelat', 'Hoodie Lavender Santai', 'Sweater Salju Merah', 'Rompi Puffer Kuning'
      ]
    },
    dongeng: {
      base: 135, tp: 60, bp: 55, sp: 40,
      names: [
        'Ksatria Perak', 'Penyihir Bintang Ungu', 'Penjaga Hutan Hijau', 'Kapten Bajak Laut', 'Peri Sayap Mint',
        'Superhero Jubah Merah', 'Ninja Malam', 'Koboi Cilik', 'Petualang Steampunk', 'Gaun Putri Labu'
      ]
    },
    pantai: {
      base: 105, tp: 45, bp: 40, sp: 30,
      names: [
        'Kemeja Pantai Tropis', 'Gaun Garis Laut', 'Linen Krem Liburan', 'Baju Renang Tropis', 'Gaun Piknik Pink',
        'Tuxedo Pesta', 'Gaun Pesta Emas', 'Jaket Retro 90an', 'Sailor Pink Pastel', 'Trench Coat Kotak'
      ]
    }
  };

  // HANYA set tertutup penuh (punya sarung tangan/lengan panjang + sepatu/bot penuh) yang menyembunyikan bodi dasar!
  const HIDE_BASE_SETS = new Set([
    33, 41, 50, 72, 81, 86
  ]);

  const SETS = [];
  let num = 0;
  Object.keys(RAW).forEach((cat) => {
    const info = RAW[cat];
    info.names.forEach((name, i) => {
      num += 1;
      const id = `s${String(num).padStart(3, '0')}`;
      // Variasi kecil harga supaya berasa toko beneran (tetap diskon ~25% kalau beli 1 set!)
      const bonus = (i % 3) * 5;
      SETS.push({
        id,
        num,
        category: cat,
        label: name,
        img: `assets/catalog/sets/${id}.webp`,
        price: info.base + bonus,
        topPrice: info.tp + (i % 2) * 5,
        botPrice: info.bp + (i % 2) * 5,
        shoePrice: info.sp,
        hideBase: HIDE_BASE_SETS.has(num)
      });
    });
  });

  const HAIR_CATEGORIES = [
    { id: 'all', label: 'Semua (50)' },
    { id: 'pendek', label: '✂️ Pendek' },
    { id: 'panjang', label: '🎀 Panjang & Kepang' },
    { id: 'unik', label: '🌈 Unik & Trendi' },
    { id: 'jenaka', label: '😄 Jenaka & Retro' },
    { id: 'fantasi', label: '✨ Fantasi' }
  ];

  // 50 Model Rambut dari Lembar 01–05 PDF (h01..h50)
  const HAIR_RAW = {
    pendek: {
      base: 35,
      names: [
        'Belah Samping Rapi', 'Acak Kasual', 'Mangkok Imut', 'Ikal Berombak', 'Cepak Rapi',
        'Belah Tengah', 'Kribo Mengembang', 'Jambul Klasik', 'Wolf Pendek Pirang', 'Buzz Cut Ikal'
      ]
    },
    panjang: {
      base: 45,
      names: [
        'Bob Berponi', 'Panjang Lurus', 'Kuncir Tinggi Samping', 'Kuncir Dua Pirang', 'Ombak Panjang',
        'Kepang Dua', 'Cepol Atas Manis', 'Pita Merah Ombak', 'Ikal Mengembang', 'Kepang Samping'
      ]
    },
    unik: {
      base: 55,
      names: [
        'Shag Hitam Trendi', 'Cepol Dua Pink', 'Afro Cokelat', 'Kepang Manik Emas', 'Spiky Biru',
        'Ombak Lavender', 'Perak Samping', 'Dua Warna Mint-Navy', 'Kepang Mahkota', 'Ombre Matahari'
      ]
    },
    jenaka: {
      base: 60,
      names: [
        'Pompadour Retro', 'Mohawk Merah', 'Kapas Biru', 'Cepol Spiral Pirang', 'Sanggul Pita',
        'Ilmuwan Mekar', 'Telinga Rubah', 'Kuncir Petir', 'Tiga Cepol Ungu', 'Shag Ceria'
      ]
    },
    fantasi: {
      base: 80,
      names: [
        'Awan Putih', 'Sulur Daun & Bunga', 'Galaksi Bintang', 'Es Krim Sprinkle', 'Api Membara',
        'Medusa Ular', 'Ombak Laut', 'Nanas Tropis', 'Pelangi Kapas', 'Pixel Ungu'
      ]
    }
  };

  const HAIRS = [];
  let hnum = 0;
  Object.keys(HAIR_RAW).forEach((cat) => {
    const info = HAIR_RAW[cat];
    info.names.forEach((name, i) => {
      hnum += 1;
      const id = `h${String(hnum).padStart(2, '0')}`;
      HAIRS.push({
        id,
        num: hnum,
        category: cat,
        label: name,
        img: `assets/catalog/hair/${id}.webp`,
        price: info.base + (i % 3) * 5
      });
    });
  });

  function hairById(id) {
    return HAIRS.find((h) => h.id === id) || null;
  }

  function hairsByCategory(cat) {
    if (!cat || cat === 'all') return HAIRS;
    return HAIRS.filter((h) => h.category === cat);
  }

  function byId(id) {
    return SETS.find((s) => s.id === id) || null;
  }

  function byCategory(cat) {
    if (!cat || cat === 'all') return SETS;
    return SETS.filter((s) => s.category === cat);
  }

  return {
    CATEGORIES,
    SETS,
    byId,
    byCategory,
    HAIR_CATEGORIES,
    HAIRS,
    hairById,
    hairsByCategory
  };
})();
