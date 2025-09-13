'use client';

import { useState, useEffect } from 'react';
import { useToast } from '../../components/Toast';
// Use global API functions from window.fetchFromAPIWithAuth
import { formatDateDDMMYYYY, formatDateDDMMMYYYY } from '../../utils/format';
import DatecodeDisplay from './DatecodeDisplay';

// API Configuration
const API_ENDPOINTS = {
  shipments: '/api/trace/shipments/',
};

export default function ShipmentViewer({ shipmentId, onBack, onEdit, masterData }) {
  const { showToast } = useToast();
  const [shipment, setShipment] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (shipmentId) {
      loadShipment();
    }
  }, [shipmentId]);

  const loadShipment = async () => {
    setLoading(true);
    try {
      // Check if it's a draft first
      const drafts = JSON.parse(localStorage.getItem('shipmentDrafts') || '[]');
      const draftShipment = drafts.find(s => s.id === shipmentId);
      
      if (draftShipment) {
        setShipment(draftShipment);
        return;
      }

      // Load from API
      const response = await window.fetchFromAPIWithAuth(`${API_ENDPOINTS.shipments}${shipmentId}/`);
      setShipment(response);
    } catch (error) {
      console.error('Failed to load shipment:', error);
      showToast('Failed to load shipment', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    const isDraft = shipmentId.toString().startsWith('draft_');
    const itemType = isDraft ? 'draft' : 'shipment';
    const identifier = shipment?.truck_number || shipment?.truckNumber || 'this item';
    
    if (!window.confirm(`Are you sure you want to delete this ${itemType} (${identifier})?`)) return;

    try {
      if (isDraft) {
        const drafts = JSON.parse(localStorage.getItem('shipmentDrafts') || '[]');
        const filtered = drafts.filter(s => s.id !== shipmentId);
        localStorage.setItem('shipmentDrafts', JSON.stringify(filtered));
        showToast('Draft deleted successfully', 'success');
      } else {
        await window.fetchFromAPIWithAuth(`${API_ENDPOINTS.shipments}${shipmentId}/`, { method: 'DELETE' });
        showToast('Shipment deleted successfully', 'success');
      }
      onBack();
    } catch (error) {
      showToast(`Failed to delete ${itemType}`, 'error');
    }
  };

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
        <div className="text-center">
          <p className="text-gray-600 dark:text-gray-400">Shipment not found</p>
          <button
            onClick={onBack}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  // Determine if this is a draft
  const isDraft = shipmentId.toString().startsWith('draft_');
  
  // Get pallet data - handle both API format and draft format
  const pallets = shipment.pallets || 
                 (shipment.cards ? shipment.cards.map((card, index) => ({
                   ...card.initialData,
                   serial: index + 1
                 })) : []);

  const getTitle = () => {
    const truckNumber = shipment.truck_number || shipment.truckNumber || 'No Truck';
    const dealer = shipment.dealer || 'No Dealer';
    const isDraftText = isDraft ? ' (Draft)' : '';
    return `${truckNumber} --> ${dealer}${isDraftText}`;
  };

  // Get display values using lookup objects
  const gradeDisplay = shipment.grade?.name || shipment.grade?.grade || 
                       masterData.gradesById?.[shipment.grade]?.name || 
                       masterData.gradesById?.[shipment.grade]?.grade || '-';
  const stateDisplay = shipment.state?.state || 
                       masterData.statesById?.[shipment.state]?.state || '-';
  const truckTypeDisplay = (shipment.truck_type?.type || shipment.truckType?.type) || 
                           masterData.truckTypesById?.[shipment.truck_type || shipment.truckType]?.type || '-';

  const PalletDisplay = ({ pallet, index }) => {
    const flavourObj = masterData.flavoursById?.[parseInt(pallet.flavour)];
    const gradeObj = masterData.gradesById?.[parseInt(pallet.grade)];
    const lineObj = masterData.linesById?.[parseInt(pallet.line)];
    
    return (
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            {`${(index + 1).toString().padStart(2, "0")} - ${flavourObj?.display_name || 'Unknown Flavour'}`}
          </h3>
          <div className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 rounded-full text-sm font-medium">
            {`${gradeObj?.grade || '?'} - ${gradeObj?.name || 'Unknown'}`}
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 text-sm">
          <div>
            <span className="text-gray-500 dark:text-gray-400 block">Flavour</span>
            <span className="font-medium text-gray-900 dark:text-gray-100">{flavourObj?.display_name || '-'}</span>
          </div>
          <div>
            <span className="text-gray-500 dark:text-gray-400 block">Batch</span>
            <span className="font-mono text-gray-900 dark:text-gray-100">{pallet.batch_number || pallet.batchNumber || '-'}</span>
          </div>
          <div>
            <span className="text-gray-500 dark:text-gray-400 block">Production Date</span>
            <span className="text-gray-900 dark:text-gray-100">{formatDateDDMMYYYY(pallet.prod_date || pallet.productionDate) || '-'}</span>
          </div>
          <div>
            <span className="text-gray-500 dark:text-gray-400 block">Expiry Date</span>
            <span className="text-gray-900 dark:text-gray-100">{formatDateDDMMYYYY(pallet.bb_date || pallet.expiryDate) || '-'}</span>
          </div>
          <div>
            <span className="text-gray-500 dark:text-gray-400 block">Line</span>
            <span className="text-gray-900 dark:text-gray-100">{lineObj?.line || '-'}</span>
          </div>
          <div>
            <span className="text-gray-500 dark:text-gray-400 block">Production Time</span>
            <span className="text-gray-900 dark:text-gray-100">{
              (pallet.prod_time || pallet.productionTime) ? 
              (pallet.prod_time?.slice(0, 5) || pallet.productionTime) : '-'
            }</span>
          </div>
        </div>

        {/* Date Code Information */}
        <div className="p-3 rounded-lg bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-600 border border-gray-200 dark:border-gray-600">
          <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide mb-2 text-center">
            Date Code Information
          </h4>
          <DatecodeDisplay
            batchNumber={pallet.batch_number || pallet.batchNumber}
            line={pallet.line}
            productionDate={pallet.prod_date || pallet.productionDate}
            expiryDate={pallet.bb_date || pallet.expiryDate}
            productionTime={pallet.prod_time?.slice(0, 5) || pallet.productionTime}
            masterData={masterData}
            className="text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-800 p-2 rounded-lg border text-center"
          />
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-full">
      {/* Header */}
      <div className="sticky top-0 bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm border-b border-gray-200/50 dark:border-gray-700/50 z-10">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={onBack}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 rounded-lg transition-colors"
              >
                ← Back
              </button>
              <div>
                <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{getTitle()}</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {`${pallets.length} ${pallets.length === 1 ? 'pallet' : 'pallets'}`}
                  {isDraft && <span className="ml-2 px-2 py-0.5 bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-200 rounded text-xs font-medium">DRAFT</span>}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleDelete}
                className="px-3 py-2 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-800/30 text-red-700 dark:text-red-300 rounded-lg transition-colors text-sm font-medium border border-red-200 dark:border-red-700"
              >
                Delete
              </button>
              <button
                onClick={() => onEdit(shipmentId)}
                className="px-3 py-2 bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/20 dark:hover:bg-blue-800/30 text-blue-700 dark:text-blue-300 rounded-lg transition-colors text-sm font-medium border border-blue-200 dark:border-blue-700"
              >
                Edit
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Shipment Details */}
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 shadow-sm dark:shadow-none mb-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Shipment Details</h2>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 text-sm">
            <div>
              <span className="text-gray-500 dark:text-gray-400 block mb-1">Loading Date</span>
              <span className="text-gray-900 dark:text-gray-100 font-medium">
                {formatDateDDMMMYYYY(shipment.loading_date || shipment.loadingDate) || '-'}
              </span>
            </div>
            <div>
              <span className="text-gray-500 dark:text-gray-400 block mb-1">Truck Number</span>
              <span className="text-gray-900 dark:text-gray-100 font-mono font-medium">
                {shipment.truck_number || shipment.truckNumber || '-'}
              </span>
            </div>
            <div>
              <span className="text-gray-500 dark:text-gray-400 block mb-1">Truck Type</span>
              <span className="text-gray-900 dark:text-gray-100 font-medium">{truckTypeDisplay}</span>
            </div>
            <div>
              <span className="text-gray-500 dark:text-gray-400 block mb-1">Dealer</span>
              <span className="text-gray-900 dark:text-gray-100 font-medium">{shipment.dealer || '-'}</span>
            </div>
            <div>
              <span className="text-gray-500 dark:text-gray-400 block mb-1">State</span>
              <span className="text-gray-900 dark:text-gray-100 font-medium">{stateDisplay}</span>
            </div>
            <div>
              <span className="text-gray-500 dark:text-gray-400 block mb-1">Address</span>
              <span className="text-gray-900 dark:text-gray-100 font-medium">{shipment.Address || shipment.address || shipment.destination || '-'}</span>
            </div>
            <div>
              <span className="text-gray-500 dark:text-gray-400 block mb-1">Pallet Quantity</span>
              <span className="text-gray-900 dark:text-gray-100 font-medium">{shipment.pallet_quantity || shipment.palletQuantity || pallets.length}</span>
            </div>
            <div>
              <span className="text-gray-500 dark:text-gray-400 block mb-1">Grade</span>
              <span className="text-gray-900 dark:text-gray-100 font-medium">{gradeDisplay}</span>
            </div>
            {(shipment.remarks || shipment.Remarks) && (
              <div className="sm:col-span-2 lg:col-span-3">
                <span className="text-gray-500 dark:text-gray-400 block mb-1">Remarks</span>
                <span className="text-gray-900 dark:text-gray-100 font-medium">{shipment.remarks || shipment.Remarks}</span>
              </div>
            )}
          </div>
        </div>

        {/* Pallets */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
            Pallets ({pallets.length})
          </h2>
          
          {pallets.length > 0 ? (
            <div className="grid gap-4 grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
              {pallets.map((pallet, index) => (
                <PalletDisplay key={index} pallet={pallet} index={index} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg">
              <span className="text-6xl mb-3 block">📦</span>
              <p className="text-gray-500 dark:text-gray-400">No pallets in this shipment</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}