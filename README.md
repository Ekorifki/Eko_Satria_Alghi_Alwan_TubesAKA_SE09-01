# Pengurutan Katalog Tontonan Netflix Berdasarkan Tahun Rilis — Perbandingan Insertion Sort (Iteratif) vs Merge Sort (Rekursif)

Aplikasi web interaktif berbasis **React + Vite + TypeScript + Tailwind CSS** untuk membandingkan efisiensi waktu eksekusi (*running time*) dan jumlah operasi perbandingan antara algoritma **Insertion Sort (Iteratif)** dan **Merge Sort (Rekursif)** dalam mengurutkan katalog film dan serial TV Netflix berdasarkan tahun rilis (`release_year`).

---

## Anggota Kelompok (SE09-01)

| No | Nama Lengkap | NIM |
| :---: | :--- | :---: |
| 1 | Hafiz Alwan Susilo | `109092500004` |
| 2 | M. Alghifari Agin Ramadhani | `109092500007` |
| 3 | Satria Bakti Wijaya | `109092500017` |
| 4 | Eko Rifki Setyawan | `109092500036` |

---

## 1. Deskripsi Studi Kasus Permasalahan

Platform streaming seperti Netflix mengelola ribuan judul film (*Movie*) dan serial (*TV Show*). Salah satu fitur utama yang sering digunakan pengguna saat menelusuri katalog adalah **pengurutan berdasarkan tahun rilis (`release_year`)**, baik dari rilis terbaru ke terlama (`DESC`) maupun dari klasik ke terbaru (`ASC`).

Pada dataset asli **Netflix Movies and TV Shows** (`public/data/netflix_titles.csv` berisi **8.807 entri**), kolom `release_year` memiliki rentang dari era klasik hingga tahun 2021 dengan banyak entri yang memiliki tahun rilis sama (*duplicate keys*). Seiring bertambahnya jumlah judul dalam katalog (disimulasikan melalui *sampling* hingga `n = 8.807` dan *bootstrapping* hingga `n = 25.000+`), pemilihan algoritma pengurutan sangat menentukan responsivitas aplikasi.

---

## 2. Deskripsi Algoritma & Relevansinya terhadap Studi Kasus

Seluruh algoritma diimplementasikan secara manual menggunakan **Strategy Pattern** (`SortStrategy`, `InsertionSortStrategy`, `MergeSortStrategy`, dan `CatalogSorter`) tanpa `Array.prototype.sort()` maupun library pengurutan pihak ketiga.

### A. Insertion Sort (Iteratif)
- **Mekanisme:** Bekerja secara iteratif dengan membangun bagian array yang sudah terurut satu elemen demi satu elemen. Pada tiap iterasi `i`, elemen `key` dibandingkan mundur terhadap elemen-elemen sebelumnya (`j = i - 1 .. 0`) dan menggeser elemen yang lebih besar/kecil ke kanan hingga posisi yang tepat ditemukan.
- **Relevansi terhadap studi kasus:**
  1. **Skenario katalog hampir/sudah terurut (*Best Case*):** Katalog film sering kali sudah tersusun kronologis lalu hanya menerima beberapa judul baru; dalam kondisi ini Insertion Sort bekerja dalam waktu linear $O(n)$.
  2. **Stabilitas & hemat memori:** Bersifat *stable* (judul dengan `release_year` sama tetap mempertahankan urutan aslinya) dan *in-place* dengan memori tambahan konstan $O(1)$.

### B. Merge Sort (Rekursif — *Divide & Conquer*)
- **Mekanisme:** Memecah array secara rekursif menjadi dua sub-array hingga berukuran 1 (*base case* `left >= right`), kemudian menggabungkannya kembali (*merge*) secara terurut menggunakan buffer bantu `aux`.
- **Relevansi terhadap studi kasus:**
  1. **Skalabilitas katalog besar:** Menjamin kompleksitas waktu $\Theta(n \log n)$ pada kondisi terurut, acak, maupun terurut terbalik (*Worst Case*), sehingga tetap responsif saat katalog tumbuh hingga puluhan ribu entri.
  2. **Stabilitas pengurutan:** Menggunakan perbandingan `<=` (ASC) / `>=` (DESC) pada sub-array kiri saat penggabungan, sehingga tetap menjaga kestabilan urutan judul dengan `release_year` yang sama.

---

## 3. Cara Menjalankan Aplikasi Secara Lokal

