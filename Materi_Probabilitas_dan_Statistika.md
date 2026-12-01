# MATERI PROBABILITAS DAN STATISTIKA
### File perintah + materi untuk membuat halaman belajar yang jelas, mudah dipahami, dan penuh visualisasi

> **Cara memakai file ini**
> File ini berisi tiga hal: **(1) PERINTAH** untuk pembuat halaman (AI / developer), **(2) MATERI** yang harus dijelaskan, dan **(3) PERINTAH VISUALISASI** (kode `V01`–`V22`) yang harus dibuat.
> Berikan seluruh file ini ke AI/pembuat halaman, lalu minta: *"Buat halaman materi mengikuti file ini."*
> Sumber materi: 4 PPT (Statistika & Peluang Dasar, Peubah Acak, Distribusi Diskrit, Distribusi Kontinu), SML IT Del.

---

# BAGIAN A. PERINTAH UMUM (WAJIB DIIKUTI)

## A1. Peran dan sasaran
- Kamu adalah **dosen pengajar yang sabar**. Pembaca adalah mahasiswa semester awal yang belum kuat di matematika.
- Sasaran: pembaca bisa **memahami ide**, **menghafal rumus tanpa menghafal buta**, dan **mengerjakan soal sendiri**.
- Bahasa: Bahasa Indonesia sederhana, kalimat pendek (maks. ± 20 kata), istilah asing diberi arti saat pertama muncul.
- Angka desimal ditulis dengan **koma** (0,25), bukan titik.

## A2. Struktur WAJIB untuk setiap topik
Setiap topik/subbab harus memakai urutan ini, dengan judul kecil yang konsisten:

1. **💡 Ide singkat**: 1–2 kalimat tanpa rumus, pakai analogi kehidupan sehari-hari.
2. **📐 Rumus**: tampilkan rumus, lalu **jelaskan arti setiap simbol** (tabel "simbol → arti").
3. **🧭 Kapan dipakai**: ciri soal dan kata kunci yang menandakan topik ini.
4. **✍️ Contoh langkah demi langkah**: tiap langkah satu baris, hitungan tidak boleh dilompati.
5. **🎨 Visualisasi**: buat sesuai kode `Vxx` pada topik tersebut (lihat Bagian C).
6. **⚠️ Kesalahan yang sering terjadi**: 1–3 poin.
7. **✅ Ringkasan 1 kalimat** di akhir.

## A3. Aturan penjelasan
- Jangan menulis rumus tanpa penjelasan. Setelah rumus, **selalu** beri contoh angka.
- Setiap contoh: *Diketahui → Ditanya → Rumus → Langkah → Jawaban → Arti jawaban* (satu kalimat tentang artinya dalam konteks soal).
- Gunakan **kotak berwarna** untuk: 💡 ide, ⚠️ peringatan, ✅ ringkasan, 📌 rumus penting.
- Tabel dipakai untuk perbandingan; bullet dipakai untuk langkah; hindari paragraf lebih dari 4 baris.
- Beri **tombol/bagian "Coba sendiri"** di tiap bab: soal dulu, jawaban disembunyikan (accordion / klik untuk buka).

## A4. Aturan VISUALISASI (berlaku untuk semua `Vxx`)
- **Format:** halaman web (HTML) dengan SVG atau Chart.js/D3; tidak boleh berupa gambar yang dicomot dari internet. Semua gambar dibuat dari data pada file ini.
- **Palet warna konsisten:**
  - Biru tua `#2b4a9b` = garis kurva / judul
  - Biru muda `#9db4ec` = area/luas yang dihitung
  - Merah `#d9534f` = nilai yang **ditanyakan** / ekor / batang yang disorot
  - Emas `#e0a030` = modus / penanda khusus
  - Abu `#666666` = garis bantu, sumbu
- Setiap grafik **wajib punya**: judul, label sumbu (dengan satuan), keterangan (legend) bila ada >1 warna, dan **1 kalimat "Cara membaca grafik ini"** di bawahnya.
- Area yang menjadi jawaban peluang **harus diarsir** dan diberi tulisan nilainya (contoh: "Luas = 0,0668").
- Angka pada grafik harus **sama persis** dengan hasil hitungan di teks.
- **Responsif** (muat di layar HP) dan mendukung mode gelap (warna diambil dari variabel CSS).
- Beri **teks alternatif** (alt text) untuk setiap visual.
- Bila memungkinkan, buat **interaktif ringan** sesuai perintah `[INTERAKTIF]` (slider/tombol), tetapi grafik statis tetap harus tampil lebih dulu.

## A5. Daftar Isi Halaman
1. Statistika dasar → 2. Sampling → 3. Ukuran data → 4. Peluang dasar → 5. Peubah acak → 6. Distribusi diskrit → 7. Distribusi kontinu (Uniform) → 8. Distribusi Normal & rata-rata sampel → 9. Binomial → Normal → 10. Cheat sheet memilih distribusi → 11. Latihan & kunci.

Tambahkan **navigasi samping** (daftar isi lengket) dan tombol "ke atas".

---

# BAGIAN B. MATERI + PERINTAH PER BAB

---

## BAB 1. STATISTIKA DASAR

**💡 Ide singkat:** *Statistik* = hasil ringkasan angka. *Statistika* = ilmu cara mengolah angka itu. Analogi: *statistik* seperti nilai rapor, *statistika* seperti cara menghitung dan membaca rapor.

| Istilah | Arti | Contoh |
|---|---|---|
| **Statistik** | Kumpulan angka/data yang sudah diringkas | Jumlah mahasiswa baru tahun ini |
| **Statistika** | Ilmu mengumpulkan, mengolah, menyajikan, menganalisis, dan menyimpulkan data | Mata kuliah ini |

Alur: **Data mentah → diringkas jadi statistik → ilmunya disebut statistika.**

### Deskriptif vs Inferensial

| | Deskriptif | Inferensial |
|---|---|---|
| Tujuan | Menggambarkan data apa adanya | Menyimpulkan populasi dari sampel |
| Alat | Tabel, grafik, mean, median, modus | Distribusi peluang, estimasi, uji hipotesis |
| Contoh | Rata-rata UTS 40 mahasiswa | Menduga rata-rata nilai **seluruh** mahasiswa dari sampel 40 orang |

**🧭 Cara cepat menentukan:** hanya meringkas data yang ada → deskriptif. Menarik kesimpulan **di luar** data yang ada → inferensial.

**Bidang penerapan (tampilkan sebagai 6 kartu ikon):** Bisnis & ekonomi (riset pasar, prediksi penjualan) • Kesehatan (uji klinis) • Pendidikan (evaluasi belajar) • Teknologi & data science (machine learning, A/B testing) • Pemerintahan (sensus) • Riset ilmiah (uji hipotesis).

**🎨 PERINTAH VISUALISASI**
> **V00 — Diagram populasi vs sampel (statis):** gambar sebuah lingkaran besar berlabel "Populasi (semua mahasiswa IT Del)" berisi banyak titik abu-abu, dan lingkaran kecil di dalamnya berlabel "Sampel (40 mahasiswa)" berisi titik merah. Dua panah: panah ke bawah "Statistika deskriptif: ringkas sampel (mis. rata-rata = 75)" dan panah ke atas "Statistika inferensial: menyimpulkan populasi dari sampel". Cara membaca: sampel adalah "contoh kecil" untuk menebak populasi.

**✅ Ringkasan:** deskriptif = menggambarkan data; inferensial = menyimpulkan populasi dari sampel.

---

## BAB 2. SAMPLING (CARA MENGAMBIL DATA)

