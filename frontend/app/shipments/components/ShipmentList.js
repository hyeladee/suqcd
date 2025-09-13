'use client';

import { useState, useEffect } from 'react';
import { useToast } from '../../components/Toast';
// Use global API functions from window.fetchFromAPIWithAuth
import { formatDateDDMMYYYY, formatDateDDMMMYYYY } from '../../utils/format';

// API Configuration
const API_ENDPOINTS = {
  shipments: '/api/trace/shipments/',
};

export default function ShipmentList({ onViewShipment, onEditShipment, onNewShipment, masterData }) {
  const { showToast } = useToast();
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  useEffect(() => {
    loadShipments();
  }, []);

  const loadShipments = async (pageNum = 1) => {
    setLoading(true);
    try {
      const response = await window.fetchFromAPIWithAuth(`${API_ENDPOINTS.shipments}?page=${pageNum}`);
      
      if (pageNum === 1) {
        setShipments(response.results || []);
      } else {
        setShipments(prev => [...prev, ...(response.results || [])]);
      }
      
      setHasMore(!!response.next);
      setPage(pageNum);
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
      await window.fetchFromAPIWithAuth(`${API_ENDPOINTS.shipments}${shipment.id}/`, { method: 'DELETE' });
      setShipments(prev => prev.filter(s => s.id !== shipment.id));
      showToast('Shipment deleted successfully', 'success');
    } catch (error) {
      showToast('Failed to delete shipment', 'error');
    }
  };

  // Load drafts from localStorage
  const drafts = JSON.parse(localStorage.getItem('shipmentDrafts') || '[]');

  const ShipmentItem = ({ shipment, type }) => {
    // Get sub-text information
    const palletQty = (shipment.pallets?.length ?? shipment.cards?.length) || shipment.pallet_quantity || shipment.palletQuantity || 0;
    
    // Access data directly using lookup objects
    const gradeDisplay = shipment.grade?.name || shipment.grade?.grade || 
                       masterData.gradesById?.[shipment.grade]?.name || 
                       masterData.gradesById?.[shipment.grade]?.grade || '-';
    const stateDisplay = shipment.state?.state || 
                       masterData.statesById?.[shipment.state]?.state || '-';
    const truckTypeDisplay = (shipment.truck_type?.type || shipment.truckType?.type) || 
                           masterData.truckTypesById?.[shipment.truck_type || shipment.truckType]?.type || 'Unknown';

    // Determine title based on type
    const getTitle = () => {
      const truckNumber = shipment.truck_number || shipment.truckNumber || 'No Truck';
      const dealer = shipment.dealer || 'No Dealer';
      
      if (type === 'draft') {
        // For drafts: [truck number] ([loading date]) --> [dealer]
        const loadingDate = shipment.loading_date 
          ? formatDateDDMMYYYY(shipment.loading_date) 
          : (shipment.loadingDate ? formatDateDDMMYYYY(shipment.loadingDate) : 'No Date');
        return `${truckNumber} (${loadingDate}) --> ${dealer}`;
      } else {
        // For submitted: [truck number] --> [dealer]
        return `${truckNumber} --> ${dealer}`;
      }
    };
    
    return (
      <div
        className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 shadow-sm hover:shadow-md dark:shadow-none dark:hover:shadow-none transition-all duration-200 cursor-pointer"
        onClick={() => onViewShipment(shipment.id)}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex-1">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-2">
              {getTitle()}
            </h3>
            <div className="flex flex-wrap gap-2 sm:gap-4 text-sm text-gray-600 dark:text-gray-300">
              <span>Pallet: {palletQty}</span>
              <span>Grade: {gradeDisplay}</span>
              <span>State: {stateDisplay}</span>
              <span className="hidden md:inline">Truck Type: {truckTypeDisplay}</span>
              <span className="hidden md:inline">Address: {shipment.Address || shipment.address || shipment.destination || '-'}</span>
            </div>
          </div>
          <div className="flex flex-row gap-2 sm:ml-4">
            <button
              onClick={(e) => {
                e.stopPropagation();
                const itemName = type === 'draft' ? 'draft' : 'shipment';
                const identifier = shipment.truck_number || shipment.truckNumber || 'this item';
                if (!window.confirm(`Are you sure you want to delete this ${itemName} (${identifier})?`)) return;
                
                if (type === 'draft') {
                  const filtered = drafts.filter(s => s.id !== shipment.id);
                  localStorage.setItem('shipmentDrafts', JSON.stringify(filtered));
                  window.location.reload(); // Simple refresh for now
                } else {
                  handleDelete(shipment);
                }
              }}
              className="px-3 py-1.5 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-800/30 text-red-700 dark:text-red-300 rounded-md transition-colors text-xs font-medium border border-red-200 dark:border-red-700"
            >
              Delete
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEditShipment(shipment.id);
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
      {/* Header */}
      <div className="sticky top-0 bg-white/95 dark:bg-gray-900/95 backdrop-blur-lg border-b border-gray-200 dark:border-gray-700 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-bold text-gray-900 dark:text-gray-100">All Shipments</h1>
            <button
              onClick={onNewShipment}
              className="bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-600 text-white px-3 py-2 rounded-md text-sm font-medium transition-colors border border-green-600 dark:border-green-700"
            >
              + New Shipment
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Drafts section */}
        {drafts.length > 0 && (
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Drafts ({drafts.length})</h2>
            <div className="space-y-3">
              {drafts.map(d => <ShipmentItem key={d.id} shipment={d} type="draft" />)}
            </div>
          </div>
        )}

        {/* Submitted section */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Submitted Shipments</h2>
          {shipments.length > 0 ? (
            <div>
              {/* Group shipments by loading date */}
              {(() => {
                const groupedByDate = {};
                shipments.forEach(shipment => {
                  const date = shipment.loading_date || 'No Date';
                  if (!groupedByDate[date]) {
                    groupedByDate[date] = [];
                  }
                  groupedByDate[date].push(shipment);
                });

                const sortedDates = Object.keys(groupedByDate).sort((a, b) => {
                  if (a === 'No Date') return 1;
                  if (b === 'No Date') return -1;
                  return new Date(b) - new Date(a); // Most recent first
                });

                return sortedDates.map(date => 
                  <div key={date} className="mb-6">
                    <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3 pb-2 border-b border-gray-200 dark:border-gray-600">
                      {date === 'No Date' ? 'No Loading Date' : formatDateDDMMMYYYY(date)}
                    </h3>
                    <div className="space-y-3">
                      {groupedByDate[date].map(s => 
                        <ShipmentItem key={s.id} shipment={s} type="submitted" />
                      )}
                    </div>
                  </div>
                );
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
              <span className="text-6xl mb-3 block">📦</span>
              <p className="text-gray-500 dark:text-gray-400">No submitted shipments yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}