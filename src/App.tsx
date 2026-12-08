import { useEffect, useState } from 'react';
import { AlertCircle, Sparkles } from 'lucide-react';
import { Header, type ActiveTab } from './components/Header';
import { CatalogTab } from './components/CatalogTab';
import { BenchmarkTab } from './components/BenchmarkTab';
import type { NetflixShow } from './types/netflix';
import {
  generateFallbackSampleDataset,
  loadDefaultDataset,
  parseUploadedCsvFile,
} from './utils/csvParser';

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('catalog');
  const [dataset, setDataset] = useState<NetflixShow[]>([]);
  const [datasetSource, setDatasetSource] = useState<string | null>(null);
  const [skippedRows, setSkippedRows] = useState(0);
  const [isLoadingDataset, setIsLoadingDataset] = useState(true);
  const [loadNotice, setLoadNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function initDataset() {
      setIsLoadingDataset(true);
      try {
        const result = await loadDefaultDataset();
        if (!active) return;
        setDataset(result.data);
        setDatasetSource(result.sourceLabel);
        setSkippedRows(result.skippedRows);
        setLoadNotice(null);
      } catch (err) {
        if (!active) return;
        setLoadNotice(
          err instanceof Error
            ? err.message
            : 'Dataset default /data/netflix_titles.csv tidak ditemukan.'
        );
      } finally {
        if (active) {
          setIsLoadingDataset(false);
        }
      }
    }

    initDataset();
    return () => {
      active = false;
    };
  }, []);

  const handleUploadCsv = async (file: File) => {
    setIsLoadingDataset(true);
    setLoadNotice(null);
    try {
      const result = await parseUploadedCsvFile(file);
      setDataset(result.data);
      setDatasetSource(result.sourceLabel);
      setSkippedRows(result.skippedRows);
    } catch (err) {
      setLoadNotice(
        err instanceof Error ? err.message : 'Gagal memproses file CSV.'
      );
    } finally {
      setIsLoadingDataset(false);
    }
  };

  const handleUseSimulatedDataset = () => {
    const sim = generateFallbackSampleDataset(2000);
    setDataset(sim.data);
    setDatasetSource(sim.sourceLabel);
    setSkippedRows(0);
    setLoadNotice(null);
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#F5F5F5] flex flex-col">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        datasetCount={dataset.length}
        datasetSource={datasetSource}
        skippedRows={skippedRows}
        isLoadingDataset={isLoadingDataset}
        onUploadCsv={handleUploadCsv}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {loadNotice && (
          <div className="rounded-lg border border-[#262626] bg-[#141414] p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-4 h-4 text-[#E50914] mt-0.5 shrink-0" />
              <div className="space-y-0.5 text-xs">
                <p className="font-medium text-[#F5F5F5]">{loadNotice}</p>
                <p className="text-[#A3A3A3]">
                  Letakkan file{' '}
                  <code className="font-mono text-[#D4D4D4]">
                    netflix_titles.csv
                  </code>{' '}
                  di folder{' '}
                  <code className="font-mono text-[#D4D4D4]">public/data/</code>
                  , gunakan tombol <strong className="text-[#E5E5E5]">Upload CSV</strong> di kanan atas, atau coba dengan dataset simulasi.
                </p>
              </div>
            </div>

            {dataset.length === 0 && (
              <button
                type="button"
                onClick={handleUseSimulatedDataset}
                className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[#262626] bg-[#0A0A0A] hover:bg-[#1E1E1E] px-3.5 py-2 text-xs font-medium text-[#F5F5F5] transition-colors cursor-pointer shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#E50914]" />
                Gunakan Dataset Simulasi
              </button>
            )}
          </div>
        )}

        <div className={activeTab === 'catalog' ? 'block' : 'hidden'}>
          <CatalogTab dataset={dataset} />
        </div>

        <div className={activeTab === 'benchmark' ? 'block' : 'hidden'}>
          <BenchmarkTab dataset={dataset} />
        </div>
      </main>

      <footer className="border-t border-[#262626] bg-[#0A0A0A] py-4 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-[11px] text-[#737373]">
          <span>
            Tugas Besar Analisis Kompleksitas Algoritma (AKA) — Strategy Pattern
            (Insertion Sort vs Merge Sort)
          </span>
          <span className="font-mono">
            Timer: performance.now() · Zero Array.prototype.sort()
          </span>
        </div>
      </footer>
    </div>
  );
}

export default App;