**💡 Ide singkat:** Kita jarang bisa mensurvei semua orang, jadi kita ambil sebagian (sampel). Cara mengambilnya menentukan apakah hasilnya adil atau bias.

### A. Probability sampling (setiap anggota punya peluang yang diketahui)

| Metode | Cara kerja | Analogi |
|---|---|---|
| **Simple Random** | Diundi acak dari seluruh populasi | Undian arisan |
| **Stratified** | Populasi dibagi kelompok homogen (strata), ambil sampel dari **setiap** strata | Ambil wakil dari tiap prodi |
| **Cluster** | Populasi dibagi klaster (mis. wilayah), pilih **beberapa klaster** acak, survei semua isinya | Pilih 8 dari 40 kecamatan |
| **Systematic** | Ambil dengan interval tetap | Setiap orang ke-10 di antrean |

### B. Non-probability sampling (tidak berdasarkan peluang)

| Metode | Cara kerja |
|---|---|
| **Convenience** | Ambil yang paling mudah dijangkau (30 orang pertama di kantin) |
| **Purposive** | Ambil berdasarkan kriteria tertentu |
| **Quota** | Tetapkan kuota per kategori, isi tanpa acak |
| **Snowball** | Responden merekomendasikan responden berikutnya (cocok untuk populasi tersembunyi) |

**⚠️ Kesalahan umum:** menukar *Stratified* dan *Cluster*.
**Trik:** Stratified → ambil dari **semua** kelompok. Cluster → ambil **sebagian** kelompok saja, lalu survei semua isinya.

**🎨 PERINTAH VISUALISASI**
> **V01 — Tiga panel sampling (statis, 3 kotak berdampingan):** setiap kotak berisi 60 titik abu-abu acak.
> - Panel 1 "Simple Random": 10 titik merah acak tersebar di mana saja.
> - Panel 2 "Stratified": kotak dibagi 3 pita horizontal oleh garis putus-putus; **3 titik merah di setiap pita**.
> - Panel 3 "Cluster": kotak dibagi 3 kolom vertikal; **2 kolom diwarnai merah semua titiknya**, 1 kolom tetap abu-abu.
> Keterangan: "Titik merah = anggota yang terpilih sebagai sampel". Cara membaca: perhatikan di Stratified setiap pita punya wakil, sedangkan di Cluster ada kolom yang sama sekali tidak diambil.
> **[INTERAKTIF]** tombol "Ambil sampel lagi" yang mengacak ulang titik merah.

**✅ Ringkasan:** probability sampling = peluang terpilih diketahui; non-probability = tidak.

---

## BAB 3. UKURAN DATA

### 3.1 Ukuran pemusatan

**💡 Ide:** "Satu angka yang mewakili data".

| Ukuran | Rumus / cara | Catatan |
|---|---|---|
| **Mean** | x̄ = Σxᵢ / n | Jumlah semua data ÷ banyak data |
| **Median** | Nilai tengah data **terurut** | Genap → rata-rata 2 data tengah |
| **Modus** | Nilai paling sering muncul | Bisa lebih dari satu, atau tidak ada |

**Arti simbol pada rumus mean:**
- **x̄**: rata-rata sampel.
- **Σ**: jumlahkan semua data.
- **xᵢ**: nilai data ke-i.
- **n**: banyaknya data.

**Contoh:** 70, 75, 80, 80, 85, 90, 95 (n = 7)
1. Mean = (70+75+80+80+85+90+95)/7 = 575/7 ≈ **82,14**
2. Median = data ke-4 = **80**
3. Modus = **80** (muncul 2 kali)

**🎨 PERINTAH VISUALISASI**
> **V02 — Diagram batang mean/median/modus:** 7 batang untuk data di atas (sumbu Y 60–100). Batang bernilai 80 (data ke-3 dan ke-4) berwarna **emas** (modus). Garis putus-putus **merah** horizontal di y = 82,14 berlabel "mean ≈ 82,14". Panah dengan label "median = 80 (data ke-4)" menunjuk batang ke-4. Cara membaca: mean tertarik oleh nilai besar (95), median adalah titik tengah urutan, modus adalah yang paling sering.
> **[INTERAKTIF]** slider untuk mengubah data ke-7 (50–200) sehingga terlihat **mean berubah banyak, median tetap** (menjelaskan efek pencilan).

### 3.2 Ukuran letak (kuartil, desil, persentil)

**💡 Ide:** membagi data **terurut** menjadi bagian sama banyak.

| Ukuran | Posisi |
|---|---|
| Kuartil Qᵢ | i(n+1)/4 |
| Desil Dᵢ | i(n+1)/10 |
| Persentil Pᵢ | i(n+1)/100 |

**Arti simbol:**
- **i**: nomor kuartil, desil, atau persentil yang dicari.
- **n**: banyak data.
- Posisi pecahan berarti nilai di antara dua data terdekat.

**Contoh (n = 11):** 60, 62, 65, 68, 70, 72, 75, 78, 80, 85, 90
- Q1 → posisi 1·12/4 = 3 → **65**
- Q2 → posisi 2·12/4 = 6 → **72**
- Q3 → posisi 3·12/4 = 9 → **80**

Jika posisi berupa pecahan (mis. 2,5), ambil nilai **di antara** dua data tersebut.

**🎨 PERINTAH VISUALISASI**
> **V03 — Garis bilangan kuartil:** 11 titik biru pada garis bilangan (60–90). Tiga garis vertikal **merah** pada 65, 72, 80 berlabel "Q1 = 65 (data ke-3)", "Q2 = 72 (data ke-6)", "Q3 = 80 (data ke-9)". Tambahkan **kotak (box)** dari Q1 ke Q3 diarsir biru muda. Cara membaca: kotak berisi 50% data di tengah; panjang kotak = IQR = Q3 − Q1 = 15.

### 3.3 Ukuran penyebaran

| Ukuran | Rumus | Arti |
|---|---|---|
| **Range** | x maks − x min | Selisih terbesar–terkecil |
| **Varians (s²)** | Σ(xᵢ − x̄)² / (n−1) | Rata-rata kuadrat simpangan |
| **Simpangan baku (s)** | √s² | Penyebaran, satuan sama dengan data |

**Arti simbol:**
- **x maks** dan **x min**: nilai terbesar dan terkecil.
- **s²**: varians sampel.
- **s**: simpangan baku sampel.
- **xᵢ**: data ke-i; **x̄**: mean; **n**: banyak data.
- **√**: akar kuadrat.
- Penyebut **n−1** digunakan untuk varians sampel.

**Contoh:** 4, 6, 8, 10, 12 (x̄ = 8)
1. Range = 12 − 4 = **8**
2. Σ(xᵢ−x̄)² = 16 + 4 + 0 + 4 + 16 = 40 → s² = 40/4 = **10**
3. s = √10 ≈ **3,16**

**Cara membaca hasil:** mean ≈ median ≈ modus → data cenderung simetris tanpa pencilan ekstrem. Simpangan baku besar → data sangat menyebar.

> ⚠️ **Koreksi dari PPT:** pada contoh lama tunggu (4, 5, 5, 6, 7, 7, 7, 8, 9, 12), PPT menulis s ≈ 2,26. Dengan rumus n−1 hasil yang benar **s ≈ 2,31** (Σ(xᵢ−x̄)² = 48; s² = 48/9 ≈ 5,33). Gunakan 2,31.

**🎨 PERINTAH VISUALISASI**
> **V03b — Dua sebaran dengan mean sama (opsional):** dua dot-plot atas-bawah. Data A: 4, 6, 8, 10, 12 (s ≈ 3,16). Data B: 7, 8, 8, 8, 9 (mean 8, s ≈ 0,71). Garis vertikal merah pada mean = 8 untuk keduanya. Cara membaca: mean sama, tetapi A jauh lebih menyebar.

