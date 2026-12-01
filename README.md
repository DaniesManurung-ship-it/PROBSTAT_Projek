# Probability 3D — Aplikasi Pembelajaran Probabilitas

Website pembelajaran probabilitas dengan JavaScript, Vite, dan Three.js. Aplikasi mencakup laboratorium eksperimen dadu, koin, kartu, dan bola serta kalkulator enam distribusi diskrit dengan hasil, pembahasan, dan visualisasi interaktif.

Saat dibuka dari alamat utama, aplikasi menampilkan opening Probability 3D sebelum beranda. Gulir atau pilih **SCROLL TO EXPLORE** untuk melanjutkan; tautan langsung ke rute tertentu melewati opening.

## 1. Persiapan

Pasang terlebih dahulu:
- **Visual Studio Code**
- **Node.js 22.12+** (diperlukan oleh Google Gen AI SDK dan Vite)
- Browser modern seperti Chrome atau Edge

Periksa Node.js dan npm di terminal VS Code:

```bash
node -v
npm -v
```

## 2. Buka dan jalankan project

1. Ekstrak folder `probability-3d`.
2. Buka Visual Studio Code.
3. Pilih **File → Open Folder**, lalu pilih folder `probability-3d`.
4. Buka terminal VS Code (**Terminal → New Terminal**).
5. Jalankan perintah berikut satu per satu:

```bash
npm install
```