1. **Clone repositori & masuk ke direktori proyek**
   ```bash
   git clone https://github.com/Ekorifki/Eko_Satria_Alghi_Alwan_TubesAKA_SE09-01.git
   cd Eko_Satria_Alghi_Alwan_TubesAKA_SE09-01
   ```

2. **Instalasi dependensi**
   ```bash
   npm install
   ```

3. **Dataset asli**
   - File dataset `netflix_titles.csv` sudah tersedia di `public/data/netflix_titles.csv` (8.807 baris).
   - Aplikasi juga mendukung unggah file CSV lain langsung melalui tombol **Upload CSV** pada header.

4. **Jalankan development server**
   ```bash
   npm run dev
   ```
   Buka URL lokal yang tampil di terminal (umumnya `http://localhost:5173/`).

5. **Build produksi (opsional)**
   ```bash
   npm run build
   ```

---

## 4. Fitur & Struktur Proyek

- **Tab 1 — Katalog & Live Sorting:**
  - Pemilihan algoritma (`Insertion Sort` / `Merge Sort`), urutan (`DESC` / `ASC`), skenario data (`Best Case`, `Average Case`, `Worst Case`), dan ukuran sampel `n`.
  - Pengukuran waktu menggunakan `performance.now()` secara ketat hanya pada blok eksekusi algoritma (cloning `data.slice()` dan alokasi `aux` dilakukan sebelum timer dimulai).
  - **Simulasi Visual Side-by-Side (`<canvas>`):** Animasi langkah demi langkah (`20x` default) membandingkan cara kerja Insertion Sort (Iteratif) vs Merge Sort (Rekursif) pada sampel data asli secara terpisah dari pengukuran `performance.now()`.
  - Tabel katalog dengan pencarian, filter (`Movie` / `TV Show`), dan pagination.
- **Tab 2 — Benchmark & Grafik Analisis:**
  - Eksekusi benchmark otomatis di **Web Worker** (`src/workers/benchmark.worker.ts`) agar UI tetap responsif.
  - Preset ukuran data `100, 250, 500, 750, 1000, 2500, 5000, 10000, 25000` serta dukungan ukuran kustom hingga `100.000`.
  - Grafik interaktif *Running Time vs n* dan *Jumlah Perbandingan vs n* dengan fitur **Download Grafik (PNG)** dan **Copy Tabel Markdown**.

```text
.
├── public/data/netflix_titles.csv     # Dataset asli Netflix (8.807 judul)
├── screenshots/                       # Screenshot aplikasi & grafik PNG hasil benchmark
├── src/
│   ├── algorithms/
│   │   ├── SortStrategy.ts            # Interface Strategy Pattern
│   │   ├── InsertionSortStrategy.ts   # Implementasi Insertion Sort (Iteratif)
│   │   ├── MergeSortStrategy.ts       # Implementasi Merge Sort (Rekursif)
│   │   ├── CatalogSorter.ts           # Context class Strategy Pattern
│   │   └── index.ts
│   ├── components/
│   │   ├── Header.tsx
│   │   ├── MetricCard.tsx
│   │   ├── SortingVisualizer.tsx      # Simulasi visual side-by-side (<canvas>)
│   │   ├── CatalogTab.tsx
│   │   ├── BenchmarkChart.tsx
│   │   └── BenchmarkTab.tsx
│   ├── hooks/useTheme.ts
│   ├── types/netflix.ts
│   ├── utils/
│   │   ├── csvParser.ts               # Parser CSV (PapaParse)
│   │   ├── datasetGenerator.ts        # Sampling, bootstrapping, & 3 skenario uji
│   │   └── markdownExport.ts          # Generator tabel Markdown hasil benchmark
│   ├── workers/benchmark.worker.ts    # Web Worker benchmark non-blocking
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── index.html
├── package.json
└── README.md
```

---

## 5. Screenshot Aplikasi Berjalan

### A. Tab Katalog & Simulasi Visual (Iteratif vs Rekursif)
![Tab Katalog & Simulasi Visual](screenshots/catalog-live-sorting.png)
- Menampilkan konfigurasi pengurutan, 4 metrik real-time (waktu eksekusi `ms`, jumlah perbandingan, ukuran data `n`, dan kompleksitas teoritis), simulasi visual side-by-side menggunakan `<canvas>`, serta tabel katalog Netflix yang telah diurutkan.

---

## 6. Grafik & Hasil Benchmark (*Terbaru → Terlama / DESC*)

### A. Grafik Perbandingan Running Time & Jumlah Perbandingan