---

## BAB 4. PELUANG DASAR

**💡 Ide:** peluang = seberapa mungkin sesuatu terjadi, nilainya antara 0 (mustahil) dan 1 (pasti).

| Istilah | Arti |
|---|---|
| Percobaan | Proses yang menghasilkan suatu hasil |
| Ruang sampel (S) | Semua hasil yang mungkin |
| Titik sampel | Satu anggota S |
| Kejadian (A) | Himpunan bagian dari S |

📌 **Rumus:** P(A) = n(A) / n(S), dengan 0 ≤ P(A) ≤ 1.
**Contoh:** 1 kartu dari 52 kartu, peluang As = 4/52 = 1/13 ≈ 0,077.

**Arti simbol:**
- **P**: peluang.
- **A**: kejadian yang ditanyakan.
- **n(A)**: banyak hasil yang memenuhi kejadian A.
- **S**: ruang sampel, yaitu semua hasil yang mungkin.
- **n(S)**: banyak semua hasil yang mungkin.
- Nilai peluang berada dari **0** (mustahil) sampai **1** (pasti).

### Aturan-aturan

| Aturan | Rumus | Kapan |
|---|---|---|
| Penjumlahan (umum) | P(A∪B) = P(A) + P(B) − P(A∩B) | "A **atau** B" |
| Penjumlahan (saling lepas) | P(A∪B) = P(A) + P(B) | A dan B tidak mungkin bersamaan |
| Bersyarat | P(A\|B) = P(A∩B) / P(B) | "A **jika** B sudah terjadi" |
| Perkalian | P(A∩B) = P(A) · P(B\|A) | "A **dan** B" |
| Perkalian (bebas) | P(A∩B) = P(A) · P(B) | A, B saling tidak memengaruhi |
| **Bayes** | P(A\|B) = P(B\|A) · P(A) / P(B) | Hasil sudah diketahui, ditanya "dari mana asalnya?" |

**Arti simbol aturan peluang:**
- **A** dan **B**: kejadian.
- **∪**: A atau B terjadi.
- **∩**: A dan B terjadi bersama.
- **|**: "dengan syarat".
- **P(A|B)**: peluang A jika B sudah terjadi.
- **P(A∩B)**: peluang A dan B terjadi bersama.
- Pada Bayes, **P(B|A)** adalah peluang B jika A terjadi; urutan syaratnya berbeda dari **P(A|B)**.

**Contoh perkalian tak bebas:** dua kartu As berturut-turut tanpa pengembalian: P = 4/52 × 3/51 = 1/221 ≈ 0,0045.
**Contoh Bayes:** pemasok X (50%, cacat 1%), Y (30%, 2%), Z (20%, 3%). Barang cacat, peluang dari Z?
1. P(cacat) = 0,5·0,01 + 0,3·0,02 + 0,2·0,03 = 0,005 + 0,006 + 0,006 = **0,017**
2. P(Z | cacat) = 0,006 / 0,017 ≈ **0,353**
Arti: walaupun Z hanya 20% dari stok, ia menyumbang ±35% barang cacat.

**🎨 PERINTAH VISUALISASI**
> **V04 — Diagram Venn:** persegi panjang berlabel S; dua lingkaran A (biru muda) dan B (emas transparan) yang beririsan. Irisan berlabel "A∩B". Di bawah, tiga langkah animasi/ilustrasi: (1) arsir A saja, (2) arsir B saja, (3) tunjukkan irisan terhitung dua kali sehingga **dikurangi satu kali**. Rumus P(A∪B) = P(A) + P(B) − P(A∩B) ditampilkan di bawahnya. Contoh angka: 0,60 + 0,50 − 0,30 = 0,80.
> **V05 — Pohon peluang Bayes:** akar "Barang" bercabang ke tiga node "Pemasok X (50%)", "Y (30%)", "Z (20%)". Tiap node bercabang ke "cacat" dengan peluang 1%, 2%, 3% dan hasil kali 0,005 / 0,006 / 0,006 di ujung. Cabang Z disorot **merah**. Di bawah: "P(cacat) = 0,017 → P(Z | cacat) = 0,006/0,017 ≈ 0,353". **[INTERAKTIF]** slider persentase cacat tiap pemasok, hasil Bayes ikut berubah.

**⚠️ Kesalahan umum:** menukar P(A|B) dengan P(B|A). Keduanya **tidak sama**.
**✅ Ringkasan:** "atau" → jumlahkan (kurangi irisan); "dan" → kalikan; "setelah tahu hasilnya" → Bayes.

---

## BAB 5. PEUBAH ACAK

**💡 Ide:** peubah acak X adalah "penerjemah" yang mengubah hasil percobaan (S/G, Angka/Gambar) menjadi **angka**. Secara formal: X : S → ℝ.

| Jenis | Ciri | Contoh |
|---|---|---|
| **Diskrit** | Nilainya bisa **dihitung** (0, 1, 2, ...) | Banyak paket data sukses |
| **Kontinu** | Nilainya berupa **interval**, hasil **mengukur** | Waktu tunggu server |

**Arti simbol:**
- **X**: peubah acak.
- **S**: ruang sampel.
- **ℝ**: himpunan bilangan real.
- **X : S → ℝ**: setiap hasil percobaan dipetakan menjadi sebuah angka.

**Contoh:** kirim 3 paket (S = sukses, G = gagal), X = banyak paket sukses. Ruang sampel n(S) = 8.

| X | Hasil | Jumlah | f(x) = P(X = x) |
|---|---|---|---|
| 0 | GGG | 1 | 1/8 |
| 1 | GGS, GSG, SGG | 3 | 3/8 |
| 2 | GSS, SGS, SSG | 3 | 3/8 |
| 3 | SSS | 1 | 1/8 |

### Fungsi distribusi

| | Diskrit (PMF) | Kontinu (PDF) |
|---|---|---|
| Notasi | f(x) = P(X = x) | f(x) |
| Syarat 1 | f(x) ≥ 0 | f(x) ≥ 0 |
| Syarat 2 | Σ f(x) = 1 | ∫ f(x) dx = 1 |
| Peluang | Jumlahkan f(x) | **Luas di bawah kurva**: P(a≤X≤b) = ∫ₐᵇ f(x) dx |

**Arti simbol:**
- **f(x)**: peluang pada nilai diskrit x atau kepadatan pada nilai kontinu x.
- **Σ**: jumlahkan peluang semua nilai diskrit.
- **∫**: hitung luas atau integral.
- **dx**: perhitungan dilakukan terhadap x.
- **a** dan **b**: batas bawah dan atas interval.

**Catatan kontinu:** P(X = satu titik) = 0, sehingga P(X<c) = P(X≤c).

### Contoh PDF: f(x) = kx², 0 ≤ x ≤ 3
**Arti simbol:**
- **k**: konstanta agar total luas PDF sama dengan 1.
- **x**: nilai peubah.
- **0** dan **3**: batas nilai yang mungkin.
- **a) Cari k:** ∫₀³ kx² dx = k·(27/3) = 9k = 1 → **k = 1/9**
- **b) P(1 ≤ X ≤ 2)** = ∫₁² (1/9)x² dx = (8 − 1)/27 = **7/27 ≈ 0,2593**

### Distribusi gabungan dan marginal
- **Gabungan:** f(x,y) = P(X=x, Y=y), dengan ΣΣ f(x,y) = 1.
- **Marginal X:** g(x) = Σᵧ f(x,y) → jumlahkan per **baris**.
- **Marginal Y:** h(y) = Σₓ f(x,y) → jumlahkan per **kolom**.

