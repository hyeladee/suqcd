import React, { useState, useEffect } from 'react';
import { fetchFromAPIWithAuth } from '@/lib/api';
import { formatDateDDMMYYYY } from '@/lib/utils-simple';
import { MasterData } from '@/hooks/useMasterData';
import { DatecodeDisplay } from './DatecodeDisplay';

interface ShipmentViewerProps {
  shipmentId: string;
  onBack: () => void;
  masterData: MasterData;
}

export function ShipmentViewer({ shipmentId, onBack, masterData }: ShipmentViewerProps) {
  const [shipment, setShipment] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadShipment = async () => {
      try {
        // Check drafts first
        const drafts = JSON.parse(localStorage.getItem('shipmentDrafts') || '[]');
        const localShipment = drafts.find((s: any) => s.id === shipmentId);

        if (localShipment) {
          setShipment(localShipment);
          setLoading(false);
          return;
        }

        // Load from API
        const res = await fetchFromAPIWithAuth(`/api/trace/shipments/${shipmentId}/`);
        setShipment(res);
        setLoading(false);
      } catch (e) {
        console.error('Failed to load shipment:', e);
        setShipment(null);
        setLoading(false);
      }
    };

    loadShipment();
  }, [shipmentId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading shipment...</p>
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
    <div className="min-h-full">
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
                {`${shipment.truck_number || shipment.truckNumber || 'No Truck'} - ${shipment.dealer || 'No Dealer'}`}
              </h1>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Shipment Information */}
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 shadow-sm dark:shadow-none mb-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Shipment Information</h2>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">Loading Date</p>
              <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                {shipment.loading_date ? formatDateDDMMYYYY(shipment.loading_date) :
                 (shipment.loadingDate ? formatDateDDMMYYYY(shipment.loadingDate) : '-')}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">Grade</p>
              <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                {(() => {
                  const gradeObj = masterData.gradesById?.[shipment.grade];
                  return gradeObj ? `${gradeObj.grade} - ${gradeObj.name}` : (shipment.grade || '-');
                })()}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-5 gap-4 mb-4">
            <div className="col-span-2">
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">Truck Number</p>
              <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 font-mono">
                {shipment.truck_number || shipment.truckNumber || '-'}
              </p>
            </div>
            <div className="col-span-2">
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">Truck Type</p>
              <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                {masterData.truckTypesById?.[shipment.truck_type || shipment.truckType]?.truck_type || '-'}
              </p>
            </div>
            <div className="col-span-1">
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">Quantity</p>
              <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 text-center">
                {shipment.pallet_quantity || shipment.palletQuantity || '-'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 lg:grid-cols-12 gap-4 mb-4">
            <div className="col-span-2 lg:col-span-6">
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">Dealer</p>
              <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{shipment.dealer || '-'}</p>
            </div>
            <div className="col-span-1 lg:col-span-3">
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">State</p>
              <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                {masterData.statesById?.[shipment.state]?.state || '-'}
              </p>
            </div>
            <div className="col-span-3 lg:col-span-3">
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">Address</p>
              <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                {shipment.Address || shipment.destination || '-'}
              </p>
            </div>
          </div>

          {shipment.remarks && (
            <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Remarks</p>
              <p className="text-sm text-gray-900 dark:text-gray-100 bg-gray-50 dark:bg-gray-700/50 rounded-md p-3">
                {shipment.remarks}
              </p>
            </div>
          )}
        </div>

        {/* Pallets */}
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 shadow-sm dark:shadow-none">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Pallets ({pallets.length})</h2>
          {pallets.length > 0 ? (
            <div className="grid gap-4 grid-cols-1 lg:grid-cols-2">
              {pallets.map((p: any, idx: number) => (
                <div key={p.id || idx} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                      {masterData.flavoursById?.[p.flavour || p.initialData?.flavour]?.display_name || 'Unknown Flavour'}
                    </h3>
                    <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs">
                      Grade: {masterData.gradesById?.[p.grade || p.initialData?.grade]?.grade || p.grade || p.initialData?.grade || '-'}
                    </span>
                  </div>
                  <div className="mt-3 p-3 rounded-lg bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-600 border border-gray-200 dark:border-gray-600">
                    <h4 className="text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide mb-2 text-center">
                      Date Code Information
                    </h4>
                    <DatecodeDisplay
                      batchNumber={p.batch_number || p.initialData?.batchNumber}
                      line={String(p.line || p.initialData?.line)}
                      productionDate={p.prod_date || p.initialData?.productionDate}
                      expiryDate={p.bb_date || p.initialData?.expiryDate}
                      productionTime={(p.prod_time || p.initialData?.productionTime || '').toString().slice(0, 5)}
                      masterData={masterData}
                      className="text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-800 p-2 rounded-lg border text-center"
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 dark:text-gray-400 text-center py-8">No pallets in this shipment</p>
          )}
        </div>

        {/* Action Buttons */}
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 shadow-sm dark:shadow-none mt-6">
          <div className="flex flex-col sm:flex-row gap-3 sm:justify-end">
            <button
              onClick={async () => {
                if (!window.confirm('Delete this shipment?')) return;
                if (typeof shipmentId === 'string' && !isNaN(Number(shipmentId))) {
                  try {
                    await fetchFromAPIWithAuth(`/api/trace/shipments/${shipmentId}/`, { method: 'DELETE' });
                    onBack();
                  } catch (e) {
                    console.error('Failed to delete shipment:', e);
                  }
                } else {
                  const drafts = JSON.parse(localStorage.getItem('shipmentDrafts') || '[]');
                  const filtered = drafts.filter((d: any) => d.id !== shipmentId);
                  localStorage.setItem('shipmentDrafts', JSON.stringify(filtered));
                  onBack();
                }
              }}
              className="px-4 py-2.5 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-800/30 text-red-700 dark:text-red-300 rounded-lg transition-colors text-sm font-medium border border-red-200 dark:border-red-700 order-1"
            >
              Delete
            </button>
            <button
              onClick={() => window.location.hash = `#edit/${shipment.id || shipmentId}`}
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