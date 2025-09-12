'use client';

import { useState, useEffect } from 'react';
import { useToast } from './ToastContext';
import ShipmentItem from './ShipmentItem';
import ShipmentGroupHeader from './ShipmentGroupHeader';

// API Configuration
const API_ENDPOINTS = {
  shipments: '/api/trace/shipments/',
};

// Date grouping utility
function formatDateDDMMYYYY(dateStr) {
  if (!dateStr) return "";
  const [year, month, day] = dateStr.split("-");
  return `${day}/${month}/${year}`;
}

function groupShipmentsByDate(shipments) {
  const groups = {};
  
  shipments.forEach(shipment => {
    const loadingDate = shipment.loading_date || shipment.loadingDate || 'No Date';
    const dateKey = loadingDate === 'No Date' ? 'No Date' : loadingDate;
    
    if (!groups[dateKey]) {
      groups[dateKey] = [];
    }
    groups[dateKey].push(shipment);
  });

  // Sort groups by date (newest first)
  const sortedGroups = Object.entries(groups).sort(([dateA], [dateB]) => {
    if (dateA === 'No Date') return 1;
    if (dateB === 'No Date') return -1;
    return new Date(dateB) - new Date(dateA);
  });

  return sortedGroups;
}

export default function ShipmentList({ onNewShipment, onEditShipment, onViewShipment, masterData }) {
  const { showToast } = useToast();
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  useEffect(() => {
    loadShipments();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const loadShipments = async (pageNum = 1) => {
    setLoading(true);
    try {
      if (typeof window !== 'undefined' && window.fetchFromAPIWithAuth) {
        const response = await window.fetchFromAPIWithAuth(`${API_ENDPOINTS.shipments}?page=${pageNum}`);
        const newShipments = response.results || [];
        
        if (pageNum === 1) {
          setShipments(newShipments);
        } else {
          setShipments(prev => [...prev, ...newShipments]);
        }
        
        setHasMore(!!response.next);
        setPage(pageNum);
      }
    } catch (error) {
      console.error('Failed to load shipments:', error);
      showToast('Failed to load shipments', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleLoadMore = () => {
    if (!loading && hasMore) {
      loadShipments(page + 1);
    }
  };

  const handleDelete = async (shipment) => {
    if (!window.confirm(`Are you sure you want to delete shipment ${shipment.truck_number}?`)) return;

    try {
      if (typeof window !== 'undefined' && window.fetchFromAPIWithAuth) {
        await window.fetchFromAPIWithAuth(`${API_ENDPOINTS.shipments}${shipment.id}/`, { method: 'DELETE' });
        setShipments(prev => prev.filter(s => s.id !== shipment.id));
        if (typeof window !== 'undefined' && window.showGlobalApiSuccess) {
          window.showGlobalApiSuccess('Shipment deleted successfully');
        }
      }
    } catch (error) {
      console.error('Failed to delete shipment:', error);
      showToast('Failed to delete shipment', 'error');
    }
  };

  // Get drafts from localStorage
  const getDrafts = () => {
    try {
      return JSON.parse(localStorage.getItem('shipmentDrafts') || '[]');
    } catch {
      return [];
    }
  };

  const drafts = getDrafts();
  const groupedShipments = groupShipmentsByDate(shipments);
  const groupedDrafts = groupShipmentsByDate(drafts);

  return (
    <div className="max-w-6xl mx-auto p-4 bg-gray-50 dark:bg-gray-900 min-h-screen">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Shipments</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Manage and track shipment traceability</p>
        </div>
        <button
          onClick={onNewShipment}
          className="px-6 py-3 bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 text-white rounded-lg font-medium transition-colors shadow-lg hover:shadow-xl"
        >
          + New Shipment
        </button>
      </div>

      {/* Drafts Section with Date Grouping */}
      {drafts.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
            Drafts ({drafts.length})
          </h2>
          {groupedDrafts.map(([dateKey, dateShipments]) => (
            <div key={`draft-${dateKey}`} className="mb-6">
              <ShipmentGroupHeader 
                date={dateKey} 
                count={dateShipments.length}
                type="draft"
              />
              <div className="space-y-3">
                {dateShipments.map(draft => (
                  <ShipmentItem
                    key={draft.id}
                    shipment={draft}
                    type="draft"
                    onEdit={onEditShipment}
                    onView={onViewShipment}
                    onDelete={() => {
                      const drafts = getDrafts().filter(d => d.id !== draft.id);
                      localStorage.setItem('shipmentDrafts', JSON.stringify(drafts));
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

      {/* API Shipments Section with Date Grouping */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
          All Shipments
        </h2>
        {shipments.length > 0 ? (
          <>
            {groupedShipments.map(([dateKey, dateShipments]) => (
              <div key={`api-${dateKey}`} className="mb-6">
                <ShipmentGroupHeader 
                  date={dateKey} 
                  count={dateShipments.length}
                  type="submitted"
                />
                <div className="space-y-3">
                  {dateShipments.map(shipment => (
                    <ShipmentItem
                      key={shipment.id}
                      shipment={shipment}
                      type="api"
                      onEdit={onEditShipment}
                      onView={onViewShipment}
                      onDelete={() => handleDelete(shipment)}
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
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 text-white rounded-lg transition-colors font-medium disabled:opacity-50"
                >
                  {loading ? 'Loading...' : 'Load More'}
                </button>
              </div>
            )}
          </>
        ) : loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <p className="text-gray-600 dark:text-gray-400">Loading shipments...</p>
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="w-16 h-16 mx-auto mb-4 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
              <span className="text-2xl">📦</span>
            </div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">No Shipments Found</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">Start by creating your first shipment</p>
            <button
              onClick={onNewShipment}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 text-white rounded-lg transition-colors"
            >
              + New Shipment
            </button>
          </div>
        )}
      </div>
    </div>
  );
}