**Arti simbol:**
- **f(x,y)**: peluang pasangan X=x dan Y=y.
- **g(x)** dan **h(y)**: peluang masing-masing peubah tanpa melihat peubah lain.
- **Σᵧ**: jumlahkan semua nilai y.
- **Σₓ**: jumlahkan semua nilai x.

**Contoh:** pilih 2 staf dari 2 mahasiswa S1 dan 3 mahasiswa S2. X = jumlah S1, Y = jumlah S2. Karena yang dipilih tepat 2 orang, maka x + y = 2.

| f(x,y) | Y=0 | Y=1 | Y=2 | **g(x)** |
|---|---|---|---|---|
| X=0 | 0 | 0 | 3/10 | **3/10** |
| X=1 | 0 | 6/10 | 0 | **6/10** |
| X=2 | 1/10 | 0 | 0 | **1/10** |
| **h(y)** | 1/10 | 6/10 | 3/10 | **1** |

> ⚠️ **Koreksi dari PPT:** tabel pada PPT menaruh nilai di sel yang tidak mungkin (mis. x=0, y=1 berarti hanya 1 orang terpilih). Hasil marginal g(x) di PPT tetap benar; gunakan tabel di atas.

**🎨 PERINTAH VISUALISASI**
> **V06 — Diagram batang PMF (3 paket):** sumbu X = 0,1,2,3; tinggi batang 1/8, 3/8, 3/8, 1/8; angka pecahan di atas batang. Judul "PMF: jumlah semua batang = 1". Di samping, tampilkan 8 kotak hasil (GGG…SSS) berwarna sesuai nilai X-nya agar terlihat dari mana angka 1-3-3-1 berasal.
> **V07 — Luas = peluang (PDF):** kurva lonceng umum, area di antara garis putus-putus a dan b diarsir biru muda, tulisan "Luas = P(a ≤ X ≤ b)". Teks: "Total luas di bawah seluruh kurva = 1".
> **V08 — Kurva f(x) = x²/9 pada [0, 3]:** kurva dari (0,0) ke (3,1), garis vertikal di x = 3; area x∈[1,2] diarsir, label "Luas = 7/27 ≈ 0,2593". **[INTERAKTIF]** dua slider batas a dan b; nilai luas dihitung ulang = (b³ − a³)/27.
> **V08b — Heatmap tabel gabungan (opsional):** tabel 3×3 di atas, intensitas warna sesuai nilai; di tepi kanan dan bawah tampilkan marginal g(x) dan h(y) sebagai batang kecil.

**✅ Ringkasan:** diskrit → jumlahkan f(x); kontinu → hitung luas di bawah f(x).

---

## BAB 6. DISTRIBUSI DISKRIT

**💡 Ide:** ada 6 "cetakan" distribusi diskrit. Kuncinya adalah **mengenali kondisi percobaan dulu**, baru memilih cetakan.

### Peta cepat

| Distribusi | Kapan dipakai |
|---|---|
| **Binomial** | n percobaan, 2 hasil, p konstan, independen |
| **Multinomial** | Seperti binomial, tapi hasil > 2 kategori |
| **Hipergeometrik** | Ambil **tanpa pengembalian** dari populasi terbatas |
| **Geometrik** | Percobaan sampai **sukses pertama** |
| **Binomial Negatif** | Percobaan sampai **sukses ke-k** |
| **Poisson** | **Jumlah kejadian** dalam interval waktu/ruang |

### Membedakan yang mirip (tampilkan sebagai tabel menonjol)

| Pertanyaan di soal | Distribusi |
|---|---|
| "Berapa kali sukses dari n percobaan?" | Binomial |
| "Percobaan ke berapa sukses **pertama**?" | Geometrik |
| "Percobaan ke berapa sukses **ke-k**?" | Binomial Negatif |
| "Ambil tanpa dikembalikan" | Hipergeometrik |
| "Berapa kejadian per menit/jam?" | Poisson |

---

### 6.1 Binomial
📌 **Rumus:** P(X = x) = C(n,x) · pˣ · (1−p)ⁿ⁻ˣ
| Simbol | Arti |
|---|---|
| n | banyak percobaan |
| x | banyak sukses yang ditanya |
| p | peluang sukses tiap percobaan |
| C(n,x) | banyak cara memilih posisi x sukses dari n |

**Cara membaca rumus:**
- **P(X=x)**: peluang mendapat tepat x sukses.
- **p**: peluang sukses; **1−p**: peluang gagal pada satu percobaan.
- **x** dan **n−x**: banyak sukses dan gagal; pangkat menunjukkan banyaknya masing-masing.
- **C(n,x)**: banyak cara memilih x posisi sukses dari n percobaan.
- **!**: faktorial, misalnya 3! = 3×2×1.

**Contoh 1:** peluang cacat 0,10; ambil 8 produk; tepat 2 cacat?
C(8,2)(0,1)²(0,9)⁶ = 28 × 0,01 × 0,531441 = **0,1488**
**Contoh 2:** 10 soal pilihan ganda (4 opsi), menebak, tepat 3 benar? C(10,3)(0,25)³(0,75)⁷ = 120 × 0,015625 × 0,13348 = **0,2503**

**🎨 V09 — Batang Binomial:** n = 8, p = 0,10; x = 0…8; hitung semua P(X=x) dengan rumus. Batang x = 2 berwarna **merah** dengan label "0,1488"; lainnya biru muda. Cara membaca: karena p kecil, batang tertinggi ada di 0–1 cacat. **[INTERAKTIF]** slider n (1–50) dan p (0–1); batang berubah, tampilkan juga mean = np.

### 6.2 Multinomial
📌 **Rumus:** P = n! / (x₁! x₂! … xₖ!) · p₁ˣ¹ p₂ˣ² … pₖˣᵏ
| Simbol | Arti |
|---|---|
| n | jumlah seluruh percobaan |
| k | jumlah kategori |
| xᵢ | jumlah hasil yang masuk kategori ke-i; total x₁+…+xₖ=n |
| pᵢ | peluang satu percobaan masuk kategori ke-i; total p₁+…+pₖ=1 |
| n!/(x₁!…xₖ!) | banyak susunan hasil dengan jumlah tiap kategori tersebut |

**Contoh:** 6 mahasiswa; motor 0,5, mobil 0,2, angkutan umum 0,3. Tepat 3 motor, 2 mobil, 1 angkutan umum?
6!/(3!2!1!) = 60 → 60 × 0,125 × 0,04 × 0,3 = **0,09**
**Contoh 2:** 5 pelanggan; A 0,4, B 0,35, C 0,25; 2 A, 2 B, 1 C → 30 × 0,16 × 0,1225 × 0,25 = **0,147**

**🎨 V09b — Diagram "pembagian kotak":** 6 ikon orang diberi warna: 3 biru (motor), 2 merah (mobil), 1 hijau (umum). Di sampingnya tampilkan "60 cara menyusun" dengan 3–4 contoh susunan.

### 6.3 Hipergeometrik
📌 **Rumus:** P(X=x) = C(K,x) · C(N−K, n−x) / C(N,n)
| Simbol | Arti |
|---|---|
| N | total populasi |
| K | jumlah "sukses" di populasi |
| n | banyak yang diambil |
| x | sukses yang diinginkan |

**Catatan notasi:**
- **C(a,b)**: banyak cara memilih b objek dari a tanpa memperhatikan urutan.
- **!**: faktorial.
- **N−K**: banyak objek yang bukan sukses.