| Skenario | Grafik Running Time |
| :--- | :--- |
| **Best Case (Sudah Terurut)** | ![Grafik Running Time Best Case](screenshots/running-time-best-case.png) |
| **Average Case (Acak)** | ![Grafik Running Time Average Case](screenshots/running-time-average-case.png) |
| **Worst Case (Terurut Terbalik)** | ![Grafik Running Time Worst Case](screenshots/running-time-worst-case.png) |

**Grafik Jumlah Perbandingan (Average Case):**
![Grafik Jumlah Perbandingan Average Case](screenshots/comparisons-average-case.png)

### B. Tabel Hasil Pengujian Empiris

#### Best Case (Sudah Terurut)

| Ukuran Data (n) | Insertion Sort Time (ms) | Merge Sort Time (ms) | Insertion Comparisons | Merge Comparisons | Rasio Waktu (Ins / Mrg) |
|---:|---:|---:|---:|---:|---:|
| 100 | 0.0000 | 0.0000 | 99 | 356 | - |
| 250 | 0.0000 | 0.1000 | 249 | 1,011 | 0.00x |
| 500 | 0.0000 | 0.1000 | 499 | 2,272 | 0.00x |
| 750 | 0.1000 | 0.0000 | 749 | 3,769 | - |
| 1,000 | 0.0000 | 0.2000 | 999 | 5,044 | 0.00x |
| 2,500 | 0.1000 | 0.2000 | 2,499 | 14,752 | 0.50x |
| 5,000 | 0.0000 | 0.5000 | 4,999 | 32,004 | 0.00x |
| 10,000 | 0.1000 | 1.0000 | 9,999 | 69,008 | 0.10x |
| 25,000 | 0.3000 | 2.3000 | 24,999 | 188,476 | 0.13x |

#### Average Case (Acak)

| Ukuran Data (n) | Insertion Sort Time (ms) | Merge Sort Time (ms) | Insertion Comparisons | Merge Comparisons | Rasio Waktu (Ins / Mrg) |
|---:|---:|---:|---:|---:|---:|
| 100 | 0.1000 | 0.0000 | 2,456 | 541 | - |
| 250 | 0.3000 | 0.0000 | 13,481 | 1,682 | - |
| 500 | 0.2000 | 0.0000 | 57,440 | 3,867 | - |
| 750 | 0.4000 | 0.3000 | 136,249 | 6,229 | 1.33x |
| 1,000 | 1.5000 | 0.4000 | 232,323 | 8,703 | 3.75x |
| 2,500 | 3.4000 | 0.4000 | 1,434,475 | 25,150 | 8.50x |
| 5,000 | 10.1000 | 1.0000 | 5,782,083 | 55,291 | 10.10x |
| 10,000 | 43.1000 | 1.7000 | 22,915,237 | 120,665 | 25.35x |
| 25,000 | 289.8000 | 5.3000 | 143,996,665 | 334,457 | 54.68x |

#### Worst Case (Terurut Terbalik)

| Ukuran Data (n) | Insertion Sort Time (ms) | Merge Sort Time (ms) | Insertion Comparisons | Merge Comparisons | Rasio Waktu (Ins / Mrg) |
|---:|---:|---:|---:|---:|---:|
| 100 | 0.0000 | 0.0000 | 4,644 | 399 | - |
| 250 | 0.0000 | 0.1000 | 28,939 | 1,155 | 0.00x |
| 500 | 0.2000 | 0.1000 | 113,963 | 2,770 | 2.00x |
| 750 | 0.5000 | 0.1000 | 259,064 | 4,403 | 5.00x |
| 1,000 | 1.0000 | 0.1000 | 459,620 | 5,822 | 10.00x |
| 2,500 | 5.4000 | 0.2000 | 2,864,049 | 16,817 | 27.00x |
| 5,000 | 26.2000 | 0.6000 | 11,493,687 | 36,264 | 43.67x |
| 10,000 | 96.6000 | 1.1000 | 45,980,122 | 77,741 | 87.82x |
| 25,000 | 1143.9000 | 4.0000 | 287,309,156 | 210,030 | 285.97x |

---

## 7. Ringkasan Kelas Kompleksitas Teoritis

| Algoritma | Paradigma | Best Case | Average Case | Worst Case | Space Complexity |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **Insertion Sort** | Iteratif | $\Theta(n)$ | $\Theta(n^2)$ | $\Theta(n^2)$ | $O(1)$ |
| **Merge Sort** | Rekursif | $\Theta(n \log n)$ | $\Theta(n \log n)$ | $\Theta(n \log n)$ | $O(n)$ |

