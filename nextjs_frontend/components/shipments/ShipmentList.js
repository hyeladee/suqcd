'use client';

import { useState, useEffect } from 'react';
import { fetchFromAPI } from '../../lib/api';
import { formatDateDDMMYYYY } from '../../lib/utils';

const API_ENDPOINTS = {
  shipments: '/api/trace/shipments/',
};

export default function ShipmentList({ onViewShipment, onEditShipment, onNewShipment, masterData }) {
  const [drafts, setDrafts] = useState([]);
  const [shipments, setShipments] = useState([]); // submitted from API
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  useEffect(() => {
    loadLocalDrafts();
    loadShipments();
  }, []);

  const loadLocalDrafts = () => {
    if (typeof window !== 'undefined') {
      try {
        const localDrafts = JSON.parse(localStorage.getItem('shipmentDrafts') || '[]');
        setDrafts(localDrafts);
      } catch (e) {
        setDrafts([]);
      }
    }
  };

  const loadShipments = async (pageNum = 1) => {
    try {
      setLoading(true);
      const response = await fetchFromAPI(`${API_ENDPOINTS.shipments}?page=${pageNum}`);
      
      if (pageNum === 1) {
        setShipments(response.results || []);
      } else {
        setShipments(prev => [...prev, ...(response.results || [])]);
      }
      
      setHasMore(!!response.next);
      setPage(pageNum);
    } catch (error) {
      console.error('Failed to load shipments from API, falling back to local submitted:', error);
      // if API fails, we still show drafts; submitted remains empty without the card
      setShipments([]);
      setHasMore(false);
    } finally {
      setLoading(false);
    }
  };

  const handleLoadMore = () => {
    loadShipments(page + 1);
  };

  const handleDelete = async (shipment, type) => {
    if (!window.confirm("Are you sure you want to delete this shipment?")) return;
    if (type === 'draft') {
      if (typeof window !== 'undefined') {
        const updated = drafts.filter(d => d.id !== shipment.id);
        localStorage.setItem('shipmentDrafts', JSON.stringify(updated));
        setDrafts(updated);
      }
      return;
    }
    try {
      // server submitted
      await fetchFromAPI(`${API_ENDPOINTS.shipments}${shipment.id}/`, { method: 'DELETE' });
      setShipments(prev => prev.filter(s => s.id !== shipment.id));
      if (typeof window !== 'undefined' && window.showGlobalApiSuccess) {
        window.showGlobalApiSuccess('Shipment deleted');
      }
    } catch (error) {
      if (typeof window !== 'undefined' && window.showGlobalApiError) {
        window.showGlobalApiError('Failed to delete shipment');
      }
    }
  };

  const ShipmentItem = ({ shipment, type }) => (
    <div
      className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow hover:shadow-lg transition-all duration-200 cursor-pointer"
      onClick={() => onViewShipment(shipment.id)}
    >
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900 dark:text-gray-100">
            {`${(shipment.truck_number || shipment.truckNumber || 'No Truck')} - ${(shipment.loading_date ? formatDateDDMMYYYY(shipment.loading_date) : (shipment.loadingDate ? formatDateDDMMYYYY(shipment.loadingDate) : 'No Date'))} - ${(shipment.dealer || '-')}`}
          </h3>
          <div className="flex flex-wrap gap-4 mt-2 text-sm text-gray-600 dark:text-gray-400">
            <span>Destination: {shipment.destination || '-'}</span>
            <span>State: {masterData.states.find(s => s.id === (shipment.state))?.state || '-'}</span>
            <span>Pallets: {(shipment.pallets?.length ?? shipment.cards?.length) || 0}</span>
            <span className="hidden lg:inline">Grade: {masterData.grades.find(g => g.id === (shipment.grade))?.grade || '-'}</span>
            <span className="hidden xl:inline">Type: {masterData.truckTypes.find(t => t.id === (shipment.truck_type || shipment.truckType))?.type || '-'}</span>
          </div>
        </div>
        <div className="flex gap-2 ml-4">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEditShipment(shipment.id);
            }}
            className="p-2 bg-blue-100 hover:bg-blue-200 dark:bg-blue-900 dark:hover:bg-blue-800 rounded-lg transition-colors"
          >
            ✏️
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleDelete(shipment, type);
            }}
            className="p-2 bg-red-100 hover:bg-red-200 dark:bg-red-900 dark:hover:bg-red-800 rounded-lg transition-colors"
          >
            🗑️
          </button>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading shipments...</p>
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
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Shipments</h1>
            <button
              onClick={onNewShipment}
              className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-4 py-2 rounded-xl font-medium transition-all duration-200 flex items-center gap-2 shadow-lg hover:shadow-xl"
            >
              <span>+</span>
              <span className="hidden sm:inline">New Shipment</span>
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Drafts section */}
        {(drafts.length > 0) && (
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">{`Drafts (${drafts.length})`}</h2>
            <div className="space-y-3">
              {drafts.map(d => <ShipmentItem key={d.id} shipment={d} type="draft" />)}
            </div>
          </div>
        )}

        {/* Submitted section */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">{`Submitted Shipments (${shipments.length})`}</h2>
          {shipments.length > 0 ? (
            <div>
              <div className="space-y-3">
                {shipments.map(s => <ShipmentItem key={s.id} shipment={s} type="submitted" />)}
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
              <span className="text-6xl mb-3 block">📦</span>
              <p className="text-gray-500 dark:text-gray-400">No submitted shipments yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}