**Contoh 1:** 10 komponen, 4 cacat, ambil 3. Tepat 2 cacat? C(4,2)·C(6,1)/C(10,3) = 6·6/120 = 36/120 = **0,30**
**Contoh 2:** 12 bibit, 5 unggul, ambil 4, tepat 3 unggul? C(5,3)·C(7,1)/C(12,4) = 70/495 ≈ **0,1414**

**Beda dengan Binomial:** pada hipergeometrik peluang tiap pengambilan **berubah** karena tidak dikembalikan.

**🎨 V10 — Ilustrasi kotak komponen:** 10 lingkaran: 4 merah ("cacat, K") dan 6 biru ("baik, N−K"). Lalu animasi mengambil 3 lingkaran tanpa mengembalikan; tampilkan satu contoh hasil "2 merah + 1 biru". Di bawah: perhitungan 36/120 = 0,30. **[INTERAKTIF]** tombol "Ambil 3" untuk simulasi acak dan penghitung berapa kali muncul tepat 2 cacat (mendekati 30% setelah banyak ulangan).

### 6.4 Geometrik
📌 **Rumus:** P(X=x) = (1−p)ˣ⁻¹ · p, x = 1, 2, 3, …
**Arti simbol:**
- **P(X=x)**: peluang sukses pertama tepat pada percobaan ke-x.
- **p**: peluang sukses tiap percobaan; **1−p**: peluang gagal.
- **x−1**: banyak kegagalan sebelum sukses pertama.
Artinya: gagal (x−1) kali dulu, lalu sukses.
**Contoh 1:** p = 0,2; sukses pertama pada percobaan ke-4: 0,8³ × 0,2 = 0,512 × 0,2 = **0,1024**
**Contoh 2:** p = 0,7; sukses pertama pada percobaan ke-3: 0,3² × 0,7 = **0,063**

**🎨 V11 — Batang Geometrik:** p = 0,2, x = 1…12. Batang menurun (0,2; 0,16; 0,128; **0,1024**; …). Batang x = 4 **merah**. Cara membaca: semakin lama menunggu sukses pertama, semakin kecil peluangnya.

### 6.5 Binomial Negatif
📌 **Rumus:** P(X=x) = C(x−1, k−1) · pᵏ · (1−p)ˣ⁻ᵏ, x = k, k+1, …
**Arti simbol:**
- **k**: jumlah sukses yang ditunggu.
- **x**: nomor percobaan saat sukses ke-k terjadi.
- **p**: peluang sukses per percobaan.
- **C(x−1,k−1)**: memilih posisi k−1 sukses pada x−1 percobaan awal.
Artinya: percobaan ke-x adalah sukses ke-k; sebelum itu ada (k−1) sukses di antara (x−1) percobaan.
**Contoh 1:** p = 0,4; sukses ke-3 tepat di percobaan ke-7: C(6,2)(0,4)³(0,6)⁴ = 15 × 0,064 × 0,1296 = **0,1244**
**Contoh 2:** p = 0,3; sukses ke-2 di percobaan ke-5: C(4,1)(0,3)²(0,7)³ = 4 × 0,09 × 0,343 = **0,1235**

**🎨 V12 — Garis waktu percobaan:** 7 kotak berderet "1…7". Kotak ke-7 berwarna hijau (sukses ke-3). Di antara kotak 1–6, tunjukkan **satu contoh** susunan 2 sukses + 4 gagal, dan tulis "ada C(6,2) = 15 susunan seperti ini". Tambahkan batang PMF Binomial Negatif (k=3, p=0,4) dengan x=7 disorot merah.

### 6.6 Poisson
📌 **Rumus:** P(X=x) = e⁻λ · λˣ / x!, x = 0, 1, 2, …  (λ = rata-rata kejadian per interval)
**Arti simbol:**
- **X**: banyak kejadian; **x**: jumlah kejadian yang ditanyakan.
- **λ (lambda)**: rata-rata kejadian pada interval yang sama.
- **e**: konstanta matematika sekitar 2,718.
- **x!**: faktorial x.
**Contoh 1:** rata-rata 3 pelanggan per 10 menit, tepat 2 pelanggan: e⁻³·3²/2! = 0,0498 × 9 / 2 = **0,2240**
**Contoh 2:** rata-rata 5 permintaan/menit, tepat 7: e⁻⁵·5⁷/7! ≈ **0,1044**
⚠️ **Pastikan interval soal sama dengan interval λ.** Jika λ = 5 per menit dan ditanya per 2 menit, pakai λ = 10.

**🎨 V13 — Batang Poisson:** λ = 3, x = 0…10; x = 2 disorot merah (0,2240). **[INTERAKTIF]** slider λ (0,5–15), batang bergeser dan makin simetris untuk λ besar.

**🎨 V14b — Diagram alur memilih distribusi (lihat BAB 10, kode V21).**

**✅ Ringkasan:** kenali kondisi percobaan dulu → baru pilih distribusi.

---

## BAB 7. DISTRIBUSI KONTINU: SERAGAM (UNIFORM)

**💡 Ide:** semua nilai di antara a dan b "sama mungkin". Peluang hanya bergantung pada **panjang interval** (seperti bagian dari seutas tali).

**Notasi:** X ~ U(a, b)

| Besaran | Rumus |
|---|---|
| PDF | f(x) = 1/(b−a), a ≤ x ≤ b |
| CDF | F(x) = (x−a)/(b−a) |
| Peluang interval | P(c ≤ X ≤ d) = (d−c)/(b−a) |
| Mean | (a+b)/2 |
| Varians | (b−a)²/12 |

**Arti simbol:**
- **X**: nilai yang diukur.
- **a** dan **b**: batas bawah dan atas interval Uniform.
- **c** dan **d**: batas interval yang ditanyakan.
- **f(x)**: tinggi kepadatan; **F(x)**: peluang kumulatif sampai x.
- **Mean**: nilai tengah interval; **varians**: ukuran penyebaran.

**Contoh 1:** waktu tunggu bus U(10,20). P(12≤X≤16) = (16−12)/(20−10) = 4/10 = **0,40**
**Contoh 2:** X ~ U(5,17): Mean = 11; Varians = 144/12 = 12; P(X>14) = 3/12 = **0,25**
**Contoh 3:** U(4,10): P(X<7) = 3/6 = **0,50** (karena kontinu, P(X<7) = P(X≤7))

**🎨 V14 — Persegi panjang Uniform:** U(10,20): garis datar setinggi 0,1 dari x=10 sampai x=20 (nol di luar). Area x∈[12,16] diarsir, label "Luas = 4 × 0,1 = 0,40". **[INTERAKTIF]** dua slider c dan d; hitung ulang (d−c)/10 dan arsir mengikuti.

**⚠️ Kesalahan umum:** memakai interval di luar [a,b]. Potong dulu interval agar berada di dalam [a,b].
**✅ Ringkasan:** peluang Uniform = panjang interval yang ditanya ÷ panjang seluruh interval.

---

## BAB 8. DISTRIBUSI NORMAL & RATA-RATA SAMPEL

### 8.1 Distribusi Normal

**💡 Ide:** banyak hal di alam (tinggi badan, nilai ujian, berat produk) berkumpul di sekitar rata-rata dan makin jarang di ujung: bentuk **lonceng**.

**Notasi:** X ~ N(μ, σ²). **μ** = pusat kurva; **σ** = lebar kurva (σ besar → lebih melebar).
**Arti simbol:**
- **X**: nilai pengamatan.
- **N**: distribusi Normal.
- **μ (mu)**: mean populasi.
- **σ (sigma)**: simpangan baku populasi; **σ²**: varians.

**Aturan empiris**

