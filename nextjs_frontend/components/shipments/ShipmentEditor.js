'use client';

import { useState, useEffect } from 'react';
import { useToast } from '../../contexts/ToastContext';
import { fetchFromAPI } from '../../lib/api';
import PalletCard from './PalletCard';

const API_ENDPOINTS = {
  shipments: '/api/trace/shipments/',
};

export default function ShipmentEditor({ shipmentId, onBack, masterData }) {
  const { showToast } = useToast();
  const [cards, setCards] = useState([]);
  const [shipmentData, setShipmentData] = useState({
    truckNumber: '',
    loadingDate: '',
    palletQuantity: '',
    grade: '',
    truckType: '',
    dealer: '',
    destination: '',
    state: '',
    remarks: ''
  });
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Load shipment data (supports local draft id or numeric API id)
  useEffect(() => {
    if (shipmentId !== null && shipmentId !== undefined) {
      loadShipment(shipmentId);
    }
  }, [shipmentId]);

  const loadShipment = async (id) => {
    try {
      const isNumeric = typeof id === 'number' || (typeof id === 'string' && !isNaN(parseInt(id)));
      if (!isNumeric) {
        // Load from local drafts
        if (typeof window !== 'undefined') {
          const drafts = JSON.parse(localStorage.getItem('shipmentDrafts') || '[]');
          const draft = drafts.find(d => d.id === id);
          if (draft) {
            setShipmentData({
              truckNumber: draft.truck_number || '',
              loadingDate: draft.loading_date || '',
              palletQuantity: draft.pallet_quantity || '',
              grade: draft.grade || '',
              truckType: draft.truck_type || '',
              dealer: draft.dealer || '',
              destination: draft.destination || '',
              state: draft.state || '',
              remarks: draft.remarks || ''
            });
            const palletCards = (draft.pallets || []).map((pallet, index) => ({
              id: pallet.id || Date.now() + index,
              serial: index + 1,
              initialData: {
                flavour: pallet.flavour,
                grade: pallet.grade,
                expiryDate: pallet.bb_date,
                batchNumber: pallet.batch_number,
                productionDate: pallet.prod_date,
                line: pallet.line,
                productionTime: pallet.prod_time ? String(pallet.prod_time).slice(0,5) : ''
              }
            }));
            setCards(palletCards);
            return;
          }
        }
      }

      // Load from API
      const response = await fetchFromAPI(`${API_ENDPOINTS.shipments}${id}/`);
      setShipmentData({
        truckNumber: response.truck_number || '',
        loadingDate: response.loading_date || '',
        palletQuantity: response.pallet_quantity || '',
        grade: response.grade || '',
        truckType: response.truck_type || '',
        dealer: response.dealer || '',
        destination: response.destination || '',
        state: response.state || '',
        remarks: response.remarks || ''
      });
      const palletCards = (response.pallets || []).map((pallet, index) => ({
        id: pallet.id || Date.now() + index,
        serial: index + 1,
        initialData: {
          flavour: pallet.flavour,
          grade: pallet.grade,
          expiryDate: pallet.bb_date,
          batchNumber: pallet.batch_number,
          productionDate: pallet.prod_date,
          line: pallet.line,
          productionTime: pallet.prod_time ? String(pallet.prod_time).slice(0,5) : ''
        }
      }));
      setCards(palletCards);
    } catch (error) {
      console.error('Failed to load shipment:', error);
      showToast('Failed to load shipment', 'error');
    }
  };

  const handleInputChange = (field, value) => {
    setShipmentData(prev => ({ ...prev, [field]: value }));
  };

  const handleTruckNumberChange = (e) => {
    let value = e.target.value.toUpperCase().replace(/\s+/g, "-");
    handleInputChange('truckNumber', value);
  };

  const handleCardUpdate = (cardId, cardData) => {
    setCards(prev => prev.map(card => 
      card.id === cardId ? { ...card, initialData: cardData } : card
    ));
  };

  const addCard = (insertIndex = cards.length, initialData = {}) => {
    const newCard = {
      id: Date.now() + Math.random(),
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

  const getTitle = () => {
    if (shipmentData.truckNumber && shipmentData.dealer) {
      return `${shipmentData.truckNumber} - ${shipmentData.dealer}`;
    } else if (shipmentData.truckNumber) {
      return shipmentData.truckNumber;
    } else if (shipmentData.dealer) {
      return shipmentData.dealer;
    } else {
      return "New Shipment";
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (typeof window !== 'undefined') {
        // Save to localStorage drafts and return to list
        const draft = {
          id: shipmentId || `draft_${Date.now()}`,
          truck_number: shipmentData.truckNumber,
          loading_date: shipmentData.loadingDate,
          pallet_quantity: parseInt(shipmentData.palletQuantity) || 0,
          grade: shipmentData.grade ? parseInt(shipmentData.grade) : null,
          truck_type: shipmentData.truckType ? parseInt(shipmentData.truckType) : null,
          dealer: shipmentData.dealer,
          destination: shipmentData.destination,
          state: shipmentData.state,
          remarks: shipmentData.remarks,
          pallets: cards.map(card => ({
            id: card.id,
            flavour: card.initialData.flavour,
            grade: card.initialData.grade,
            bb_date: card.initialData.expiryDate,
            batch_number: card.initialData.batchNumber,
            prod_date: card.initialData.productionDate,
            line: card.initialData.line,
            prod_time: card.initialData.productionTime ? `${card.initialData.productionTime}:00` : null
          })),
          status: 'draft',
          updated_at: new Date().toISOString()
        };
        const drafts = JSON.parse(localStorage.getItem('shipmentDrafts') || '[]');
        const idx = drafts.findIndex(d => d.id === draft.id);
        if (idx >= 0) drafts[idx] = draft; else drafts.unshift(draft);
        localStorage.setItem('shipmentDrafts', JSON.stringify(drafts));
      }
      showToast('Saved to drafts', 'success');
      onBack();
    } catch (error) {
      console.error('Failed to save draft:', error);
      showToast('Failed to save draft', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async () => {
    // Basic checks
    if (!shipmentData.truckNumber || !shipmentData.dealer) {
      showToast('Truck number and dealer are required', 'warning');
      return;
    }
    const palletQty = parseInt(shipmentData.palletQuantity) || 0;
    if (palletQty <= 0) {
      showToast('Pallet quantity must be a positive number', 'warning');
      return;
    }
    if (cards.length !== palletQty) {
      showToast(`Pallet count (${cards.length}) must match pallet quantity (${palletQty})`, 'warning');
      return;
    }

    // Completeness check
    for (let i = 0; i < cards.length; i++) {
      const c = cards[i].initialData || {};
      if (!c.flavour || !c.productionDate || !c.batchNumber || !c.line || !c.productionTime || !c.grade) {
        showToast(`Pallet #${i + 1} is incomplete`, 'warning');
        return;
      }
    }

    // Grade rule: if shipment grade is 'M', all pallets must be 'M'
    const shipmentGradeObj = masterData.grades.find(g => g.id === parseInt(shipmentData.grade));
    if (shipmentGradeObj && shipmentGradeObj.grade === 'M') {
      const nonMIndex = cards.findIndex(card => {
        const g = masterData.grades.find(x => x.id === parseInt(card.initialData.grade));
        return !g || g.grade !== 'M';
      });
      if (nonMIndex !== -1) {
        showToast(`Shipment grade is 'M', but pallet #${nonMIndex + 1} is not 'M'`, 'warning');
        return;
      }
    }

    setSubmitting(true);
    try {
      const payload = {
        truck_number: shipmentData.truckNumber,
        loading_date: shipmentData.loadingDate,
        pallet_quantity: parseInt(shipmentData.palletQuantity) || 0,
        grade: shipmentData.grade ? parseInt(shipmentData.grade) : null,
        truck_type: shipmentData.truckType ? parseInt(shipmentData.truckType) : null,
        dealer: shipmentData.dealer,
        destination: shipmentData.destination,
        state: shipmentData.state,
        remarks: shipmentData.remarks,
        pallets: cards.map(card => ({
          ...(card.id && typeof card.id === 'number' && card.id > 1000000000 ? {} : { id: card.id }),
          flavour: card.initialData.flavour,
          grade: card.initialData.grade,
          bb_date: card.initialData.expiryDate,
          batch_number: card.initialData.batchNumber,
          prod_date: card.initialData.productionDate,
          line: card.initialData.line,
          prod_time: card.initialData.productionTime ? `${card.initialData.productionTime}:00` : null
        }))
      };
      const url = shipmentId ? `${API_ENDPOINTS.shipments}${shipmentId}/` : API_ENDPOINTS.shipments;
      const method = shipmentId ? 'PUT' : 'POST';
      await fetchFromAPI(url, { method, body: JSON.stringify(payload) });
      showToast('Shipment submitted successfully!', 'success');
      // Remove related draft if any
      if (typeof window !== 'undefined') {
        const drafts = JSON.parse(localStorage.getItem('shipmentDrafts') || '[]');
        const filtered = drafts.filter(d => d.truck_number !== shipmentData.truckNumber || d.loading_date !== shipmentData.loadingDate);
        localStorage.setItem('shipmentDrafts', JSON.stringify(filtered));
      }
      onBack();
    } catch (error) {
      console.error('Failed to submit shipment:', error);
      showToast('Failed to submit shipment', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteAll = async () => {
    if (window.confirm("Are you sure you want to delete this entire shipment?")) {
      if (shipmentId) {
        try {
          await fetchFromAPI(`${API_ENDPOINTS.shipments}${shipmentId}/`, { method: 'DELETE' });
          showToast('Shipment deleted', 'info');
        } catch (error) {
          showToast('Failed to delete shipment', 'error');
        }
      }
      onBack();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-gray-200 dark:from-gray-900 dark:via-gray-800 dark:to-gray-700">
      {/* Header */}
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
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">{getTitle()}</h1>
              </div>
            </div>
            <button
              onClick={() => addCard()}
              className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-4 py-2 rounded-xl font-medium transition-all duration-200 flex items-center gap-2 shadow-lg hover:shadow-xl"
            >
              <span>+</span>
              <span className="hidden sm:inline">Add Pallet</span>
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Shipment Details Form */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg mb-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Shipment Details</h2>
          
          {/* First row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div className="relative">
              <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500">Truck Number</label>
              <input
                type="text"
                value={shipmentData.truckNumber}
                onChange={handleTruckNumberChange}
                className="w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors font-mono"
                placeholder="ABC-123"
              />
            </div>
            <div className="relative">
              <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500">Loading Date</label>
              <input
                type="date"
                value={shipmentData.loadingDate}
                onChange={(e) => handleInputChange('loadingDate', e.target.value)}
                className="w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
              />
            </div>
            <div className="relative">
              <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500">Pallet Quantity</label>
              <input
                type="number"
                value={shipmentData.palletQuantity}
                onChange={(e) => handleInputChange('palletQuantity', e.target.value)}
                className="w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                min="1"
              />
            </div>
          </div>

          {/* Second row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div className="relative">
              <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500">Grade</label>
              <select
                value={shipmentData.grade}
                onChange={(e) => handleInputChange('grade', e.target.value)}
                className="w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
              >
                <option value="">Select Grade</option>
                {masterData.grades.map(g => (
                  <option key={g.id} value={g.id}>{g.grade}</option>
                ))}
              </select>
            </div>
            <div className="relative">
              <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500">Truck Type</label>
              <select
                value={shipmentData.truckType}
                onChange={(e) => handleInputChange('truckType', e.target.value)}
                className="w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
              >
                <option value="">Select Type</option>
                {masterData.truckTypes.map(t => (
                  <option key={t.id} value={t.id}>{t.type}</option>
                ))}
              </select>
            </div>
            <div className="relative">
              <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500">Dealer</label>
              <input
                type="text"
                value={shipmentData.dealer}
                onChange={(e) => handleInputChange('dealer', e.target.value)}
                className="w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
              />
            </div>
          </div>

          {/* Third row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div className="relative">
              <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500">Destination</label>
              <input
                type="text"
                value={shipmentData.destination}
                onChange={(e) => handleInputChange('destination', e.target.value)}
                className="w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
              />
            </div>
            <div className="relative">
              <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500">State</label>
              <select
                value={shipmentData.state}
                onChange={(e) => handleInputChange('state', e.target.value)}
                className="w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
              >
                <option value="">Select State</option>
                {masterData.states.map(state => (
                  <option key={state.id} value={state.id}>{state.state}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Remarks */}
          <div className="relative">
            <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500">Remarks</label>
            <textarea
              value={shipmentData.remarks}
              onChange={(e) => handleInputChange('remarks', e.target.value)}
              rows={3}
              className="w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors resize-none"
              placeholder="Additional notes..."
            />
          </div>
        </div>

        {/* Pallets section */}
        {cards.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-20 h-20 mx-auto mb-4 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
              <span className="text-4xl">📦</span>
            </div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">No pallets yet</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">Add pallets to this shipment</p>
            <button
              onClick={() => addCard()}
              className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-6 py-3 rounded-xl font-medium transition-all duration-200 inline-flex items-center gap-2 shadow-lg hover:shadow-xl"
            >
              <span>+</span>
              Add First Pallet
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

        {/* Action buttons */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg mt-6">
          <div className="flex flex-wrap gap-4 justify-end">
            <button
              onClick={handleDeleteAll}
              className="bg-red-500 hover:bg-red-600 text-white px-6 py-3 rounded-xl font-medium transition-colors duration-200 flex items-center gap-2"
            >
              <span>🗑️</span>
              <span className="hidden sm:inline">Delete Shipment</span>
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="bg-gray-500 hover:bg-gray-600 disabled:opacity-50 text-white px-6 py-3 rounded-xl font-medium transition-colors duration-200 flex items-center gap-2"
            >
              <span>{saving ? '⏳' : '💾'}</span>
              <span className="hidden sm:inline">{saving ? 'Saving...' : 'Save'}</span>
            </button>
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="bg-green-500 hover:bg-green-600 disabled:opacity-50 text-white px-6 py-3 rounded-xl font-medium transition-colors duration-200 flex items-center gap-2"
            >
              <span>{submitting ? '⏳' : '📤'}</span>
              <span className="hidden sm:inline">{submitting ? 'Submitting...' : 'Submit'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}