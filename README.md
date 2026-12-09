# Aplikasi Katalog Tontonan Netflix — Analisis Kompleksitas Algoritma (AKA)

**Perbandingan Insertion Sort (Iteratif) vs Merge Sort (Rekursif) berdasarkan Tahun Rilis (`release_year`)**

Aplikasi web interaktif berbasis **React + Vite + TypeScript + Tailwind CSS** untuk membandingkan performa empiris dan teoritis antara **Insertion Sort (Iteratif)** dan **Merge Sort (Rekursif)** pada dataset katalog Netflix menggunakan **Strategy Pattern** dan **Web Worker**.

---

## Fitur Utama

1. **Arsitektur Strategy Pattern (Implementasi Manual)**
   - Interface `SortStrategy` dengan kontrak seragam `sort(data, order): SortResult`.
   - `InsertionSortStrategy` (murni iteratif) dan `MergeSortStrategy` (murni rekursif).
   - `CatalogSorter` sebagai context class yang mendukung pergantian strategi di runtime.
   - Bebas `Array.prototype.sort()` dan library sorting pihak ketiga.
   - Pengukuran waktu menggunakan `performance.now()` secara ketat hanya pada blok eksekusi algoritma pengurutan.

2. **Tab 1 — Katalog & Live Sorting**
   - Pemilihan algoritma, arah urutan (`Terbaru → Terlama` / `Terlama → Terbaru`), ukuran sampel `n` (sampling atau bootstrap), serta skenario data (`Best Case`, `Average Case`, `Worst Case`).
   - Metrik real-time: Waktu Eksekusi (ms, 4 desimal), Jumlah Perbandingan, Ukuran Data (`n`), dan Kompleksitas Teoritis.
   - Tabel katalog dengan pagination (20 item/halaman) serta fitur pencarian dan filter tipe (`Movie` / `TV Show`).

3. **Tab 2 — Benchmark & Grafik Analisis**
   - Eksekusi benchmark otomatis di **Web Worker** (UI tetap responsif dengan progress bar).
   - Preset ukuran data `100, 250, 500, 750, 1000, 2500, 5000, 10000, 25000` serta dukungan ukuran kustom.
   - Pengujian serentak untuk 3 skenario: **Best Case (Sudah Terurut)**, **Average Case (Acak)**, dan **Worst Case (Terurut Terbalik)**.
   - Grafik interaktif **Running Time vs n** dan **Jumlah Perbandingan vs n** dengan fitur **Download Grafik (PNG)** dan **Copy Tabel Markdown**.

---

## Struktur Proyek

```text
.
├── public/
│   └── data/
│       └── netflix_titles.csv      # Letakkan dataset Kaggle Netflix di sini
├── screenshots/                    # Simpan screenshot UI & grafik PNG hasil export
├── src/
│   ├── algorithms/
│   │   ├── SortStrategy.ts         # Interface Strategy Pattern
│   │   ├── InsertionSortStrategy.ts# Implementasi Insertion Sort (Iteratif)
│   │   ├── MergeSortStrategy.ts    # Implementasi Merge Sort (Rekursif)
│   │   ├── CatalogSorter.ts        # Context class Strategy Pattern
│   │   └── index.ts
│   ├── components/
│   │   ├── Header.tsx
│   │   ├── MetricCard.tsx
│   │   ├── CatalogTab.tsx
│   │   ├── BenchmarkChart.tsx
│   │   └── BenchmarkTab.tsx
│   ├── types/
│   │   └── netflix.ts              # Interface data Netflix & benchmark
│   ├── utils/
│   │   ├── csvParser.ts            # PapaParse loader & validator
│   │   ├── datasetGenerator.ts     # Sampling, bootstrapping, & 3 skenario uji
│   │   └── markdownExport.ts       # Generator tabel Markdown hasil benchmark
│   ├── workers/
│   │   └── benchmark.worker.ts     # Web Worker untuk benchmark non-blocking
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Cara Menjalankan Proyek

1. **Instalasi dependensi**
   ```bash
   npm install
   ```

2. **Menyiapkan Dataset Asli**
   - Unduh dataset `netflix_titles.csv` (misalnya dari Kaggle *Netflix Movies and TV Shows*).
   - Letakkan file tersebut di `public/data/netflix_titles.csv`.
   - Alternatif: unggah file CSV langsung melalui tombol **Upload CSV** di antarmuka aplikasi.

3. **Menjalankan Development Server**
   ```bash
   npm run dev
   ```

4. **Build Production**
   ```bash
   npm run build
   ```

---

## Ringkasan Kompleksitas Teoritis

| Algoritma | Paradigma | Best Case | Average Case | Worst Case | Space Complexity |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **Insertion Sort** | Iteratif | $O(n)$ | $O(n^2)$ | $O(n^2)$ | $O(1)$ |
| **Merge Sort** | Rekursif | $O(n \log n)$ | $O(n \log n)$ | $O(n \log n)$ | $O(n)$ |

---

## Hasil Benchmark

> Tempelkan hasil dari tombol **Copy Tabel Markdown** pada Tab Benchmark di bawah ini.

### Best Case (Sudah Terurut)
*(Belum diisi)*

### Average Case (Acak)
*(Belum diisi)*

### Worst Case (Terurut Terbalik)
*(Belum diisi)*

---

## Dokumentasi & Grafik

> Simpan gambar hasil export (**Download Grafik (PNG)**) dan screenshot aplikasi ke folder `screenshots/`, lalu tautkan di bawah ini.

- `screenshots/catalog-live-sorting.png`
- `screenshots/running-time-best-case.png`
- `screenshots/running-time-average-case.png`
- `screenshots/running-time-worst-case.png`
- `screenshots/comparisons-average-case.png`