| Rentang | Mencakup kira-kira |
|---|---|
| μ ± σ | 68% |
| μ ± 2σ | 95% |
| μ ± 3σ | 99,7% |

**Langkah mengerjakan soal Normal (tampilkan sebagai 4 langkah bernomor):**
1. Standardisasi: **Z = (X − μ) / σ**
2. Baca Φ(z) dari tabel normal baku (Φ(z) = P(Z ≤ z))
3. Pilih bentuk:

| Yang ditanya | Rumus |
|---|---|
| P(X < x) | Φ(z) |
| P(X > x) | 1 − Φ(z) |
| P(a < X < b) | Φ(z₂) − Φ(z₁) |

4. Periksa: 0 ≤ P ≤ 1.

**Arti simbol standardisasi:**
- **Z**: skor baku, yaitu jarak X dari mean dalam satuan simpangan baku.
- **X**: nilai yang diperiksa; **μ**: mean; **σ**: simpangan baku.
- **Φ(z)**: peluang kumulatif sampai skor z.
- **z₁** dan **z₂**: skor baku untuk batas bawah dan atas.

**Nilai Φ yang sering dipakai**

| z | −1 | 1 | 1,5 | 1,6 | 1,645 | 1,96 | 2 | −2 |
|---|---|---|---|---|---|---|---|---|
| Φ(z) | 0,1587 | 0,8413 | 0,9332 | 0,9452 | 0,95 | 0,975 | 0,9772 | 0,0228 |

**Contoh 1:** N(70, 10²), P(X>85): Z = (85−70)/10 = 1,5 → 1 − 0,9332 = **0,0668** (hanya ±6,68% nilai di atas 85)
**Contoh 2:** N(500, 20²), P(480≤X≤530): Z₁ = −1, Z₂ = 1,5 → 0,9332 − 0,1587 = **0,7745**
**Contoh 3:** N(20; 0,5²), P(19,5≤X≤20,8): Z₁ = −1, Z₂ = 1,6 → 0,9452 − 0,1587 = **0,7865**

**🎨 PERINTAH VISUALISASI**
> **V15 — Aturan empiris:** kurva Normal baku dengan tiga warna bertingkat (biru tua untuk μ±σ, sedang untuk μ±2σ, muda untuk μ±3σ). Di atas kurva, tiga panah dua arah merah berlabel "68% (μ ± σ)", "95% (μ ± 2σ)", "99,7% (μ ± 3σ)". Sumbu X berlabel μ−3σ … μ+3σ. **[INTERAKTIF]** slider μ dan σ: kurva bergeser (μ) atau melebar/menyempit (σ), luas total tetap 1.
> **V16 — Tiga bentuk peluang:** tiga kurva berdampingan: (1) P(X < x) arsir kiri titik x; (2) P(X > x) arsir kanan; (3) P(a < X < b) arsir di antara a dan b. Judul tiap panel memuat rumusnya (Φ(z), 1−Φ(z), Φ(z₂)−Φ(z₁)).
> **V17 — Standardisasi N(70, 10²):** kurva dengan **dua sumbu**: sumbu bawah X (40…100) dan sumbu atas Z (−3…3) dengan Z = (X−70)/10. Garis putus-putus pada X = 85 (Z = 1,5). Area kiri diarsir biru muda berlabel "Φ(1,5) = 0,9332", ekor kanan **merah** berlabel "P(X>85) = 1 − 0,9332 = 0,0668". Cara membaca: standardisasi hanya menggeser dan mengubah skala sumbu, bentuk lonceng tetap.

### 8.2 Rata-rata sampel (X̄)

**💡 Ide:** rata-rata dari banyak data lebih "stabil" daripada satu data. Makin besar sampel (n), makin rapat sebarannya.

📌 Jika populasi N(μ, σ²) dan diambil n sampel:
**X̄ ~ N(μ, σ²/n)**, **SE = σ/√n**, **Z = (x̄ − μ) / SE**
Untuk n besar, pendekatan Normal untuk X̄ juga dipakai (Teorema Limit Pusat).

**Arti simbol:**
- **X̄ (x-bar)**: rata-rata sampel.
- **n**: ukuran sampel.
- **σ²/n**: varians rata-rata sampel.
- **SE**: standard error atau simpangan baku rata-rata sampel.
- **x̄**: rata-rata sampel yang diamati.
- Semakin besar **n**, semakin kecil **SE**.

⚠️ **Kesalahan umum:** membagi dengan σ, padahal untuk rata-rata sampel harus dibagi **SE**.

**Contoh 1:** X ~ N(50, 2²), n = 16, P(X̄>50,75): SE = 2/4 = 0,5 → Z = 0,75/0,5 = 1,5 → **0,0668**
**Contoh 2:** μ = 10, σ = 0,8, n = 64, P(9,8≤X̄≤10,2): SE = 0,1 → Z = −2 dan 2 → 0,9772 − 0,0228 = **0,9544**

**🎨 V18 — Individu vs rata-rata:** dua kurva Normal berpusat di 50 pada sumbu yang sama (44–56): kurva abu lebar (σ = 2, "data individu") dan kurva biru tinggi-sempit (SE = 0,5, "rata-rata n=16"). Ekor kanan kurva biru di x > 50,75 diarsir **merah**, label "P(X̄>50,75) = 0,0668". Cara membaca: rata-rata sampel jauh lebih rapat, jadi nilai ekstrem lebih jarang. **[INTERAKTIF]** slider n (1–100): kurva biru menyempit mengikuti SE = σ/√n.

**✅ Ringkasan:** data tunggal → bagi σ; rata-rata sampel → bagi σ/√n.

---

## BAB 9. PENDEKATAN BINOMIAL KE NORMAL

**💡 Ide:** menghitung Binomial untuk n besar sangat melelahkan (banyak suku). Bentuk batangnya mendekati lonceng, jadi kita pinjam Normal.

**Syarat:** np ≥ 5 **dan** n(1−p) ≥ 5.
**Parameter:** μ = np, σ = √(np(1−p)).

**Arti simbol:**
- **X**: jumlah sukses Binomial; **Y**: peubah Normal pendekatan.
- **n**: jumlah percobaan; **p**: peluang sukses.
- **μ**: mean Binomial; **σ**: simpangan baku Binomial.
- **k**, **a**, dan **b**: batas jumlah sukses yang ditanyakan.

### Koreksi kontinuitas (±0,5)

| Soal Binomial | Ganti menjadi (Normal) |
|---|---|
| P(X ≤ k) | P(Y < k + 0,5) |
| P(X ≥ k) | P(Y > k − 0,5) |
| P(X < k) | P(Y < k − 0,5) |
| P(X > k) | P(Y > k + 0,5) |
| P(a ≤ X ≤ b) | P(a − 0,5 < Y < b + 0,5) |

**Arti simbol koreksi kontinuitas:**
- **X**: peubah diskrit bernilai bulat.
- **Y**: peubah Normal kontinu yang menjadi pendekatan.
- **k**: batas bilangan bulat; **a** dan **b**: batas bawah dan atas.
- **0,5**: penggeser batas agar luas kurva mewakili batang peluang yang tepat.

**Alasan:** Binomial bernilai bulat (diskrit), Normal kontinu. Satu nilai bulat k "menempati" selang k−0,5 sampai k+0,5 pada kurva.
**Trik ingat:** "Selalu **perluas** daerah yang ingin dimasukkan setengah langkah." Pada ≥ dan ≤ batas melebar; pada < dan > batas menyempit.