6. Salin `.env.example` menjadi `.env`, lalu isi `GEMINI_API_KEY` dan `GEMINI_MODEL` secara lokal. Jangan commit `.env` atau membagikan API key.
7. Model contoh `gemini-3.8-flash` tercantum sebagai model stabil di dokumentasi resmi; structured output dikirim menggunakan JSON Schema:
   - [Daftar model Gemini](https://ai.google.dev/gemini-api/docs/models)
   - [Structured outputs](https://ai.google.dev/gemini-api/docs/structured-output)
8. Jalankan backend dan frontend di dua terminal VS Code:

```bash
node --env-file-if-exists=.env server/index.js
```

```bash
npm run dev
```

9. Buka alamat lokal yang muncul di terminal Vite (biasanya `http://localhost:5173`).

Untuk menghentikan server, tekan `Ctrl + C` di terminal.

Backend membaca `GEMINI_API_KEY` hanya dari `.env`; key tidak masuk ke bundle, browser, localStorage, atau log. Vite meneruskan permintaan `/api` ke backend lokal pada port 3001. Soal yang dikenali parser lokal dihitung tanpa API; soal lain dikirim ke Gemini untuk ekstraksi semantik terstruktur. Interpretasi divalidasi sebelum dihitung mesin lokal. Jika maksudnya ambigu, pengguna dapat mengonfirmasi atau mengoreksi; informasi penting yang hilang akan diminta sebelum perhitungan.

## 3. Deploy ke Vercel

Proyek ini menggunakan Vercel Functions untuk menyediakan `/api/interpret` dan `/api/health`. API key Gemini harus disimpan sebagai environment variable server-side di Vercel, bukan sebagai `VITE_*` dan bukan di source code.

1. Push repository ke GitHub, lalu di Vercel pilih **Add New → Project** dan impor repository ini. Vercel akan memakai `vercel.json` untuk menjalankan build Vite dan menyajikan folder `dist`.
2. Pada **Project Settings → Environment Variables**, tambahkan:
   - `GEMINI_API_KEY`: API key Gemini milik Anda.
   - `GEMINI_MODEL`: ID model Gemini yang tersedia untuk API key Anda.
   Pilih environment **Production** (dan **Preview** jika ingin menguji preview deployment). Isi nilainya langsung di dashboard Vercel; jangan menaruh API key di kode, variabel `VITE_*`, atau commit `.env`.
3. Klik **Deploy** atau jalankan ulang deployment setelah menambahkan/mengubah environment variable.
4. Setelah deploy selesai, buka `https://<domain-anda>/api/health`. Nilai `configured` harus `true`. Lalu uji Solver pada website.

Solver menunggu hingga 270 detik untuk setiap permintaan Gemini. Gangguan sementara seperti koneksi terputus atau layanan 502/503/504 akan dicoba ulang otomatis dengan jeda yang makin panjang; fungsi Vercel diatur sampai 300 detik per permintaan. Error permanen seperti API key tidak valid, model tidak ditemukan, atau kuota habis tetap perlu diperbaiki di konfigurasi/akun Gemini. Retry memakai API key dan kuota akun Anda.

Alternatif melalui Vercel CLI dari root proyek:

```bash
npx vercel
npx vercel env add GEMINI_API_KEY production
npx vercel env add GEMINI_MODEL production
npx vercel --prod
```

CLI akan meminta nilai environment variable secara interaktif. Jangan menambahkan key sebagai argumen perintah atau mengirimkannya ke Git. Endpoint mengembalikan error konfigurasi jika variabel belum tersedia. Solver tetap menghitung soal yang didukung oleh mesin lokal tanpa memanggil Gemini; soal yang perlu interpretasi AI memakai API key server-side Anda. Penggunaan Gemini tetap mengikuti kuota dan billing akun Anda.

## 4. Perintah yang tersedia

```bash
npm run dev      # menjalankan website untuk development
node --env-file-if-exists=.env server/index.js # menjalankan endpoint interpretasi Gemini
npm run build    # membuat hasil produksi ke folder dist
npm run preview  # melihat hasil build secara lokal
npm test         # menjalankan tes perhitungan peluang
```

## 5. Struktur folder

```text
probability-3d/
├── index.html
├── package.json
├── README.md
├── .gitignore
├── public/                       # file publik (favicon, gambar, model 3D)
├── tests/
│   ├── dice-probability.test.js  # tes mesin probabilitas dadu
│   └── distributions.test.js    # tes enam distribusi diskrit
└── src/
    ├── main.js                   # entry point aplikasi
    ├── app/
    │   └── app.js                # menghubungkan komponen dan fitur
    ├── components/               # komponen UI yang dapat dipakai ulang
    ├── features/
    │   ├── distributions/        # kalkulator dan fungsi matematika distribusi diskrit
    │   ├── experiment/           # simulasi pelemparan dadu berulang
    │   ├── dice/                 # interaksi dan penjelasan peluang dadu
    │   ├── probability/
    │   ├── coin/                 # laboratorium koin
    │   ├── cards/                # laboratorium kartu remi
    │   ├── balls/                # laboratorium pengambilan bola
    │   └── solver/               # solver pola soal dan panduan bertahap
    ├── visualization/
    │   └── three/
    │       ├── create-die.js      # membentuk dadu 3D dan titik pada sisinya
    │       └── dice-scene.js      # scene, kamera, lighting, kontrol, animasi
    ├── styles/
    │   └── main.css               # seluruh styling
    └── utils/                     # helper umum
```

## 6. Cara kerja kode

- `features/probability/dice-probability.js` menghitung seluruh pasangan dadu dan peluang. File ini tidak bergantung pada Three.js.
- `visualization/three/create-die.js` membuat bentuk kubus membulat dan titik-titik pada enam sisinya.
- `visualization/three/dice-scene.js` menyiapkan scene 3D, kamera, cahaya, lantai, OrbitControls, dan animasi lempar.
- `features/dice/dice-controller.js` menghubungkan tombol, pilihan 36 kombinasi, angka hasil dadu, dan langkah pembahasan.
- `app/app.js` menginisialisasi semuanya.
- `app/navigation.js` mengelompokkan konten menjadi halaman Beranda, Dadu & Simulasi, Koin, Kartu, Bola, Solver, Distribusi Diskrit, dan Materi & Panduan. Navbar, tombol internal, serta tombol kembali/maju browser berpindah halaman tanpa memuat ulang aplikasi.

## 7. Fitur Distribusi Diskrit

Bagian **Distribusi Diskrit** berisi kalkulator untuk:

1. Binomial — tepat, paling banyak, paling sedikit, dan antara.
2. Multinomial — kategori dapat ditambahkan secara dinamis.
3. Hipergeometrik — pengambilan tanpa pengembalian.
4. Geometrik — percobaan sampai sukses pertama.
5. Binomial Negatif — percobaan sampai sukses ke-k.
6. Poisson — jumlah kejadian pada interval dengan rata-rata λ.

Setiap materi menyajikan pengertian, kondisi penggunaan, contoh, rumus dan arti simbol, input yang dapat diubah, validasi, hasil desimal dan persentase, pembahasan bertahap, serta grafik peluang. Logika matematika murni dipisahkan dari manipulasi UI pada `src/features/distributions/distribution-math.js`. Uji perhitungan tersedia melalui `npm test`.

## 8. Catatan pengembangan

Probability 3D tetap merupakan prototipe pembelajaran. AI hanya menginterpretasikan bahasa dan tidak menghitung jawaban. Mesin lokal saat ini mendukung sebagian soal dadu standar (termasuk jumlah, hasil kali, kesamaan muka, dan batas jumlah muka target), koin tunggal, kartu remi standar, bola merah/biru/kuning/putih dengan satu atau dua pengambilan, permutasi/kombinasi, serta peluang bersyarat berbasis data siswa matematika/fisika. Hasil dadu dapat diperagakan dengan animasi lemparan yang berhenti pada sampel sesuai kejadian; visualisasi koin, kartu, dan pengambilan bola juga dapat diulang. Interpretasi ambigu meminta konfirmasi; informasi yang kurang meminta klarifikasi; eksperimen atau karakteristik yang belum didukung ditandai secara eksplisit.

**Prinsip arsitektur:** mesin matematika adalah sumber kebenaran. Three.js hanya memvisualisasikan data hasil perhitungan; jangan menjadikan animasi sebagai penentu jawaban.
