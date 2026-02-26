import React, { useState, useEffect } from 'react';
import { fetchFromAPIWithAuth } from '@/lib/api';
import { formatDateDDMMYYYY, formatDateDDMMMYYYY, cleanupOldDrafts } from '@/lib/utils-simple';
import { useToast } from '@/components/ui/SimpleToast';
import { MasterData } from '@/hooks/useMasterData';

interface Batch {
  id: number;
  batch_number: string;
  flavour: number;
  start_datetime: string;
  stop_datetime?: string;
  control_ta?: number;
  control_brix?: number;
  control_co2?: number;
  hourly_analysis: any[];
}

interface LocalBatch {
  id: string;
  batch_number: string;
  flavour: number;
  start_datetime: string;
  stop_datetime?: string;
  control_ta?: number;
  control_brix?: number;
  control_co2?: number;
  hourly_analysis: any[];
  lastModified: string;
  status: string;
}

interface BatchListProps {
  onViewBatch: (id: string | number) => void;
  onEditBatch: (id: string | number) => void;
  onNewBatch: () => void;
  masterData: MasterData;
}

export function BatchList({ onViewBatch, onEditBatch, onNewBatch, masterData }: BatchListProps) {
  const { showToast } = useToast();
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  useEffect(() => {
    loadBatches();
    cleanupOldDrafts('batchDrafts');
  }, []);

  const loadBatches = async (pageNum = 1) => {
    setLoading(true);
    try {
      const response = await fetchFromAPIWithAuth(`/api/lab/batches/?page=${pageNum}`);

      if (pageNum === 1) {
        setBatches(response.results || []);
      } else {
        setBatches(prev => [...prev, ...(response.results || [])]);
      }

      setHasMore(!!response.next);
      setPage(pageNum);
    } catch (error) {
      console.error('Failed to load batches:', error);
      showToast('Failed to load batches', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleLoadMore = () => {
    if (!loading && hasMore) {
      loadBatches(page + 1);
    }
  };

  const handleDelete = async (batch: Batch) => {
    if (!window.confirm(`Are you sure you want to delete batch ${batch.batch_number}?`)) return;

    try {
      await fetchFromAPIWithAuth(`/api/lab/batches/${batch.id}/`, { method: 'DELETE' });
      setBatches(prev => prev.filter(b => b.id !== batch.id));
      showToast('Batch deleted successfully', 'success');
    } catch (error) {
      showToast('Failed to delete batch', 'error');
    }
  };

  const drafts: LocalBatch[] = JSON.parse(localStorage.getItem('batchDrafts') || '[]');

  const BatchItem = ({ batch, type }: { batch: Batch | LocalBatch; type: 'draft' | 'submitted' }) => {
    const analysisCount = batch.hourly_analysis?.length || 0;

    const flavourDisplay = masterData.flavoursById?.[batch.flavour]?.display_name || '-';

    const getTitle = () => {
      const batchNumber = batch.batch_number || 'No Batch Number';
      const flavour = flavourDisplay;

      if (type === 'draft') {
        const startTime = batch.start_datetime
          ? formatDateDDMMYYYY(batch.start_datetime.split('T')[0])
          : 'No Date';
        return `${flavour} - ${batchNumber} (${startTime})`;
      } else {
        const startTime = batch.start_datetime
          ? formatDateDDMMYYYY(batch.start_datetime.split('T')[0])
          : 'No Date';
        return `${flavour} - ${batchNumber} (${startTime})`;
      }
    };

    return (
      <div
        className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 shadow-sm hover:shadow-md dark:shadow-none dark:hover:shadow-none transition-all duration-200 cursor-pointer"
        onClick={() => onViewBatch(batch.id)}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex-1">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-2">
              {getTitle()}
            </h3>
            <div className="flex flex-wrap gap-2 sm:gap-4 text-sm text-gray-600 dark:text-gray-300">
              <span>Lab Logs: {analysisCount}</span>
              <span>Control TA: {batch.control_ta || '-'}</span>
              <span>Control CO₂: {batch.control_co2 || '-'}</span>
              {batch.control_brix && <span className="hidden md:inline">Control Brix: {batch.control_brix}</span>}
            </div>
          </div>
          <div className="flex flex-row gap-2 sm:ml-4">
            <button
              onClick={(e) => {
                e.stopPropagation();
                const itemName = type === 'draft' ? 'draft' : 'batch';
                const identifier = batch.batch_number || 'this item';
                if (!window.confirm(`Are you sure you want to delete this ${itemName} (${identifier})?`)) return;

                if (type === 'draft') {
                  const filtered = drafts.filter(b => b.id !== batch.id);
                  localStorage.setItem('batchDrafts', JSON.stringify(filtered));
                  window.location.reload();
                } else {
                  handleDelete(batch as Batch);
                }
              }}
              className="px-3 py-1.5 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-800/30 text-red-700 dark:text-red-300 rounded-md transition-colors text-xs font-medium border border-red-200 dark:border-red-700"
            >
              Delete
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEditBatch(batch.id);
              }}
              className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/20 dark:hover:bg-blue-800/30 text-blue-700 dark:text-blue-300 rounded-md transition-colors text-xs font-medium border border-blue-200 dark:border-blue-700"
            >
              Edit
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-full">
      <div className="sticky top-0 bg-white/95 dark:bg-gray-900/95 backdrop-blur-lg border-b border-gray-200 dark:border-gray-700 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-bold text-gray-900 dark:text-gray-100">Laboratory Batches</h1>
            <button
              onClick={onNewBatch}
              className="bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-600 text-white px-3 py-2 rounded-md text-sm font-medium transition-colors border border-green-600 dark:border-green-700"
            >
              + New Batch
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {drafts.length > 0 && (
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Drafts ({drafts.length})</h2>
            <div className="space-y-3">
              {drafts.map(d => <BatchItem key={d.id} batch={d} type="draft" />)}
            </div>
          </div>
        )}

        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Submitted Batches</h2>
          {batches.length > 0 ? (
            <div>
              {(() => {
                const groupedByDate: Record<string, Batch[]> = {};
                batches.forEach(batch => {
                  const date = batch.start_datetime ? batch.start_datetime.split('T')[0] : 'No Date';
                  if (!groupedByDate[date]) {
                    groupedByDate[date] = [];
                  }
                  groupedByDate[date].push(batch);
                });

                const sortedDates = Object.keys(groupedByDate).sort((a, b) => {
                  if (a === 'No Date') return 1;
                  if (b === 'No Date') return -1;
                  return new Date(b).getTime() - new Date(a).getTime();
                });

                return sortedDates.map(date => (
                  <div key={date} className="mb-6">
                    <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3 pb-2 border-b border-gray-200 dark:border-gray-600">
                      {date === 'No Date' ? 'No Start Date' : formatDateDDMMMYYYY(date)}
                    </h3>
                    <div className="space-y-3">
                      {groupedByDate[date].map(b => (
                        <BatchItem key={b.id} batch={b} type="submitted" />
                      ))}
                    </div>
                  </div>
                ));
              })()}
              {hasMore && (
                <div className="text-center mt-6">
                  <button
                    onClick={handleLoadMore}
                    disabled={loading}
                    className="px-4 py-2 bg-gray-50 hover:bg-gray-100 dark:bg-gray-800/50 dark:hover:bg-gray-700/50 text-gray-700 dark:text-gray-300 rounded-md transition-colors font-medium border border-gray-200 dark:border-gray-600 disabled:opacity-50"
                  >
                    {loading ? 'Loading...' : 'Load More'}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-12 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg">
              <span className="text-6xl mb-3 block">🧪</span>
              <p className="text-gray-500 dark:text-gray-400">No submitted batches yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}