**Contoh 1:** 200 transaksi, p(gagal) = 0,10, P(X ≥ 25)?
μ = 20; σ = √18 ≈ 4,243; P(Y > 24,5) → Z = 4,5/4,243 ≈ 1,061 → 1 − 0,8556 ≈ **0,144**
**Contoh 2:** 500 produk, p(cacat) = 0,04, P(15 ≤ X ≤ 25)?
μ = 20; σ = √19,2 ≈ 4,382; P(14,5 < Y < 25,5) → Z = ±1,255 → Φ(1,255) − Φ(−1,255) ≈ **0,79**

**🎨 PERINTAH VISUALISASI**
> **V19 — Zoom koreksi kontinuitas:** batang Binomial Bin(200; 0,10) untuk x = 21…29, tiap batang lebar 1 (berpusat di bilangan bulat, jadi batang x=25 menempati 24,5–25,5). Overlay kurva Normal(μ=20, σ=4,243). Garis putus-putus vertikal di **24,5**. Batang x ≥ 25 **merah**. Anotasi panah: "batang X = 25 menempati selang 24,5 – 25,5". Cara membaca: agar luas kurva sama dengan luas batang mulai dari 25, batas dimulai dari 24,5 bukan 25.
> **V20 — Binomial ≈ Normal:** batang Bin(200; 0,10) untuk x = 8…35 (merah untuk x ≥ 25), overlay kurva Normal(20; 4,243), garis 24,5, judul "P(X ≥ 25) ≈ 0,144". **[INTERAKTIF]** slider n (10–500) dan p: tampilkan batang + kurva Normal; tampilkan pesan "Syarat np≥5 dan n(1−p)≥5 terpenuhi ✅/❌".

---

## BAB 10. CHEAT SHEET MEMILIH DISTRIBUSI

**Langkah umum (tampilkan sebagai 6 langkah):**
1. Tentukan variabel **diskrit** atau **kontinu**.
2. Pilih distribusi sesuai kondisi soal.
3. Tulis parameternya: (a,b) / (μ,σ) / (n,p) / λ.
4. Ubah pertanyaan menjadi kejadian peluang.
5. Hitung (rasio interval / standardisasi Z / rumus PMF).
6. Cek: 0 ≤ P ≤ 1.

| Kondisi | Distribusi | Parameter |
|---|---|---|
| n tetap, 2 hasil, p konstan | Binomial | n, p |
| > 2 kategori | Multinomial | n, p₁…pₖ |
| Tanpa pengembalian | Hipergeometrik | N, K, n |
| Sampai sukses pertama | Geometrik | p |
| Sampai sukses ke-k | Binomial Negatif | k, p |
| Jumlah kejadian per interval | Poisson | λ |
| Nilai merata di interval | Uniform | a, b |
| Pengukuran berbentuk lonceng | Normal | μ, σ |
| Binomial dengan n besar | Normal (hampiran) | μ = np, σ² = np(1−p) |

**Arti simbol parameter:**
- **a** dan **b**: batas Uniform.
- **μ** dan **σ**: mean dan simpangan baku Normal.
- **n** dan **p**: banyak percobaan dan peluang sukses.
- **λ**: rata-rata kejadian per interval.
- **N** dan **K**: ukuran populasi dan banyak sukses dalam populasi.
- **k**: banyak sukses yang dituju.

**Kata kunci soal**

| Kata | Simbol |
|---|---|
| "kurang dari" | X < c |
| "lebih dari" | X > c |
| "paling banyak" | X ≤ c |
| "sedikitnya / paling sedikit" | X ≥ c |
| "antara" | a < X < b |

**🎨 PERINTAH VISUALISASI**
> **V21 — Diagram alur (flowchart) memilih distribusi:** mulai dari "Apa yang dihitung/diukur?" → percabangan "dihitung (diskrit)" atau "diukur (kontinu)".
> - Diskrit → "Jumlah sukses dari n percobaan?" → "Dengan pengembalian & 2 hasil → **Binomial**", "dengan pengembalian & >2 hasil → **Multinomial**", "tanpa pengembalian → **Hipergeometrik**".
> - Diskrit → "Percobaan ke berapa sukses?" → "pertama → **Geometrik**", "ke-k → **Binomial Negatif**".
> - Diskrit → "Jumlah kejadian per interval → **Poisson**".
> - Kontinu → "merata di [a,b] → **Uniform**", "lonceng/simetris → **Normal**".
> - Garis putus-putus dari Binomial ke Normal berlabel "n besar: np ≥ 5 dan n(1−p) ≥ 5".
> Setiap kotak hasil diberi satu contoh soal pendek. **[INTERAKTIF]** klik jawaban (ya/tidak) untuk menelusuri jalur.
> **V22 — "Kartu pembanding" 6 distribusi diskrit:** 6 kartu kecil, masing-masing berisi mini-grafik batang bentuk khasnya (Binomial: lonceng/miring, Geometrik: menurun, Poisson: miring kanan, dst.), nama, dan satu kalimat kapan dipakai.

---

# BAGIAN C. DAFTAR RINGKAS SEMUA VISUALISASI (CHECKLIST PEMBUAT)

| Kode | Bab | Isi visual | Data kunci | Interaktif? |
|---|---|---|---|---|
| V00 | 1 | Populasi vs sampel | 40 dari seluruh mahasiswa | Tidak |
| V01 | 2 | 3 panel sampling | 60 titik, 10 terpilih | Ya (acak ulang) |
| V02 | 3 | Mean/median/modus | 70,75,80,80,85,90,95 | Ya (slider pencilan) |
| V03 | 3 | Kuartil + box | 11 data, Q1=65, Q2=72, Q3=80 | Tidak |
| V03b | 3 | Dua sebaran mean sama | s ≈ 3,16 vs 0,71 | Tidak |
| V04 | 4 | Diagram Venn | 0,6 / 0,5 / 0,3 → 0,8 | Tidak |
| V05 | 4 | Pohon Bayes | X/Y/Z → 0,353 | Ya (slider) |
| V06 | 5 | PMF 3 paket | 1/8, 3/8, 3/8, 1/8 | Tidak |
| V07 | 5 | Luas = peluang | kurva umum | Tidak |
| V08 | 5 | f(x)=x²/9 | luas 7/27 | Ya (slider a,b) |
| V08b | 5 | Heatmap gabungan | tabel 3×3 | Tidak |
| V09 | 6 | Binomial | n=8, p=0,1 → 0,1488 | Ya (n,p) |
| V09b | 6 | Multinomial | 3-2-1 → 0,09 | Tidak |
| V10 | 6 | Hipergeometrik | 4 cacat dari 10 → 0,30 | Ya (simulasi) |
| V11 | 6 | Geometrik | p=0,2 → 0,1024 | Tidak |
| V12 | 6 | Binomial Negatif | k=3, p=0,4 → 0,1244 | Tidak |
| V13 | 6 | Poisson | λ=3 → 0,2240 | Ya (λ) |
| V14 | 7 | Uniform | U(10,20) → 0,40 | Ya (c,d) |
| V15 | 8 | Aturan empiris | 68/95/99,7 | Ya (μ,σ) |
| V16 | 8 | Tiga bentuk peluang Normal | Φ, 1−Φ, selisih Φ | Tidak |
| V17 | 8 | Standardisasi dua sumbu | N(70,10²), P(X>85)=0,0668 | Tidak |
| V18 | 8 | Individu vs rata-rata | σ=2, SE=0,5 | Ya (n) |
| V19 | 9 | Koreksi kontinuitas | batas 24,5 | Tidak |
| V20 | 9 | Binomial ≈ Normal | Bin(200;0,1) → 0,144 | Ya (n,p) |
| V21 | 10 | Flowchart pilih distribusi | lihat Bab 10 | Ya (klik) |
| V22 | 10 | Kartu 6 distribusi | mini-grafik | Tidak |