**Dasar Matematis Singkat:**
- **Insertion Sort:** Pada *Best Case*, inner `while` loop berhenti pada perbandingan pertama di setiap iterasi luar sehingga jumlah perbandingan adalah $\sum_{i=1}^{n-1} 1 = n - 1 \in \Theta(n)$. Pada *Worst Case*, setiap elemen dibandingkan hingga indeks `0` sehingga total perbandingan mendekati $\sum_{i=1}^{n-1} i = \frac{n(n-1)}{2} \in \Theta(n^2)$.
- **Merge Sort:** Memenuhi relasi rekurensi $T(n) = 2T\left(\frac{n}{2}\right) + cn$ dengan $T(1) = 0$, yang menghasilkan kompleksitas ketat $\Theta(n \log n)$ pada seluruh skenario input.

---

## 8. Analisis Perbandingan Algoritma

Berdasarkan data empiris di atas, hasil pengujian sangat selaras dengan analisis kompleksitas waktu asimtotik secara teoritis:

1. **Best Case (Sudah Terurut) — Keunggulan Insertion Sort ($\Theta(n)$ vs $\Theta(n \log n)$):**
   - Jumlah perbandingan Insertion Sort tercatat tepat sebesar $n - 1$ (`99` pada `n = 100` hingga `24,999` pada `n = 25,000`).
   - Pada `n = 25,000`, Insertion Sort hanya membutuhkan **`0.3000 ms`**, sedangkan Merge Sort membutuhkan **`2.3000 ms`** (`188,476` perbandingan) karena Merge Sort tetap harus melakukan pembagian rekursif dan penggabungan array secara penuh. Insertion Sort unggul sekitar **7,7× lebih cepat** pada skenario ini.

2. **Average Case (Acak) — Dominasi Pertumbuhan Log-Linear Merge Sort:**
   - Pada `n` sangat kecil (`100`–`500`), selisih waktu kedua algoritma belum signifikan (berada di rentang `0.0–0.3 ms`, dipengaruhi juga oleh resolusi timer browser `performance.now()`).
   - Mulai `n ≥ 1,000`, pertumbuhan kuadratik Insertion Sort mulai terlihat jelas (`1.5000 ms` vs `0.4000 ms`). Pada `n = 25,000`, Insertion Sort melakukan **`143,996,665`** perbandingan dalam **`289.8000 ms`**, sedangkan Merge Sort hanya melakukan **`334,457`** perbandingan dalam **`5.3000 ms`** — **Merge Sort 54,68× lebih cepat**.

3. **Worst Case (Terurut Terbalik) — Kesenjangan Ekstrem $\Theta(n^2)$ vs $\Theta(n \log n)$:**
   - Pada `n = 25,000`, Insertion Sort membutuhkan **`1143.9000 ms`** (`287,309,156` perbandingan), sedangkan Merge Sort tetap stabil di **`4.0000 ms`** (`210,030` perbandingan) — **Merge Sort 285,97× lebih cepat**.
   - Catatan menarik dari dataset asli: jumlah perbandingan Insertion Sort pada Worst Case `n = 25,000` (`287,309,156`) sedikit lebih kecil dari batas maksimum teoritis $\frac{25000 \times 24999}{2} = 312,487,500$ karena dataset Netflix memiliki banyak film dengan `release_year` bernilai sama (duplikat), sehingga elemen yang tahun rilisnya sama tidak memicu pergeseran (*shift*).

4. **Kesimpulan Pemilihan Algoritma:**
   - **Merge Sort (Rekursif)** jauh lebih layak digunakan untuk pengurutan katalog Netflix berskala besar karena kompleksitas $\Theta(n \log n)$ menjamin performa tetap di bawah ~5 ms bahkan pada `n = 25,000`, meskipun memerlukan memori tambahan $O(n)$.
   - **Insertion Sort (Iteratif)** hanya efektif bila ukuran data sangat kecil atau data sudah dalam keadaan hampir/sudah terurut.

---

## 9. Referensi

1. Cormen, T. H., Leiserson, C. E., Rivest, R. L., & Stein, C. (2022). *Introduction to Algorithms* (4th ed.). MIT Press.
2. Levitin, A. (2012). *Introduction to the Design and Analysis of Algorithms* (3rd ed.). Pearson.
3. Bansal, S. — *Netflix Movies and TV Shows Dataset*. Kaggle: https://www.kaggle.com/datasets/shivamb/netflix-shows
4. MDN Web Docs — `Performance.now()` High Resolution Time API: https://developer.mozilla.org/en-US/docs/Web/API/Performance/now
5. MDN Web Docs — Web Workers API: https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API
