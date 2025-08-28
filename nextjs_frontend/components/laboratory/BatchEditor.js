'use client';

import { useState, useEffect } from 'react';
import { useToast } from '../../contexts/ToastContext';
import { fetchFromAPIWithAuth } from '../../lib/api';
import HourlyAnalysisCard from './HourlyAnalysisCard';

const API_ENDPOINTS = {
  batches: '/api/lab/batches/',
  hourlyAnalysis: '/api/lab/hourly-analysis/',
};

export default function BatchEditor({ batchId, onBack, masterData }) {
  const { showToast } = useToast();
  const [cards, setCards] = useState([]);
  const [batchData, setBatchData] = useState({
    batchNumber: '',
    flavour: '',
    startDateTime: '',
    stopDateTime: '',
    controlTa: '',
    controlBrix: '',
    controlCo2: '',
    minTa: '',
    maxTa: '',
    minCo2: '',
    maxCo2: '',
    minBrix: '',
    maxBrix: ''
  });
  const [saving, setSaving] = useState(false);

  // Load batch data
  useEffect(() => {
    if (batchId) {
      loadBatch(batchId);
    }
  }, [batchId]);

  const loadBatch = async (id) => {
    try {
      const response = await fetchFromAPIWithAuth(`${API_ENDPOINTS.batches}${id}/`);
      setBatchData({
        batchNumber: response.batch_number || '',
        flavour: response.flavour || '',
        startDateTime: response.start_datetime ? new Date(response.start_datetime).toISOString().slice(0, 16) : '',
        stopDateTime: response.stop_datetime ? new Date(response.stop_datetime).toISOString().slice(0, 16) : '',
        controlTa: response.control_ta || '',
        controlBrix: response.control_brix || '',
        controlCo2: response.control_co2 || '',
        minTa: response.min_ta || '',
        maxTa: response.max_ta || '',
        minCo2: response.min_co2 || '',
        maxCo2: response.max_co2 || '',
        minBrix: response.min_brix || '',
        maxBrix: response.max_brix || ''
      });
      
      // Convert hourly analysis to cards
      const analysisCards = (response.hourly_analysis || []).map((analysis, index) => ({
        id: analysis.id || Date.now() + index,
        serial: index + 1,
        initialData: {
          co2: analysis.co2,
          tAcid: analysis.t_acid,
          brix: analysis.brix,
          grade: analysis.grade,
          bbDate: analysis.bb_date,
          prodDate: analysis.prod_date,
          line: analysis.line,
          prodTime: analysis.prod_time?.slice(0, 5) // Remove seconds
        }
      }));
      setCards(analysisCards);
    } catch (error) {
      console.error('Failed to load batch:', error);
      showToast('Failed to load batch', 'error');
    }
  };

  const handleInputChange = (field, value) => {
    setBatchData(prev => ({ ...prev, [field]: value }));
  };

  const handleBatchNumberChange = (e) => {
    let value = e.target.value.toUpperCase().replace(/O/g, "0");
    if (value.length > 10) value = value.slice(0, 10);
    handleInputChange('batchNumber', value);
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
    const flavourObj = masterData.flavours.find(f => f.id === parseInt(batchData.flavour));
    if (batchData.batchNumber && flavourObj) {
      return `${flavourObj.display_name} - ${batchData.batchNumber}`;
    } else if (batchData.batchNumber) {
      return batchData.batchNumber;
    } else if (flavourObj) {
      return flavourObj.display_name;
    } else {
      return "New Batch";
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // Validate required fields
      if (!batchData.batchNumber) {
        showToast('Batch number is required', 'error');
        setSaving(false);
        return;
      }
      if (!batchData.flavour) {
        showToast('Flavour is required', 'error');
        setSaving(false);
        return;
      }
      if (!batchData.startDateTime) {
        showToast('Start date and time is required', 'error');
        setSaving(false);
        return;
      }
      if (!batchData.minTa || !batchData.maxTa) {
        showToast('T.Acid min and max values are required', 'error');
        setSaving(false);
        return;
      }
      if (!batchData.minCo2 || !batchData.maxCo2) {
        showToast('CO₂ min and max values are required', 'error');
        setSaving(false);
        return;
      }

      const payload = {
        batch_number: batchData.batchNumber,
        flavour: parseInt(batchData.flavour),
        start_datetime: new Date(batchData.startDateTime).toISOString(),
        stop_datetime: batchData.stopDateTime ? new Date(batchData.stopDateTime).toISOString() : null,
        control_ta: parseFloat(batchData.controlTa) || null,
        control_brix: parseFloat(batchData.controlBrix) || null,
        control_co2: parseFloat(batchData.controlCo2) || null,
        min_ta: parseFloat(batchData.minTa),
        max_ta: parseFloat(batchData.maxTa),
        min_co2: parseFloat(batchData.minCo2),
        max_co2: parseFloat(batchData.maxCo2),
        min_brix: parseFloat(batchData.minBrix) || null,
        max_brix: parseFloat(batchData.maxBrix) || null,
        hourly_analysis: cards.map(card => ({
          ...(card.id && typeof card.id === 'number' && card.id > 1000000000 ? {} : { id: card.id }),
          co2: card.initialData.co2,
          t_acid: card.initialData.tAcid,
          brix: card.initialData.brix,
          grade: card.initialData.grade,
          bb_date: card.initialData.bbDate,
          prod_date: card.initialData.prodDate,
          line: card.initialData.line,
          prod_time: card.initialData.prodTime ? `${card.initialData.prodTime}:00` : null
        }))
      };

      const url = batchId ? `${API_ENDPOINTS.batches}${batchId}/` : API_ENDPOINTS.batches;
      const method = batchId ? 'PUT' : 'POST';
      
      const response = await fetchFromAPIWithAuth(url, {
        method,
        body: JSON.stringify(payload)
      });

      showToast('Batch saved successfully!', 'success');
      
      if (!batchId) {
        // Redirect to edit mode with the new ID
        window.location.hash = `#edit/${response.id}`;
      }
    } catch (error) {
      console.error('Failed to save batch:', error);
      showToast('Failed to save batch', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAll = async () => {
    if (window.confirm("Are you sure you want to delete this entire batch?")) {
      if (batchId) {
        try {
          await fetchFromAPIWithAuth(`${API_ENDPOINTS.batches}${batchId}/`, { method: 'DELETE' });
          showToast('Batch deleted', 'info');
        } catch (error) {
          showToast('Failed to delete batch', 'error');
        }
      }
      onBack();
    }
  };

  const flavourObj = masterData.flavours.find(f => f.id === parseInt(batchData.flavour));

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
                <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{getTitle()}</h1>
                <p className="text-gray-600 dark:text-gray-400 mt-1">
                  {`${cards.length} ${cards.length === 1 ? 'analysis' : 'analyses'} recorded`}
                </p>
              </div>
            </div>
            <button
              onClick={() => addCard()}
              className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-4 py-2 rounded-xl font-medium transition-all duration-200 flex items-center gap-2 shadow-lg hover:shadow-xl"
            >
              <span>+</span>
              <span className="hidden sm:inline">Add Analysis</span>
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Batch Details Form */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg mb-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Batch Information</h2>
          
          {/* Basic info row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div className="relative">
              <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500">Batch Number</label>
              <input
                type="text"
                value={batchData.batchNumber}
                onChange={handleBatchNumberChange}
                className="w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors font-mono"
                placeholder="B001"
              />
            </div>
            <div className="relative">
              <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500">Flavour</label>
              <select
                value={batchData.flavour}
                onChange={(e) => handleInputChange('flavour', e.target.value)}
                className="w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
              >
                <option value="">Choose...</option>
                {masterData.flavours.map(f => (
                  <option key={f.id} value={f.id}>{f.display_name}</option>
                ))}
              </select>
            </div>
            <div className="relative">
              <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500">Start Date & Time</label>
              <input
                type="datetime-local"
                value={batchData.startDateTime}
                onChange={(e) => handleInputChange('startDateTime', e.target.value)}
                className="w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
              />
            </div>
          </div>

          {/* Control values */}
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Control Values</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="relative">
                <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500">Control CO₂</label>
                <input
                  type="number"
                  step="0.01"
                  value={batchData.controlCo2}
                  onChange={(e) => handleInputChange('controlCo2', e.target.value)}
                  className="w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                />
              </div>
              <div className="relative">
                <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500">Control T.Acid</label>
                <input
                  type="number"
                  step="0.01"
                  value={batchData.controlTa}
                  onChange={(e) => handleInputChange('controlTa', e.target.value)}
                  className="w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                />
              </div>
              {flavourObj?.sugar && (
                <div className="relative">
                  <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500">Control Brix</label>
                  <input
                    type="number"
                    step="0.01"
                    value={batchData.controlBrix}
                    onChange={(e) => handleInputChange('controlBrix', e.target.value)}
                    className="w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Specification ranges */}
          <div>
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Specification Ranges</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* CO2 range */}
              <div className="space-y-2">
                <div className="text-xs text-gray-500">CO₂ Range</div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="relative">
                    <input
                      type="number"
                      step="0.01"
                      placeholder="Min"
                      value={batchData.minCo2}
                      onChange={(e) => handleInputChange('minCo2', e.target.value)}
                      className="w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                    />
                  </div>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.01"
                      placeholder="Max"
                      value={batchData.maxCo2}
                      onChange={(e) => handleInputChange('maxCo2', e.target.value)}
                      className="w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                    />
                  </div>
                </div>
              </div>
              {/* TA range */}
              <div className="space-y-2">
                <div className="text-xs text-gray-500">T.Acid Range</div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="relative">
                    <input
                      type="number"
                      step="0.01"
                      placeholder="Min"
                      value={batchData.minTa}
                      onChange={(e) => handleInputChange('minTa', e.target.value)}
                      className="w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                    />
                  </div>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.01"
                      placeholder="Max"
                      value={batchData.maxTa}
                      onChange={(e) => handleInputChange('maxTa', e.target.value)}
                      className="w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                    />
                  </div>
                </div>
              </div>
              {/* Brix range (if applicable) */}
              {flavourObj?.sugar && (
                <div className="space-y-2">
                  <div className="text-xs text-gray-500">Brix Range</div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="relative">
                      <input
                        type="number"
                        step="0.01"
                        placeholder="Min"
                        value={batchData.minBrix}
                        onChange={(e) => handleInputChange('minBrix', e.target.value)}
                        className="w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                      />
                    </div>
                    <div className="relative">
                      <input
                        type="number"
                        step="0.01"
                        placeholder="Max"
                        value={batchData.maxBrix}
                        onChange={(e) => handleInputChange('maxBrix', e.target.value)}
                        className="w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Hourly Analysis section */}
        {cards.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-20 h-20 mx-auto mb-4 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
              <span className="text-4xl">🧪</span>
            </div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">No analyses yet</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">Add hourly lab analyses to this batch</p>
            <button
              onClick={() => addCard()}
              className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-6 py-3 rounded-xl font-medium transition-all duration-200 inline-flex items-center gap-2 shadow-lg hover:shadow-xl"
            >
              <span>+</span>
              Add First Analysis
            </button>
          </div>
        ) : (
          <div className="grid gap-4 grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
            {cards.map((card) => (
              <HourlyAnalysisCard
                key={card.id}
                {...card}
                onDelete={deleteCard}
                onDuplicate={duplicateCard}
                onUpdate={handleCardUpdate}
                masterData={masterData}
                batchData={batchData}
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
              <span className="hidden sm:inline">Delete Batch</span>
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="bg-green-500 hover:bg-green-600 disabled:opacity-50 text-white px-6 py-3 rounded-xl font-medium transition-colors duration-200 flex items-center gap-2"
            >
              <span>{saving ? '⏳' : '💾'}</span>
              <span className="hidden sm:inline">{saving ? 'Saving...' : 'Save Batch'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}