**Aturan kualitas akhir (periksa sebelum selesai):**
- [ ] Setiap bab mengikuti 7 bagian struktur (Bagian A2).
- [ ] Setiap visual punya judul, label sumbu, area jawaban diarsir, dan kalimat "Cara membaca".
- [ ] Semua angka di grafik sama dengan hasil hitungan di teks.
- [ ] Rumus selalu diikuti arti simbol dan contoh angka.
- [ ] Tampilan nyaman di HP; ada mode gelap.
- [ ] Dua koreksi PPT (simpangan baku 2,31 dan tabel gabungan) sudah dipakai.

---

# BAGIAN D. LATIHAN MANDIRI + KUNCI JAWABAN

> **Perintah tampilan:** tampilkan soal terlebih dahulu; kunci jawaban disembunyikan di balik tombol "Lihat jawaban" (accordion). Di bawah tiap kunci, tambahkan satu baris "Bab terkait" yang menaut ke bab penjelasan.

### D1. Statistika & peluang dasar
1. Data: 60, 65, 65, 70, 72, 75, 80, 85, 90. Hitung mean, median, modus, Q1, Q3, IQR, range, varians, simpangan baku.
   **Kunci:** mean ≈ 73,56; median = 72; modus = 65; Q1 = 65; Q3 = 82,5; IQR = 17,5; range = 30; s² ≈ 98,78; s ≈ 9,94.
2. Dua koin dilempar. Peluang tepat satu Angka? **Kunci:** S = {AA, AG, GA, GG}; P = 2/4 = **0,5**.
3. Kotak 4 bola merah, 6 biru. P(merah)? **Kunci:** 4/10 = **0,4**.
4. Dua dadu, jumlah mata = 8? **Kunci:** 5/36 ≈ **0,139**.
5. P(Matematika)=0,5; P(Statistika)=0,4; P(keduanya)=0,25. P(atau)? **Kunci:** 0,5+0,4−0,25 = **0,65**.
6. P(B)=0,3; P(A∩B)=0,12. P(A|B)? **Kunci:** 0,12/0,3 = **0,4** (jika B terjadi, peluang A terjadi 40%).
7. Pemasok X (50%, cacat 1%), Y (30%, 2%), Z (20%, 3%). Barang cacat, peluang dari Z? **Kunci:** 0,006/0,017 ≈ **0,353**.
8. Dua kartu As berturut-turut tanpa pengembalian? **Kunci:** 4/52 × 3/51 = 1/221 ≈ **0,0045**.
9. Tentukan metode sampling: (a) 5 prodi, ingin tiap prodi terwakili proporsional; (b) 30 mahasiswa pertama di kantin; (c) 8 dari 40 kecamatan dipilih acak lalu semua puskesmasnya disurvei; (d) responden merekomendasikan responden berikutnya.
   **Kunci:** (a) Stratified; (b) Convenience; (c) Cluster; (d) Snowball.

### D2. Distribusi diskrit
10. **Studi kasus:** peluang produk cacat 0,08, sampel 10 produk.
    - Distribusi: **Binomial** (n=10, p=0,08; independen, 2 hasil).
    - P(X=1) = 10(0,08)(0,92)⁹ ≈ **0,378**.
    - P(X≤2) ≈ 0,434 + 0,378 + 0,148 ≈ **0,960**.
    - Interpretasi: ±96% sampel berisi ≤ 2 cacat; bila sering > 2 cacat, proses produksi perlu diperiksa.
    - Tidak cocok binomial bila pengambilan tanpa pengembalian dari populasi kecil (pakai hipergeometrik), atau p tidak konstan / produk tidak independen.

### D3. Uniform
11. X ~ U(0,60), P(15≤X≤42)? **Kunci:** 27/60 = **0,45**.
12. Waktu proses U(8,18): mean dan varians? **Kunci:** mean = 13; varians = 100/12 ≈ **8,33**.
13. X ~ U(20,50): P(X<27) = 7/30 ≈ **0,233**; P(30≤X≤45) = 15/30 = **0,5**.
14. X ~ U(30,50): P(35<X<44)? **Kunci:** 9/20 = **0,45**.

### D4. Normal
15. X ~ N(80,12²), P(X≤92)? **Kunci:** Z = 1 → **0,8413**.
16. X ~ N(100,15²), P(85≤X≤125)? **Kunci:** Z = −1 dan 1,67 → 0,9525 − 0,1587 ≈ **0,794**.
17. X ~ N(60,8²), P(X≤x) = 0,95? **Kunci:** z = 1,645 → x = 60 + 1,645·8 ≈ **73,16**.
18. X ~ N(40,6²), P(X>49)? **Kunci:** Z = 1,5 → **0,0668**.
19. X ~ N(100,10²), P(90≤X≤115)? **Kunci:** Z = −1 dan 1,5 → **0,7745**.

### D5. Rata-rata sampel
20. μ=75, σ=12, n=36, P(X̄>78)? **Kunci:** SE = 2, Z = 1,5 → **0,0668**.
21. μ=200, σ=20, n=100, P(198≤X̄≤204)? **Kunci:** SE = 2, Z = −1 dan 2 → 0,9772 − 0,1587 ≈ **0,8185**.
22. N(50,5²), n=25: interval simetris 95% untuk X̄? **Kunci:** SE = 1 → 50 ± 1,96 → **(48,04 ; 51,96)**.

### D6. Binomial ke Normal
23. Bin(100; 0,3), P(X≥35)? **Kunci:** μ=30, σ≈4,583; P(Y>34,5) → Z≈0,98 → **≈ 0,163**.
24. Bin(400; 0,05), P(15≤X≤25)? **Kunci:** μ=20, σ≈4,359; P(14,5<Y<25,5) → Z≈±1,26 → **≈ 0,793**.
25. Bin(250; 0,20), P(X<45)? **Kunci:** μ=50, σ≈6,325; P(Y<44,5) → Z≈−0,87 → **≈ 0,192**.

### D7. Komprehensif
26. U(5,15): P(7≤X≤12) = 5/10 = **0,5**; E(X) = **10**.
27. N(72,8²): P(60≤X≤85)? **Kunci:** Z = −1,5 dan 1,625 → **≈ 0,881**.
28. μ=50, σ=10, n=25: P(48≤X̄≤53)? **Kunci:** SE=2, Z=−1 dan 1,5 → **0,7745**.
29. Bin(300; 0,08), P(X≥30)? **Kunci:** μ=24, σ≈4,699; P(Y>29,5) → Z≈1,17 → **≈ 0,121**.
30. **Mengapa perlu koreksi kontinuitas?**
    **Kunci:** Binomial hanya bernilai bilangan bulat (diskrit), sedangkan Normal kontinu. Satu nilai bulat k pada Binomial sebanding dengan selang k−0,5 sampai k+0,5 pada kurva Normal. Tanpa koreksi, luas di bawah kurva menjadi kurang akurat, terutama untuk n yang tidak terlalu besar.

---

### Referensi
- Walpole, Myers, Myers & Ye (2012). *Probability & Statistics for Engineers and Scientists* (9th ed.). Pearson.
- Wackerly, Mendenhall & Scheaffer (2008). *Mathematical Statistics with Applications* (7th ed.). Duxbury Press.
- Devore (2016). *Probability and Statistics for Engineering and the Sciences* (9th ed.). Cengage.

> Catatan: notasi dan aturan pendekatan dapat sedikit berbeda antar buku. Ikuti konvensi yang ditetapkan dosen saat tugas atau ujian. Nilai dari tabel Z bisa berbeda di desimal terakhir.
