import React, { useState, useEffect } from 'react';
import { fetchFromAPIWithAuth } from '@/lib/api';
import { formatDateDDMMYYYY, formatDateDDMMMYYYY } from '@/lib/utils-simple';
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

interface BatchViewerProps {
  batchId: string | number;
  onBack: () => void;
  masterData: MasterData;
}

export function BatchViewer({ batchId, onBack, masterData }: BatchViewerProps) {
  const [batch, setBatch] = useState<Batch | LocalBatch | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadBatch = async () => {
      try {
        // Try local storage first
        const drafts: LocalBatch[] = JSON.parse(localStorage.getItem('batchDrafts') || '[]');
        const localBatch = drafts.find(b => b.id === batchId);

        if (localBatch) {
          setBatch(localBatch);
          setLoading(false);
          return;
        }

        // Try API
        const res: Batch = await fetchFromAPIWithAuth(`/api/lab/batches/${batchId}/`);
        setBatch(res);
        setLoading(false);
        return;
      } catch (e) {
        // Not found
      }

      setBatch(null);
      setLoading(false);
    };

    loadBatch();
  }, [batchId]);

  const handleDelete = async () => {
    if (!window.confirm('Delete this batch?')) return;

    if (typeof batchId === 'number') {
      try {
        await fetchFromAPIWithAuth(`/api/lab/batches/${batchId}/`, { method: 'DELETE' });
        onBack();
      }
      catch(e) {}
    } else {
      const drafts: LocalBatch[] = JSON.parse(localStorage.getItem('batchDrafts') || '[]');
      const filtered = drafts.filter(d => d.id !== batchId);
      localStorage.setItem('batchDrafts', JSON.stringify(filtered));
      onBack();
    }
  };

  const handleEdit = () => {
    // Use the same navigation pattern as the original
    window.location.hash = `edit/${batch?.id || batchId}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading batch...</p>
        </div>
      </div>
    );
  }

  if (!batch) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-600">Batch not found</p>
      </div>
    );
  }

  const hourlyAnalysis = batch.hourly_analysis || [];

  // Format datecode exactly like editor card
  const formatDateDDMMYY = (dateStr: string) => {
    if (!dateStr) return "";
    const [year, month, day] = dateStr.split("-");
    return `${day}${month}${year.slice(-2)}`;
  };

  return (
    <div className="min-h-full">
      {/* Header */}
      <div className="sticky top-0 bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm border-b border-gray-200/50 dark:border-gray-700/50 z-10">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 rounded-lg transition-colors"
            >
              ← Back
            </button>
            <div>
              <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                {`${masterData.flavoursById?.[batch.flavour]?.display_name || 'Unknown'} - ${batch.batch_number || 'No Batch Number'}`}
              </h1>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Batch Information */}
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 shadow-sm dark:shadow-none mb-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Batch Information</h2>

          {/* Batch details with consistent row layout */}
          <div className="space-y-4">
            {/* Flavour and Batch Number on same line */}
            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Flavour</p>
                <p className="text-sm font-semibold">
                  {masterData.flavoursById?.[batch.flavour]?.display_name || batch.flavour || '-'}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Batch Number</p>
                <p className="text-sm font-semibold">{batch.batch_number || '-'}</p>
              </div>
            </div>
            {/* Start and Stop Time on same line */}
            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Start Time</p>
                <p className="text-sm font-semibold">
                  {batch.start_datetime ? new Date(batch.start_datetime).toLocaleString('en-GB', {
                    day: '2-digit', month: 'short', year: 'numeric',
                    hour: '2-digit', minute: '2-digit', hour12: false
                  }) : '-'}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Stop Time</p>
                <p className="text-sm font-semibold">
                  {batch.stop_datetime ? new Date(batch.stop_datetime).toLocaleString('en-GB', {
                    day: '2-digit', month: 'short', year: 'numeric',
                    hour: '2-digit', minute: '2-digit', hour12: false
                  }) : '-'}
                </p>
              </div>
            </div>
            {/* All target/control values on same line */}
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Target Control Values</p>
              <div className="flex flex-wrap gap-6 text-sm font-semibold text-gray-900 dark:text-gray-100">
                <span>TA: {batch.control_ta || '-'}</span>
                <span>CO₂: {batch.control_co2 || '-'}</span>
                {batch.control_brix && <span>Brix: {batch.control_brix}</span>}
              </div>
            </div>
          </div>
        </div>

        {/* Hourly Analysis */}
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 shadow-sm dark:shadow-none">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
            Hourly Analysis ({hourlyAnalysis.length})
          </h2>
          {hourlyAnalysis.length > 0 ? (
            <div className="grid gap-4 grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
              {hourlyAnalysis.map((analysis: any, idx: number) => {
                const bbFormatted = formatDateDDMMYY(analysis.bb_date);
                const prodFormatted = formatDateDDMMYY(analysis.prod_date);
                const lineCode = masterData.linesById?.[analysis.line]?.line || '?';
                const dateCode = `BB${bbFormatted || "??"}${batch.batch_number || "??"}\n${prodFormatted || "??"}${lineCode}${analysis.prod_time ? analysis.prod_time.slice(0, 5) : "??"}`;

                const selectedGrade = masterData.gradesById?.[analysis.grade];
                const isComplete = analysis.prod_date && analysis.prod_time && analysis.co2 && analysis.t_acid && analysis.line && analysis.grade;

                return (
                  <div
                    key={analysis.id || idx}
                    className={`rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-4 shadow-sm hover:shadow-md dark:shadow-none dark:hover:shadow-none transition-all duration-300 border-l-4 ${isComplete ? 'border-l-green-500 dark:border-l-green-400' : 'border-l-amber-400 dark:border-l-amber-300'
                      }`}
                  >
                    {/* Title: time & date (exactly like editor card) */}
                    <div className="flex items-center justify-between mb-4">
                      <h1 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                        {(analysis.prod_time && analysis.prod_date) ?
                          `${analysis.prod_time.slice(0, 5)} ${formatDateDDMMMYYYY(analysis.prod_date)}` :
                          analysis.prod_date ? formatDateDDMMMYYYY(analysis.prod_date) : 'No Date'
                        }
                      </h1>
                      {/* Grade display (like editor but read-only) */}
                      {selectedGrade && (
                        <div className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-lg">
                          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                            {`${selectedGrade.grade} - ${selectedGrade.name}`}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Spec values row (simple minimal text) */}
                    <div className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                      <div className="flex flex-wrap gap-4">
                        <span>CO₂: {analysis.co2 || '-'}</span>
                        <span>TA: {analysis.t_acid || '-'}</span>
                        {analysis.brix && <span>Brix: {analysis.brix}</span>}
                        <span>Line: {masterData.linesById?.[analysis.line]?.line || analysis.line || '-'}</span>
                      </div>
                    </div>

                    {/* Date Code Information (exactly like editor card) */}
                    <div className="mt-4 p-3 rounded-xl bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-600 border border-gray-200 dark:border-gray-600">
                      <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide mb-2 text-center">Date Code Information</h3>
                      <p className="text-sm font-mono whitespace-pre-line text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-800 p-2 rounded-lg border text-center">
                        {dateCode}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-gray-500 dark:text-gray-400 text-center py-8">No hourly analysis data in this batch</p>
          )}
        </div>

        {/* Action Buttons */}
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 shadow-sm dark:shadow-none mt-6">
          <div className="flex flex-col sm:flex-row gap-3 sm:justify-end">
            <button
              onClick={handleDelete}
              className="px-4 py-2.5 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-800/30 text-red-700 dark:text-red-300 rounded-lg transition-colors text-sm font-medium border border-red-200 dark:border-red-700 order-1"
            >
              Delete
            </button>
            <button
              onClick={handleEdit}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 text-white rounded-lg transition-colors text-sm font-medium border border-blue-600 dark:border-blue-700 order-2"
            >
              Edit
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}