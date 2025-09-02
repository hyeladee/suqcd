'use client';

import { useState, useEffect } from 'react';
import { useToast } from './ToastContext';
import BatchItem from './BatchItem';
import BatchGroupHeader from './BatchGroupHeader';

// API Configuration
const API_ENDPOINTS = {
  batches: '/api/trace/batches/',
};

// Date grouping utility
function formatDateDDMMYYYY(dateStr) {
  if (!dateStr) return "";
  const [year, month, day] = dateStr.split("-");
  return `${day}/${month}/${year}`;
}

function groupBatchesByDate(batches) {
  const groups = {};
  
  batches.forEach(batch => {
    // Extract date from start_datetime
    const startDate = batch.start_datetime 
      ? batch.start_datetime.split('T')[0] 
      : 'No Date';
    
    const dateKey = startDate === 'No Date' ? 'No Date' : startDate;
    
    if (!groups[dateKey]) {
      groups[dateKey] = [];
    }
    groups[dateKey].push(batch);
  });

  // Sort groups by date (newest first)
  const sortedGroups = Object.entries(groups).sort(([dateA], [dateB]) => {
    if (dateA === 'No Date') return 1;
    if (dateB === 'No Date') return -1;
    return new Date(dateB) - new Date(dateA);
  });

  return sortedGroups;
}

export default function LaboratoryList({ onNewBatch, onEditBatch, onViewBatch, masterData }) {
  const { showToast } = useToast();
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  useEffect(() => {
    loadBatches();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const loadBatches = async (pageNum = 1) => {
    setLoading(true);
    try {
      if (typeof window !== 'undefined' && window.fetchFromAPIWithAuth) {
        const response = await window.fetchFromAPIWithAuth(`${API_ENDPOINTS.batches}?page=${pageNum}`);
        const newBatches = response.results || [];
        
        if (pageNum === 1) {
          setBatches(newBatches);
        } else {
          setBatches(prev => [...prev, ...newBatches]);
        }
        
        setHasMore(!!response.next);
        setPage(pageNum);
      }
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

  const handleDelete = async (batch) => {
    if (!window.confirm(`Are you sure you want to delete batch ${batch.batch_number}?`)) return;

    try {
      if (typeof window !== 'undefined' && window.fetchFromAPIWithAuth) {
        await window.fetchFromAPIWithAuth(`${API_ENDPOINTS.batches}${batch.id}/`, { method: 'DELETE' });
        setBatches(prev => prev.filter(b => b.id !== batch.id));
        if (typeof window !== 'undefined' && window.showGlobalApiSuccess) {
          window.showGlobalApiSuccess('Batch deleted successfully');
        }
      }
    } catch (error) {
      console.error('Failed to delete batch:', error);
      showToast('Failed to delete batch', 'error');
    }
  };

  // Get drafts from localStorage
  const getDrafts = () => {
    try {
      return JSON.parse(localStorage.getItem('batchDrafts') || '[]');
    } catch {
      return [];
    }
  };

  const drafts = getDrafts();
  const groupedBatches = groupBatchesByDate(batches);
  const groupedDrafts = groupBatchesByDate(drafts);

  return (
    <div className="max-w-6xl mx-auto p-4 bg-gray-50 dark:bg-gray-900 min-h-screen">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Laboratory Analysis</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Track batch quality control and lab analysis</p>
        </div>
        <button
          onClick={onNewBatch}
          className="px-6 py-3 bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 text-white rounded-lg font-medium transition-colors shadow-lg hover:shadow-xl"
        >
          + New Batch
        </button>
      </div>

      {/* Drafts Section with Date Grouping */}
      {drafts.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
            Drafts ({drafts.length})
          </h2>
          {groupedDrafts.map(([dateKey, dateBatches]) => (
            <div key={`draft-${dateKey}`} className="mb-6">
              <BatchGroupHeader 
                date={dateKey} 
                count={dateBatches.length}
                type="draft"
              />
              <div className="space-y-3">
                {dateBatches.map(draft => (
                  <BatchItem
                    key={draft.id}
                    batch={draft}
                    type="draft"
                    onEdit={onEditBatch}
                    onView={onViewBatch}
                    onDelete={() => {
                      const drafts = getDrafts().filter(d => d.id !== draft.id);
                      localStorage.setItem('batchDrafts', JSON.stringify(drafts));
                      window.location.reload();
                    }}
                    masterData={masterData}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Submitted Batches Section with Date Grouping */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
          Submitted Batches
        </h2>
        {batches.length > 0 ? (
          <>
            {groupedBatches.map(([dateKey, dateBatches]) => (
              <div key={`api-${dateKey}`} className="mb-6">
                <BatchGroupHeader 
                  date={dateKey} 
                  count={dateBatches.length}
                  type="submitted"
                />
                <div className="space-y-3">
                  {dateBatches.map(batch => (
                    <BatchItem
                      key={batch.id}
                      batch={batch}
                      type="submitted"
                      onEdit={onEditBatch}
                      onView={onViewBatch}
                      onDelete={() => handleDelete(batch)}
                      masterData={masterData}
                    />
                  ))}
                </div>
              </div>
            ))}
            
            {/* Load More Button */}
            {hasMore && (
              <div className="text-center pt-4">
                <button
                  onClick={handleLoadMore}
                  disabled={loading}
                  className="w-full py-3 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors font-medium border border-blue-200 dark:border-blue-700 border-dashed disabled:opacity-50"
                >
                  {loading ? 'Loading...' : 'Load More'}
                </button>
              </div>
            )}
          </>
        ) : loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <p className="text-gray-600 dark:text-gray-400">Loading batches...</p>
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="w-16 h-16 mx-auto mb-4 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
              <span className="text-2xl">🧪</span>
            </div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">No Batches Found</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">Start by creating your first batch analysis</p>
            <button
              onClick={onNewBatch}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 text-white rounded-lg transition-colors"
            >
              + New Batch
            </button>
          </div>
        )}
      </div>
    </div>
  );
}