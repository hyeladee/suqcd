'use client';

import { useState, useEffect } from 'react';
import { fetchFromAPIWithAuth } from '../../lib/api';
import { formatDateTime } from '../../lib/utils';

const API_ENDPOINTS = {
  batches: '/api/lab/batches/',
};

export default function BatchList({ onEditBatch, onNewBatch, masterData }) {
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  useEffect(() => {
    loadBatches();
  }, []);

  const loadBatches = async (pageNum = 1) => {
    try {
      setLoading(true);
      const response = await fetchFromAPIWithAuth(`${API_ENDPOINTS.batches}?page=${pageNum}`);
      
      if (pageNum === 1) {
        setBatches(response.results || []);
      } else {
        setBatches(prev => [...prev, ...(response.results || [])]);
      }
      
      setHasMore(!!response.next);
      setPage(pageNum);
    } catch (error) {
      console.error('Failed to load batches:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLoadMore = () => {
    loadBatches(page + 1);
  };

  const handleDelete = async (batchId) => {
    if (window.confirm("Are you sure you want to delete this batch?")) {
      try {
        await fetchFromAPIWithAuth(`${API_ENDPOINTS.batches}${batchId}/`, { method: 'DELETE' });
        setBatches(prev => prev.filter(b => b.id !== batchId));
        if (typeof window !== 'undefined' && window.showGlobalApiSuccess) {
          window.showGlobalApiSuccess('Batch deleted');
        }
      } catch (error) {
        if (typeof window !== 'undefined' && window.showGlobalApiError) {
          window.showGlobalApiError('Failed to delete batch');
        }
      }
    }
  };

  const BatchItem = ({ batch }) => {
    const flavourObj = masterData.flavours.find(f => f.id === batch.flavour);
    return (
      <div
        className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow hover:shadow-lg transition-all duration-200 cursor-pointer"
        onClick={() => onEditBatch(batch.id)}
      >
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900 dark:text-gray-100">
              {`${flavourObj?.display_name || 'Unknown Flavour'} - ${batch.batch_number || 'No Number'}`}
            </h3>
            <div className="flex flex-wrap gap-4 mt-2 text-sm text-gray-600 dark:text-gray-400">
              <span>Started: {batch.start_datetime ? formatDateTime(batch.start_datetime) : 'Not set'}</span>
              <span>Analyses: {batch.hourly_analysis?.length || 0}</span>
              <span className="hidden lg:inline">CO₂: {batch.min_co2}-{batch.max_co2}</span>
              <span className="hidden xl:inline">TA: {batch.min_ta}-{batch.max_ta}</span>
            </div>
          </div>
          <div className="flex gap-2 ml-4">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEditBatch(batch.id);
              }}
              className="p-2 bg-blue-100 hover:bg-blue-200 dark:bg-blue-900 dark:hover:bg-blue-800 rounded-lg transition-colors"
            >
              ✏️
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleDelete(batch.id);
              }}
              className="p-2 bg-red-100 hover:bg-red-200 dark:bg-red-900 dark:hover:bg-red-800 rounded-lg transition-colors"
            >
              🗑️
            </button>
          </div>
        </div>
      </div>
    );
  };

  if (loading && batches.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading batches...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-gray-200 dark:from-gray-900 dark:via-gray-800 dark:to-gray-700">
      {/* Header */}
      <div className="sticky top-16 bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg border-b border-gray-200 dark:border-gray-700 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Laboratory Batches</h1>
            <button
              onClick={onNewBatch}
              className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-4 py-2 rounded-xl font-medium transition-all duration-200 flex items-center gap-2 shadow-lg hover:shadow-xl"
            >
              <span>+</span>
              <span className="hidden sm:inline">New Batch</span>
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        {batches.length > 0 ? (
          <div>
            <div className="space-y-3">
              {batches.map(batch => (
                <BatchItem key={batch.id} batch={batch} />
              ))}
            </div>
            {hasMore && (
              <div className="text-center mt-6">
                <button
                  onClick={handleLoadMore}
                  disabled={loading}
                  className="bg-gray-500 hover:bg-gray-600 disabled:opacity-50 text-white px-6 py-2 rounded-xl font-medium transition-colors"
                >
                  {loading ? 'Loading...' : 'Load More'}
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl">
            <span className="text-6xl mb-3 block">🧪</span>
            <p className="text-gray-500 dark:text-gray-400">No batches yet</p>
            <button
              onClick={onNewBatch}
              className="mt-4 bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-xl font-medium transition-colors"
            >
              Create First Batch
            </button>
          </div>
        )}
      </div>
    </div>
  );
}