'use client';

import { useState, useEffect } from 'react';
import { fetchFromAPI } from '../../lib/api';
import { formatDateDDMMYYYY } from '../../lib/utils';

const API_ENDPOINTS = {
  shipments: '/api/trace/shipments/',
};

export default function ViewShipment({ shipmentId, onBack, masterData }) {
  const [shipment, setShipment] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      // Try API first when id is numeric
      if (typeof shipmentId === 'number') {
        try {
          const res = await fetchFromAPI(`${API_ENDPOINTS.shipments}${shipmentId}/`);
          setShipment(res);
          setLoading(false);
          return;
        } catch (e) {
          // fall back to local
        }
      }
      try {
        if (typeof window !== 'undefined') {
          const drafts = JSON.parse(localStorage.getItem('shipmentDrafts') || '[]');
          const submitted = JSON.parse(localStorage.getItem('submittedShipments') || '[]');
          const found = [...drafts, ...submitted].find(s => s.id === shipmentId);
          setShipment(found || null);
        }
      } catch (e) {
        setShipment(null);
      }
      setLoading(false);
    };
    load();
  }, [shipmentId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading shipment...</p>
        </div>
      </div>
    );
  }

  if (!shipment) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-600">Shipment not found</p>
      </div>
    );
  }

  const pallets = shipment.pallets || shipment.cards || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-gray-200 dark:from-gray-900 dark:via-gray-800 dark:to-gray-700">
      <div className="sticky top-16 bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg border-b border-gray-200 dark:border-gray-700 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button 
                onClick={onBack} 
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
              >
                ←
              </button>
              <div className="flex items-center gap-4">
                <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                  {`${shipment.truck_number || shipment.truckNumber || 'No Truck'} - ${shipment.dealer || 'No Dealer'}`}
                </h1>
                <div className="flex gap-2">
                  <button 
                    onClick={() => window.location.hash = `#edit/${shipment.id || shipmentId}`} 
                    className="px-3 py-1 rounded-lg bg-blue-500 hover:bg-blue-600 text-white text-sm"
                  >
                    Update
                  </button>
                  <button 
                    onClick={async () => {
                      if (!window.confirm('Delete this shipment?')) return;
                      if (typeof shipmentId === 'number') {
                        try { 
                          await fetchFromAPI(`${API_ENDPOINTS.shipments}${shipmentId}/`, { method: 'DELETE' }); 
                          onBack(); 
                        } catch(e) {}
                      } else {
                        if (typeof window !== 'undefined') {
                          const drafts = JSON.parse(localStorage.getItem('shipmentDrafts') || '[]');
                          const filtered = drafts.filter(d => d.id !== shipmentId);
                          localStorage.setItem('shipmentDrafts', JSON.stringify(filtered));
                          onBack();
                        }
                      }
                    }} 
                    className="px-3 py-1 rounded-lg bg-red-500 hover:bg-red-600 text-white text-sm"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg mb-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Shipment Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Truck Number</p>
              <p className="text-lg font-semibold">{shipment.truck_number || shipment.truckNumber || '-'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Loading Date</p>
              <p className="text-lg font-semibold">{(shipment.loading_date ? formatDateDDMMYYYY(shipment.loading_date) : (shipment.loadingDate ? formatDateDDMMYYYY(shipment.loadingDate) : '-'))}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Pallet Quantity</p>
              <p className="text-lg font-semibold">{shipment.pallet_quantity || shipment.palletQuantity || '-'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Grade</p>
              <p className="text-lg font-semibold">{masterData.grades.find(g => g.id === (shipment.grade))?.grade || shipment.grade || '-'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Truck Type</p>
              <p className="text-lg font-semibold">{masterData.truckTypes.find(t => t.id === (shipment.truck_type || shipment.truckType))?.type || shipment.truckType || '-'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Dealer</p>
              <p className="text-lg font-semibold">{shipment.dealer || '-'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Destination</p>
              <p className="text-lg font-semibold">{shipment.destination || '-'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">State</p>
              <p className="text-lg font-semibold">{masterData.states.find(s => s.id === (shipment.state))?.state || shipment.state || '-'}</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">{`Pallets (${pallets.length})`}</h2>
          {pallets.length > 0 ? (
            <div className="grid gap-4 grid-cols-1 lg:grid-cols-2">
              {pallets.map((p, idx) => (
                <div key={p.id || idx} className="border border-gray-200 dark:border-gray-700 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold">{`Pallet #${idx + 1}`}</h3>
                    <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-sm">
                      {`Grade: ${masterData.grades.find(g => g.id === (p.grade))?.grade || p.grade || '-'}`}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-gray-500 dark:text-gray-400">Production Date</p>
                      <p className="font-medium">
                        {p.prod_date ? formatDateDDMMYYYY(p.prod_date) : (p.initialData?.productionDate ? formatDateDDMMYYYY(p.initialData.productionDate) : '-')}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-500 dark:text-gray-400">Expiry Date</p>
                      <p className="font-medium">
                        {p.bb_date ? formatDateDDMMYYYY(p.bb_date) : (p.initialData?.expiryDate ? formatDateDDMMYYYY(p.initialData.expiryDate) : '-')}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-500 dark:text-gray-400">Batch</p>
                      <p className="font-medium font-mono">{p.batch_number || p.initialData?.batchNumber || '-'}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 dark:text-gray-400">Line</p>
                      <p className="font-medium">{masterData.lines.find(l => l.id === (p.line || p.initialData?.line))?.line || p.initialData?.line || '-'}</p>
                    </div>
                  </div>
                  {(p.prod_time || p.initialData?.productionTime) && (
                    <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
                      <p className="text-gray-500 dark:text-gray-400 text-sm">Production Time</p>
                      <p className="font-medium">{(p.prod_time || p.initialData?.productionTime || '').toString().slice(0,5)}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 dark:text-gray-400 text-center py-8">No pallets in this shipment</p>
          )}
        </div>
      </div>
    </div>
  );
}