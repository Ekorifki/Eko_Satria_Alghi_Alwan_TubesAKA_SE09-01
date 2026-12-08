import Papa from 'papaparse';
import type { DatasetLoadResult, NetflixShow } from '../types/netflix';

interface RawNetflixRow {
  show_id?: string;
  title?: string;
  release_year?: string | number;
  type?: string;
  listed_in?: string;
  rating?: string;
  duration?: string;
}

const DEFAULT_CSV_PATH = '/data/netflix_titles.csv';

function sanitizeText(value: unknown, fallback = '-'): string {
  if (typeof value !== 'string') {
    return fallback;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : fallback;
}

function parseReleaseYear(value: unknown): number | null {
  if (typeof value === 'number') {
    if (Number.isInteger(value) && value >= 1900 && value <= 2100) {
      return value;
    }
    return null;
  }

  if (typeof value !== 'string') {
    return null;
  }

  const trimmed = value.trim();
  if (!/^\d{4}$/.test(trimmed)) {
    return null;
  }

  const parsed = Number.parseInt(trimmed, 10);
  if (Number.isNaN(parsed) || parsed < 1900 || parsed > 2100) {
    return null;
  }

  return parsed;
}

function normalizeRows(
  rows: RawNetflixRow[],
  sourceLabel: string
): DatasetLoadResult {
  const data: NetflixShow[] = [];
  let skippedRows = 0;

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const title = typeof row.title === 'string' ? row.title.trim() : '';
    const releaseYear = parseReleaseYear(row.release_year);

    if (!title || releaseYear === null) {
      skippedRows++;
      continue;
    }

    data.push({
      id: sanitizeText(row.show_id, `row-${i + 1}`),
      title,
      release_year: releaseYear,
      type: sanitizeText(row.type, 'Movie'),
      listed_in: sanitizeText(row.listed_in, 'Uncategorized'),
      rating: sanitizeText(row.rating, 'NR'),
      duration: sanitizeText(row.duration, '-'),
    });
  }

  return {
    data,
    totalRowsRead: rows.length,
    skippedRows,
    sourceLabel,
  };
}

export function parseNetflixCsvText(
  csvText: string,
  sourceLabel: string
): DatasetLoadResult {
  const parsed = Papa.parse<RawNetflixRow>(csvText, {
    header: true,
    skipEmptyLines: 'greedy',
    transformHeader: (header) => header.trim().toLowerCase(),
  });

  return normalizeRows(parsed.data, sourceLabel);
}

export async function loadDefaultDataset(): Promise<DatasetLoadResult> {
  const response = await fetch(DEFAULT_CSV_PATH, { cache: 'no-store' });

  if (!response.ok) {
    throw new Error(
      `File ${DEFAULT_CSV_PATH} tidak ditemukan (HTTP ${response.status}).`
    );
  }

  const contentType = response.headers.get('content-type') ?? '';
  const text = await response.text();

  // Vite SPA fallback mengembalikan index.html jika file static tidak ada
  if (
    contentType.includes('text/html') ||
    text.trimStart().startsWith('<!doctype html') ||
    text.trimStart().startsWith('<html')
  ) {
    throw new Error(
      `File ${DEFAULT_CSV_PATH} belum tersedia di folder public/data/.`
    );
  }

  const result = parseNetflixCsvText(text, 'public/data/netflix_titles.csv');
  if (result.data.length === 0) {
    throw new Error(
      'CSV berhasil dibaca, tetapi tidak ditemukan baris valid dengan kolom title dan release_year.'
    );
  }

  return result;
}

export function parseUploadedCsvFile(file: File): Promise<DatasetLoadResult> {
  return new Promise((resolve, reject) => {
    Papa.parse<RawNetflixRow>(file, {
      header: true,
      skipEmptyLines: 'greedy',
      transformHeader: (header) => header.trim().toLowerCase(),
      complete: (results) => {
        const normalized = normalizeRows(results.data, file.name);
        if (normalized.data.length === 0) {
          reject(
            new Error(
              'File CSV tidak memiliki baris valid dengan kolom title dan release_year.'
            )
          );
          return;
        }
        resolve(normalized);
      },
      error: (err) => {
        reject(new Error(`Gagal membaca CSV: ${err.message}`));
      },
    });
  });
}

const SAMPLE_PREFIXES = [
  'The',
  'Dark',
  'Silent',
  'Last',
  'Midnight',
  'Crimson',
  'Lost',
  'Hidden',
  'Broken',
  'Shadow',
  'Neon',
  'Golden',
  'Glass',
  'Velvet',
  'Winter',
  'Pacific',
];

const SAMPLE_NOUNS = [
  'Horizon',
  'Chronicle',
  'Signal',
  'Archive',
  'Empire',
  'Labyrinth',
  'Protocol',
  'Voyage',
  'Echoes',
  'Paradox',
  'Syndicate',
  'Meridian',
  'Legacy',
  'Requiem',
  'Frontier',
  'Odyssey',
];

const SAMPLE_GENRES = [
  'Dramas, International Movies',
  'Crime TV Shows, TV Dramas',
  'Documentaries',
  'Action & Adventure, Sci-Fi & Fantasy',
  'Comedies, Independent Movies',
  'Thrillers, International Movies',
  'Docuseries, Science & Nature TV',
  'Anime Series, International TV Shows',
  'Classic Movies, Dramas',
  'Stand-Up Comedy',
];

const SAMPLE_RATINGS = ['TV-MA', 'TV-14', 'R', 'PG-13', 'TV-PG', 'PG', 'TV-Y7'];

/**
 * Generator dataset simulasi ringan untuk pengujian cepat ketika netflix_titles.csv
 * belum diletakkan di public/data/.
 */
export function generateFallbackSampleDataset(count = 2000): DatasetLoadResult {
  const data: NetflixShow[] = [];
  // Deterministic PRNG (Mulberry32) agar hasil simulasi konsisten
  let seed = 42026;
  const nextRand = () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  for (let i = 0; i < count; i++) {
    const isMovie = nextRand() < 0.69;
    const prefix = SAMPLE_PREFIXES[Math.floor(nextRand() * SAMPLE_PREFIXES.length)];
    const noun = SAMPLE_NOUNS[Math.floor(nextRand() * SAMPLE_NOUNS.length)];
    const suffix = Math.floor(nextRand() * 900) + 100;

    // Distribusi tahun rilis mirip katalog Netflix (mayoritas 2010-2021, sebagian klasik 1955-2009)
    const releaseYear =
      nextRand() < 0.82
        ? 2010 + Math.floor(nextRand() * 12)
        : 1955 + Math.floor(nextRand() * 55);

    const duration = isMovie
      ? `${78 + Math.floor(nextRand() * 75)} min`
      : `${1 + Math.floor(nextRand() * 6)} Seasons`;

    data.push({
      id: `sim-${i + 1}`,
      title: `${prefix} ${noun} #${suffix}`,
      release_year: releaseYear,
      type: isMovie ? 'Movie' : 'TV Show',
      listed_in: SAMPLE_GENRES[Math.floor(nextRand() * SAMPLE_GENRES.length)],
      rating: SAMPLE_RATINGS[Math.floor(nextRand() * SAMPLE_RATINGS.length)],
      duration,
    });
  }

  return {
    data,
    totalRowsRead: count,
    skippedRows: 0,
    sourceLabel: `Dataset Simulasi (${count.toLocaleString('id-ID')} entri)`,
  };
}
