'use client';

import { useState, useEffect } from 'react';
import { useToast } from '../../components/Toast';
// Use global API functions from window.fetchFromAPIWithAuth
import PalletCard from './PalletCard';

// API Configuration
const API_ENDPOINTS = {
  shipments: '/api/trace/shipments/',
};

// Utility function to detect shipment type
function getShipmentType(shipmentId, draftData = null) {
  if (!shipmentId) return { isNew: true, isApiShipment: false, isDraft: false, originalShipmentId: null };
  
  const isApiShipment = !isNaN(parseInt(shipmentId)) && !shipmentId.toString().startsWith('draft_');
  const isDraft = shipmentId.toString().startsWith('draft_');
  
  // For drafts, check if they're editing an existing shipment
  let originalShipmentId = null;
  if (isDraft && draftData) {
    originalShipmentId = draftData.originalShipmentId || null;
  }
  
  return { 
    isNew: false, 
    isApiShipment, 
    isDraft, 
    originalShipmentId,
    shouldUpdate: isApiShipment || (isDraft && originalShipmentId)
  };
}

export default function ShipmentEditor({ shipmentId, onBack, masterData }) {
  const { showToast } = useToast();
  const [cards, setCards] = useState([]);
  const [currentDraftData, setCurrentDraftData] = useState(null);
  const [shipmentData, setShipmentData] = useState({
    truckNumber: "",
    loadingDate: "",
    palletQuantity: "",
    grade: "",
    truckType: "",
    dealer: "",
    address: "",
    state: "",
    remarks: ""
  });
  const [loading, setLoading] = useState(false);

  // Load shipment data if editing
  useEffect(() => {
    if (shipmentId) {
      loadShipmentData();
    }
  }, [shipmentId]);

  const loadShipmentData = async () => {
    setLoading(true);
    try {
      // Try to load from localStorage first (drafts)
      const drafts = JSON.parse(localStorage.getItem('shipmentDrafts') || '[]');
      const localShipment = drafts.find(s => s.id === shipmentId);
      
      if (localShipment) {
        setCurrentDraftData(localShipment);
        setShipmentData({
          truckNumber: localShipment.truckNumber || "",
          loadingDate: localShipment.loadingDate || "",
          palletQuantity: localShipment.palletQuantity || "",
          grade: localShipment.grade || "",
          truckType: localShipment.truckType || "",
          dealer: localShipment.dealer || "",
          address: localShipment.address || localShipment.destination || "",
          state: localShipment.state || "",
          remarks: localShipment.remarks || ""
        });
        setCards(localShipment.cards || []);
        return;
      }

      // Try to load from API
      const response = await window.fetchFromAPIWithAuth(`${API_ENDPOINTS.shipments}${shipmentId}/`);
      setShipmentData({
        truckNumber: response.truck_number || '',
        loadingDate: response.loading_date || '',
        palletQuantity: response.pallet_quantity || '',
        grade: response.grade || '',
        truckType: response.truck_type || '',
        dealer: response.dealer || '',
        address: response.Address || response.destination || '',
        state: response.state || '',
        remarks: response.remarks || ''
      });

      // Convert API pallets to cards format
      const pallets = response.pallets || [];
      const convertedCards = pallets.map((pallet, index) => ({
        id: pallet.id || Date.now() + index,
        palletId: pallet.id,
        serial: index + 1,
        initialData: {
          flavour: pallet.flavour,
          grade: pallet.grade,
          expiryDate: pallet.bb_date,
          batchNumber: pallet.batch_number,
          productionDate: pallet.prod_date,
          line: pallet.line,
          productionTime: pallet.prod_time?.slice(0, 5)
        }
      }));
      setCards(convertedCards);

    } catch (error) {
      console.error('Failed to load shipment:', error);
      showToast('Failed to load shipment data', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Auto-save to localStorage (drafts only)
  useEffect(() => {
    const saveTimeout = setTimeout(() => {
      if (shipmentData.truckNumber || shipmentData.dealer || cards.length > 0) {
        saveShipmentDraft();
      }
    }, 5000); // 5 seconds

    return () => clearTimeout(saveTimeout);
  }, [shipmentData, cards]);

  const saveShipmentDraft = () => {
    const { isNew, isApiShipment, isDraft } = getShipmentType(shipmentId);
    const draftId = shipmentId || `draft_${shipmentData.truckNumber || 'new'}_${shipmentData.loadingDate || Date.now()}`;
    const draftData = {
      id: draftId,
      ...shipmentData,
      cards,
      lastModified: new Date().toISOString(),
      status: 'draft',
      originalShipmentId: isApiShipment ? parseInt(shipmentId) : null,
      isEditingExisting: isApiShipment
    };

    const drafts = JSON.parse(localStorage.getItem('shipmentDrafts') || '[]');
    const existingIndex = drafts.findIndex(s => s.id === draftId);
    
    if (existingIndex > -1) {
      drafts[existingIndex] = draftData;
    } else {
      const filtered = drafts.filter(d => 
        !(d.truckNumber === shipmentData.truckNumber && d.loadingDate === shipmentData.loadingDate)
      );
      filtered.push(draftData);
      localStorage.setItem('shipmentDrafts', JSON.stringify(filtered));
      return;
    }
    
    localStorage.setItem('shipmentDrafts', JSON.stringify(drafts));
  };

  const handleCardUpdate = (cardId, cardData) => {
    setCards(prev => prev.map(card => 
      card.id === cardId ? { ...card, initialData: cardData } : card
    ));
  };

  const addCard = (insertIndex = cards.length, initialData = {}) => {
    const newCard = {
      id: Date.now() + Math.random(),
      palletId: null,
      serial: cards.length + 1,
      focusOnRender: true,
      initialData
    };
    const updated = [...cards];
    updated.splice(insertIndex, 0, newCard);
    
    const reindexed = updated.map((card, index) => ({
      ...card,
      serial: index + 1
    }));
    
    setCards(reindexed);
  };

  const deleteCard = (id) => {
    setCards((prev) => {
      const filtered = prev.filter((c) => c.id !== id);
      return filtered.map((card, index) => ({
        ...card,
        serial: index + 1
      }));
    });
  };

  const duplicateCard = (id, cardData) => {
    const index = cards.findIndex((c) => c.id === id);
    if (index > -1) {
      addCard(index + 1, cardData);
    }
  };

  const handleInputChange = (field, value) => {
    if (field === 'truckNumber') {
      value = value.toUpperCase().replace(/\s+/g, "-");
    }
    setShipmentData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    // Validation
    if (!shipmentData.truckNumber) {
      showToast('Truck number is required', 'error');
      return;
    }

    if (!shipmentData.loadingDate) {
      showToast('Loading date is required', 'error');
      return;
    }

    if (cards.length === 0) {
      showToast('At least one pallet is required', 'error');
      return;
    }

    const palletQty = parseInt(shipmentData.palletQuantity) || cards.length;
    if (cards.length !== palletQty) {
      showToast(`Pallet count (${cards.length}) must match pallet quantity (${palletQty})`, 'warning');
      return;
    }

    // Completeness check
    for (let i = 0; i < cards.length; i++) {
      const c = cards[i].initialData || {};
      if (!c.flavour || !c.productionDate || !c.batchNumber || !c.line || !c.productionTime || !c.grade) {
        showToast(`Pallet #${i + 1} is incomplete. All fields including line must be selected.`, 'warning');
        return;
      }
    }

    // Grade rule: if shipment grade is 'M', all pallets must be 'M'
    const shipmentGradeObj = masterData.gradesById?.[parseInt(shipmentData.grade)];
    if (shipmentGradeObj && shipmentGradeObj.grade === 'M') {
      const nonMIndex = cards.findIndex(card => {
        const cardGradeObj = masterData.gradesById?.[parseInt(card.initialData.grade)];
        return cardGradeObj && cardGradeObj.grade !== 'M';
      });
      if (nonMIndex > -1) {
        showToast(`Shipment grade is M, but pallet #${nonMIndex + 1} has non-M grade`, 'warning');
        return;
      }
    }

    setLoading(true);
    try {
      // Build pallets payload
      const palletsPayload = cards.map(card => {
        const palletData = {
          flavour: parseInt(card.initialData.flavour),
          grade: parseInt(card.initialData.grade),
          bb_date: card.initialData.expiryDate,
          batch_number: card.initialData.batchNumber,
          prod_date: card.initialData.productionDate,
          line: parseInt(card.initialData.line),
          prod_time: card.initialData.productionTime ? `${card.initialData.productionTime}:00` : null
        };
        
        if (card.palletId) {
          palletData.id = card.palletId;
        }
        
        return palletData;
      });

      // Build payload
      const payload = {
        loading_date: shipmentData.loadingDate,
        truck_number: shipmentData.truckNumber,
        dealer: shipmentData.dealer,
        Address: shipmentData.address,
        state: shipmentData.state,
        truck_type: shipmentData.truckType ? parseInt(shipmentData.truckType) : null,
        grade: shipmentData.grade ? parseInt(shipmentData.grade) : null,
        pallet_quantity: palletQty,
        remarks: shipmentData.remarks,
        pallets: palletsPayload
      };

      // Determine if this is create or update
      const { isNew, isApiShipment, isDraft, originalShipmentId, shouldUpdate } = getShipmentType(shipmentId, currentDraftData);
      let submitted;
      
      if (shouldUpdate) {
        const targetId = originalShipmentId || parseInt(shipmentId);
        submitted = await window.fetchFromAPIWithAuth(`${API_ENDPOINTS.shipments}${targetId}/`, { 
          method: 'PUT', 
          body: JSON.stringify(payload) 
        });
      } else {
        submitted = await window.fetchFromAPIWithAuth(API_ENDPOINTS.shipments, { 
          method: 'POST', 
          body: JSON.stringify(payload) 
        });
      }
      
      const action = shouldUpdate ? 'updated' : 'created';
      showToast(`Shipment "${submitted.truck_number}" ${action} successfully!`, 'success');

      // Remove related draft
      const drafts = JSON.parse(localStorage.getItem('shipmentDrafts') || '[]');
      const filtered = drafts.filter(d => d.truckNumber !== shipmentData.truckNumber || d.loadingDate !== shipmentData.loadingDate);
      localStorage.setItem('shipmentDrafts', JSON.stringify(filtered));

      onBack();
    } catch (error) {
      console.error('Failed to submit shipment:', error);
      showToast('Failed to submit shipment', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    saveShipmentDraft();
    showToast('Shipment saved as draft', 'success');
    onBack();
  };

  const handleDelete = async () => {
    const { isNew, isApiShipment, isDraft } = getShipmentType(shipmentId);
    const itemType = isApiShipment ? 'shipment' : 'draft';
    
    if (!window.confirm(`Are you sure you want to delete this ${itemType}?`)) return;

    setLoading(true);
    try {
      if (isApiShipment) {
        const numericId = parseInt(shipmentId);
        await window.fetchFromAPIWithAuth(`${API_ENDPOINTS.shipments}${numericId}/`, { method: 'DELETE' });
        showToast('Shipment deleted successfully', 'success');
      } else {
        const drafts = JSON.parse(localStorage.getItem('shipmentDrafts') || '[]');
        const filtered = drafts.filter(s => s.id !== shipmentId);
        localStorage.setItem('shipmentDrafts', JSON.stringify(filtered));
        showToast('Draft deleted successfully', 'success');
      }
      onBack();
    } catch (error) {
      console.error('Failed to delete:', error);
      showToast(`Failed to delete ${itemType}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  const getTitle = () => {
    const { isNew, isApiShipment, isDraft } = getShipmentType(shipmentId);
    const prefix = isNew ? 'New' : 'Edit';
    
    if (shipmentData.truckNumber && shipmentData.dealer) {
      return `${prefix}: ${shipmentData.truckNumber} - ${shipmentData.dealer}`;
    } else if (shipmentData.truckNumber) {
      return `${prefix}: ${shipmentData.truckNumber}`;
    } else if (shipmentData.dealer) {
      return `${prefix}: ${shipmentData.dealer}`;
    } else {
      return `${prefix} Shipment`;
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
              <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{getTitle()}</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {`${cards.length} ${cards.length === 1 ? 'pallet' : 'pallets'} created`}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Shipment Details Form */}
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 shadow-sm dark:shadow-none mb-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Shipment Details</h2>
          
          {/* Form rows - keeping exact same layout as original */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="relative">
              <label className="absolute -top-2 left-3 text-sm bg-white dark:bg-gray-800 px-1 text-gray-600 dark:text-gray-300 z-20">Loading Date</label>
              <input
                type="date"
                value={shipmentData.loadingDate}
                onChange={(e) => handleInputChange('loadingDate', e.target.value)}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2.5 text-base bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
              />
            </div>
            <div className="relative">
              <label className="absolute -top-2 left-3 text-sm bg-white dark:bg-gray-800 px-1 text-gray-600 dark:text-gray-300 z-20">Grade</label>
              <select
                value={shipmentData.grade}
                onChange={(e) => handleInputChange('grade', e.target.value)}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2.5 text-base bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
              >
                <option value="">Select Grade</option>
                {masterData.grades.map(g => (
                  <option key={g.id} value={g.id}>{`${g.grade} - ${g.name}`}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-5 gap-3 mb-4">
            <div className="relative col-span-2">
              <label className="absolute -top-2 left-3 text-sm bg-white dark:bg-gray-800 px-1 text-gray-600 dark:text-gray-300 z-20">Truck Number</label>
              <input
                type="text"
                value={shipmentData.truckNumber}
                onChange={(e) => handleInputChange('truckNumber', e.target.value)}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 p-3 text-base bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors font-mono"
                placeholder="ABC-123"
              />
            </div>
            <div className="relative col-span-2">
              <label className="absolute -top-2 left-3 text-sm bg-white dark:bg-gray-800 px-1 text-gray-600 dark:text-gray-300 z-20">Truck Type</label>
              <select
                value={shipmentData.truckType}
                onChange={(e) => handleInputChange('truckType', e.target.value)}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2.5 text-base bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
              >
                <option value="">Select Type</option>
                {masterData.truckTypes.map(t => (
                  <option key={t.id} value={t.id}>{t.type}</option>
                ))}
              </select>
            </div>
            <div className="relative col-span-1">
              <label className="absolute -top-2 left-3 text-sm bg-white dark:bg-gray-800 px-1 text-gray-600 dark:text-gray-300 z-20">Qty</label>
              <input
                type="number"
                value={shipmentData.palletQuantity}
                onChange={(e) => handleInputChange('palletQuantity', e.target.value)}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors text-center"
                placeholder="0"
                min="1"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 lg:grid-cols-12 gap-3 mb-4">
            <div className="relative col-span-2 lg:col-span-6">
              <label className="absolute -top-2 left-3 text-sm bg-white dark:bg-gray-800 px-1 text-gray-600 dark:text-gray-300 z-20">Dealer</label>
              <input
                type="text"
                value={shipmentData.dealer}
                onChange={(e) => handleInputChange('dealer', e.target.value)}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2.5 text-base bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                placeholder="Dealer name"
              />
            </div>
            <div className="relative col-span-1 lg:col-span-3">
              <label className="absolute -top-2 left-3 text-sm bg-white dark:bg-gray-800 px-1 text-gray-600 dark:text-gray-300 z-20">State</label>
              <select
                value={shipmentData.state}
                onChange={(e) => handleInputChange('state', e.target.value)}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2.5 text-base bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
              >
                <option value="">Select State</option>
                {masterData.states.map(s => (
                  <option key={s.id} value={s.id}>{s.state}</option>
                ))}
              </select>
            </div>
            <div className="relative col-span-3 lg:col-span-3">
              <label className="absolute -top-2 left-3 text-sm bg-white dark:bg-gray-800 px-1 text-gray-600 dark:text-gray-300 z-20">Address</label>
              <input
                type="text"
                value={shipmentData.address}
                onChange={(e) => handleInputChange('address', e.target.value)}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2.5 text-base bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                placeholder="Delivery address"
              />
            </div>
          </div>

          <div className="relative">
            <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500 z-10">Remarks</label>
            <input
              type="text"
              value={shipmentData.remarks}
              onChange={(e) => handleInputChange('remarks', e.target.value)}
              className="w-full rounded-lg border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
              placeholder="Brief additional notes..."
            />
          </div>
        </div>

        {/* Pallets Section */}
        {cards.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-20 h-20 mx-auto mb-4 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
              <span className="text-3xl">📦</span>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">No pallets yet</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">Add pallets to this shipment</p>
            <button
              onClick={() => addCard()}
              className="bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-600 text-white px-6 py-3 rounded-md font-medium transition-colors border border-green-600 dark:border-green-700"
            >
              + Add First Pallet
            </button>
          </div>
        ) : (
          <div className="grid gap-4 grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
            {cards.map((card) => (
              <PalletCard
                key={card.id}
                {...card}
                onDelete={deleteCard}
                onDuplicate={duplicateCard}
                onUpdate={handleCardUpdate}
                masterData={masterData}
              />
            ))}
          </div>
        )}

        {/* Add Pallet Button */}
        <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={() => addCard()}
            className="w-full bg-green-50 hover:bg-green-100 dark:bg-green-900/20 dark:hover:bg-green-800/30 text-green-700 dark:text-green-300 py-3 rounded-lg transition-colors font-medium border border-green-200 dark:border-green-700 border-dashed"
          >
            {cards.length > 0 ? '+ Add Another Pallet' : '+ Add First Pallet'}
          </button>
        </div>
        
        {/* Action Buttons */}
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 shadow-sm dark:shadow-none mt-6">
          <div className="flex flex-col sm:flex-row gap-3 sm:justify-end">
            <button
              onClick={handleDelete}
              disabled={loading}
              className="px-6 py-3 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-800/30 text-red-700 dark:text-red-300 rounded-lg transition-colors font-medium border border-red-200 dark:border-red-700 disabled:opacity-50 order-3 sm:order-1"
            >
              Delete
            </button>
            <button
              onClick={handleSave}
              disabled={loading}
              className="px-6 py-3 bg-gray-50 hover:bg-gray-100 dark:bg-gray-800/50 dark:hover:bg-gray-700/50 text-gray-700 dark:text-gray-300 rounded-lg transition-colors font-medium border border-gray-200 dark:border-gray-600 disabled:opacity-50 order-2"
            >
              Save Draft
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="px-6 py-3 bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-600 text-white rounded-lg transition-colors font-medium border border-green-600 dark:border-green-700 disabled:opacity-50 order-1 sm:order-3"
            >
              {(() => {
                if (loading) return 'Submitting...';
                const { shouldUpdate } = getShipmentType(shipmentId, currentDraftData);
                return shouldUpdate ? 'Update' : 'Submit';
              })()}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}