# Kumon & Detektif Pintar

Aplikasi web edukasi interaktif berbahasa Indonesia untuk anak usia 8–10 tahun (kelas 3–4 SD).

## Mode Latihan Matematika
Pilih salah satu dari 3 tab di halaman utama untuk membuka hadiah **Misi Detektif Pengetahuan Umum**:
1. **Kumon Sprint** — 20 soal hitung cepat bertahap (*small steps*) dengan stopwatch otomatis, tombol `Enter`, kunci jawaban benar, dan penyimpanan rekor waktu tercepat per level.
2. **Tantangan Bar Model (Singapore Math)** — 5 soal cerita singkat dengan ilustrasi diagram kotak perbandingan (*Part-Whole*, *Comparison*, dan *Equal Groups*) interaktif tempat anak mengisi kotak kosong.
3. **Arena Teka-Teki** — Generator **Mini Sudoku** dan **KenKen** ukuran **4×4** dan **6×6** lengkap dengan papan tombol angka sentuh dan validasi otomatis.

Tersedia pemilih level pada Kumon Sprint & Bar Model (dimulai dari **Level 1** dengan **Mode Adaptif** aktif secara default):
- **Level 1:** Puluhan
- **Level 2:** Ratusan
- **Level 3:** Ribuan & Perkalian Dasar
- **Mode Adaptif:** 2 sesi lancar berturut-turut otomatis menawarkan/menaikkan ke level berikutnya; jika 2 sesi terasa cukup sulit, aplikasi menyarankan turun 1 level agar anak tetap percaya diri.

## Rapor & Grafik Perkembangan
Klik tab **📊 Rapor & Grafik** di bagian atas untuk melihat:
- **Kupon Hadiah Nyata** dari orangtua (target bintang bisa diatur & diklaim jadi kupon resmi).
- **Lemari Stiker & Lencana** (8 lencana prestasi + *Daily Streak* harian).
- Tren kecepatan **Kumon Sprint** (bisa difilter per level).
- Grafik skor **Misi Detektif** (0–500 poin).
- Grafik konsistensi latihan **7 hari terakhir**.
- Tombol **Salin WA**, **Download CSV**, **Hapus Riwayat**, serta opsi sinkronisasi otomatis ke **Google Sheets** (di bagian *Pengaturan Orangtua*).

## Fitur Tambahan Ramah Anak
- **Avatar & Nama Detektif** (klik tombol profil di kanan atas).
- **Tombol Bacakan Soal** (suara bahasa Indonesia bawaan browser di Bar Model & Misi Detektif).
- **Bantuan 1 Langkah** (`💡 Petunjuk` di Bar Model & `💡 Bantu 1 Kotak` maks. 2× di Arena Teka-Teki).
- **Contoh Cara Kerjakan** visual yang bisa dibuka/tutup di ketiga mode latihan.

## Menambah Soal Detektif Baru (`questions.json`)
Edit file `questions.json` dan tambahkan objek baru ke dalam array `"questions"`:

```json
{
  "id": "sci-9",
  "category": "Sains",
  "clues": [
    "Petunjuk pertama (maksimal 2 kalimat).",
    "Petunjuk kedua.",
    "Petunjuk ketiga."
  ],
  "answer": "Jawaban Benar",
  "options": ["Jawaban Benar", "Opsi 2", "Opsi 3", "Opsi 4"],
  "fact": "Fakta unik Tahukah Kamu setelah anak menjawab."
}
```

Kategori yang memiliki ikon khusus: `Sains`, `Tata Surya`, `Indonesia`, `Hewan`, `Sejarah & Penemuan`.

> **Catatan:** Aplikasi membaca `questions.json` secara otomatis saat dijalankan melalui server lokal (mis. `npx serve .` atau VS Code Live Server) maupun hosting web. Jika dibuka langsung lewat `file://`, aplikasi otomatis memakai data cadangan di `mysteries.js` agar tetap berjalan tanpa error.
