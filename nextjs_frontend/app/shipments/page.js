'use client';

import { useState, useEffect, createContext, useContext, useRef } from 'react';
import UniversalNavbar from '../components/UniversalNavbar';
import Link from 'next/link';

// API Configuration
const API_ENDPOINTS = {
  shipments: '/api/trace/shipments/',
  grades: '/api/trace/grades/',
  lines: '/api/trace/lines/',
  truckTypes: '/api/trace/truck-types/',
  flavours: '/api/trace/flavours/',
  states: '/api/trace/states/',
  checkGrade: '/api/trace/check-grade/',
};

// Toast Context
const ToastContext = createContext();

function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used within ToastProvider');
  return context;
}

function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const showToast = (message, type = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 space-y-2">
        {toasts.map(toast => (
          <div
            key={toast.id}
            className={`animate-slide-in px-4 py-3 rounded-lg shadow-lg flex items-center gap-2 text-white ${
              toast.type === 'success' ? 'bg-green-500' :
              toast.type === 'error' ? 'bg-red-500' :
              toast.type === 'warning' ? 'bg-amber-500' :
              'bg-blue-500'
            }`}
          >
            <span>{toast.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

// Utility functions
function formatDateDDMMYYYY(dateStr) {
  if (!dateStr) return "";
  const [year, month, day] = dateStr.split("-");
  return `${day}/${month}/${year}`;
}

function formatDateDDMMYY(dateStr) {
  if (!dateStr) return "";
  const [year, month, day] = dateStr.split("-");
  return `${day}${month}${year.slice(-2)}`;
}

function formatDateDDMMMYYYY(dateStr) {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const day = date.getDate().toString().padStart(2, '0');
  const month = months[date.getMonth()];
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
}

// Enhanced cache for master data with localStorage persistence
const masterDataCache = {
  data: null,
  timestamp: null,
  
  isValid: function() {
    return this.data && this.timestamp && (Date.now() - this.timestamp < 60 * 60 * 1000); // 1 hour
  },
  
  save: function() {
    if (this.data && this.timestamp) {
      try {
        localStorage.setItem('suqcd_master_data_cache', JSON.stringify({
          data: this.data,
          timestamp: this.timestamp
        }));
      } catch (e) {
        console.warn('Failed to save master data to localStorage:', e);
      }
    }
  },
  
  load: function() {
    try {
      const cached = localStorage.getItem('suqcd_master_data_cache');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed.data && parsed.timestamp && (Date.now() - parsed.timestamp < 60 * 60 * 1000)) {
          this.data = parsed.data;
          this.timestamp = parsed.timestamp;
          return true;
        }
      }
    } catch (e) {
      console.warn('Failed to load master data from localStorage:', e);
      localStorage.removeItem('suqcd_master_data_cache');
    }
    return false;
  },
  
  clear: function() {
    this.data = null;
    this.timestamp = null;
    localStorage.removeItem('suqcd_master_data_cache');
  }
};

// Custom hook for master data with caching
function useMasterData() {
  const [masterData, setMasterData] = useState({
    grades: [],
    lines: [],
    truckTypes: [],
    flavours: [],
    states: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadMasterData = async () => {
      try {
        // Check localStorage cache first
        if (masterDataCache.load() && masterDataCache.isValid()) {
          setMasterData(masterDataCache.data);
          setLoading(false);
          return;
        }

        if (typeof window !== 'undefined' && window.fetchFromAPIWithAuth) {
          const [gradesRes, linesRes, truckTypesRes, flavoursRes, statesRes] = await Promise.all([
            window.fetchFromAPIWithAuth(API_ENDPOINTS.grades),
            window.fetchFromAPIWithAuth(API_ENDPOINTS.lines),
            window.fetchFromAPIWithAuth(API_ENDPOINTS.truckTypes),
            window.fetchFromAPIWithAuth(API_ENDPOINTS.flavours),
            window.fetchFromAPIWithAuth(API_ENDPOINTS.states)
          ]);

          const normalize = (data) => Array.isArray(data) ? data : (data && Array.isArray(data.results) ? data.results : []);

          const normalizedGrades = normalize(gradesRes);
          const normalizedLines = normalize(linesRes);
          const normalizedTruckTypes = normalize(truckTypesRes);
          const normalizedFlavours = normalize(flavoursRes);
          const normalizedStates = normalize(statesRes);

          const processedData = {
            grades: normalizedGrades,
            lines: normalizedLines,
            truckTypes: normalizedTruckTypes,
            flavours: normalizedFlavours,
            states: normalizedStates,
            // Create lookup objects for direct access
            gradesById: normalizedGrades.reduce((acc, item) => { acc[item.id] = item; return acc; }, {}),
            linesById: normalizedLines.reduce((acc, item) => { acc[item.id] = item; return acc; }, {}),
            truckTypesById: normalizedTruckTypes.reduce((acc, item) => { acc[item.id] = item; return acc; }, {}),
            flavoursById: normalizedFlavours.reduce((acc, item) => { acc[item.id] = item; return acc; }, {}),
            statesById: normalizedStates.reduce((acc, item) => { acc[item.id] = item; return acc; }, {})
          };
          
          // Cache the data in memory and localStorage
          masterDataCache.data = processedData;
          masterDataCache.timestamp = Date.now();
          masterDataCache.save();
          
          setMasterData(processedData);
        }
      } catch (error) {
        console.error('Failed to load master data:', error);
        if (typeof window !== 'undefined' && window.showGlobalApiError) {
          window.showGlobalApiError('Failed to load master data');
        }
      } finally {
        setLoading(false);
      }
    };

    loadMasterData();
  }, []);

  return { masterData, loading };
}

// Reusable Datecode Component
function DatecodeDisplay({ batchNumber, line, productionDate, expiryDate, productionTime, masterData, className = '' }) {
  const expiryFormatted = formatDateDDMMYY(expiryDate);
  const productionFormatted = formatDateDDMMYY(productionDate);
  const lineDisplay = masterData.linesById?.[line]?.line || line || "??";
  const dateCode = `BB${expiryFormatted || "??"}${batchNumber || "??"}\n${productionFormatted || "??"}${lineDisplay}${productionTime || "??"}`;
  
  return (
    <pre className={`font-mono text-sm whitespace-pre-line ${className}`}>
      {dateCode}
    </pre>
  );
}

// Pallet Card Component
function PalletCard({ id, serial, onDelete, onDuplicate, focusOnRender, initialData = {}, onUpdate, masterData }) {
  const [flavour, setFlavour] = useState(initialData.flavour || "");
  const [grade, setGrade] = useState(initialData.grade || "");
  const [expiryDate, setExpiryDate] = useState(initialData.expiryDate || "");
  const [batchNumber, setBatchNumber] = useState(initialData.batchNumber || "");
  const [productionDate, setProductionDate] = useState(initialData.productionDate || "");
  const [line, setLine] = useState(initialData.line || "");
  const [productionTime, setProductionTime] = useState(initialData.productionTime || "");

  const cardRef = useRef(null);

  useEffect(() => {
    if (focusOnRender) {
      cardRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [focusOnRender]);

  // Auto-calculate expiry date when production date or flavour changes
  useEffect(() => {
    if (productionDate && flavour) {
      const flavourObj = masterData.flavoursById?.[parseInt(flavour)];
      if (flavourObj && typeof window !== 'undefined' && window.SUQCD_EXPIRY) {
        try {
          const bbDate = window.SUQCD_EXPIRY.computeBestBeforeDate(flavourObj, productionDate);
          setExpiryDate(bbDate);
        } catch (error) {
          console.error('Error calculating expiry:', error);
          // Fallback calculation - 6 months
          const date = new Date(productionDate);
          date.setMonth(date.getMonth() + 6);
          setExpiryDate(date.toISOString().split("T")[0]);
        }
      }
    }
  }, [productionDate, flavour, masterData.flavours]);

  // Auto-calculate grade based on production data
  useEffect(() => {
    if (flavour && productionDate && batchNumber && line && productionTime) {
      const time = productionTime && productionTime.length === 5 ? `${productionTime}:00` : productionTime;
      const params = new URLSearchParams({
        flavour_id: String(parseInt(flavour)),
        batch_number: batchNumber,
        date: productionDate,
        time: time
      });

      if (typeof window !== 'undefined' && window.fetchFromAPIWithAuth) {
        window.fetchFromAPIWithAuth(`${API_ENDPOINTS.checkGrade}?${params.toString()}`, {
          suppressGlobalError: true
        }).then(response => {
          if (response && response.grade) {
            setGrade(response.grade.id);
          } else {
            setGrade('');
          }
        }).catch((error) => {
          if (error.status === 404) {
            setGrade('');
          } else {
            setGrade('');
          }
        });
      }
    }
  }, [flavour, productionDate, batchNumber, line, productionTime]);

  useEffect(() => {
    if (onUpdate) {
      onUpdate(id, getCurrentCardData());
    }
  }, [flavour, grade, batchNumber, productionDate, line, productionTime, expiryDate]);

  const handleBatchChange = (e) => {
    let value = e.target.value.toUpperCase().replace(/O/g, "0");
    if (value.length > 10) value = value.slice(0, 10);
    setBatchNumber(value);
  };

  const getCurrentCardData = () => ({
    flavour,
    grade,
    expiryDate,
    batchNumber,
    productionDate,
    line,
    productionTime
  });

  const handleDuplicate = () => {
    onDuplicate(id, getCurrentCardData());
  };

  const isComplete = flavour && productionDate && batchNumber && line && productionTime;
  const selectedFlavour = masterData.flavoursById?.[parseInt(flavour)];
  const selectedGrade = masterData.gradesById?.[parseInt(grade)];

  return (
    <div
      ref={cardRef}
      className={`group relative rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-4 shadow-sm hover:shadow-md dark:shadow-none dark:hover:shadow-none transition-all duration-300 w-full border-l-4 ${
        isComplete ? 'border-l-green-500 dark:border-l-green-400' : 'border-l-amber-400 dark:border-l-amber-300'
      }`}
    >
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          {`${serial.toString().padStart(2, "0")} - ${selectedFlavour ? selectedFlavour.display_name : 'Select Flavour'}`}
        </h1>
        <div className="relative min-w-[120px]">
          <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500 z-10">Grade</label>
          <select
            value={grade}
            onChange={(e) => setGrade(e.target.value)}
            className="w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors font-bold text-center"
          >
            <option value="">Select Grade</option>
            {masterData.grades.map(g => (
              <option key={g.id} value={g.id}>{`${g.grade} - ${g.name}`}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-3">
        <div className="grid grid-cols-10 gap-3">
          <div className="relative col-span-4">
            <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500">Flavour</label>
            <select
              value={flavour}
              onChange={(e) => setFlavour(e.target.value)}
              className="w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
            >
              <option value="">Choose...</option>
              {masterData.flavours.map(f => (
                <option key={f.id} value={f.id}>{f.display_name}</option>
              ))}
            </select>
          </div>
          <div className="relative col-span-3">
            <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500">Expiry Date</label>
            <input
              type="text"
              value={formatDateDDMMYYYY(expiryDate)}
              readOnly
              className="w-full rounded-xl border border-gray-200 dark:border-gray-600 p-3 text-sm bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300"
            />
          </div>
          <div className="relative col-span-3">
            <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500">Batch</label>
            <input
              type="text"
              value={batchNumber}
              onChange={handleBatchChange}
              placeholder="KN01X"
              className="w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-base bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors font-mono"
            />
          </div>
        </div>

        <div className="grid grid-cols-5 gap-3">
          <div className="relative col-span-2">
            <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500">Production Date</label>
            <input
              type="date"
              value={productionDate}
              onChange={(e) => setProductionDate(e.target.value)}
              className="w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
            />
          </div>
          <div className="relative col-span-1">
            <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500">Line *</label>
            <select
              value={line}
              onChange={(e) => setLine(e.target.value)}
              className={`w-full rounded-xl border p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${
                line ? 'border-gray-300 dark:border-gray-600' : 'border-red-300 dark:border-red-600'
              }`}
            >
              <option value="">Select Line</option>
              {masterData.lines.map(l => (
                <option key={l.id} value={l.id}>{l.line}</option>
              ))}
            </select>
          </div>
          <div className="relative col-span-2">
            <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500">Production Time</label>
            <input
              type="time"
              value={productionTime}
              onChange={(e) => setProductionTime(e.target.value)}
              className="w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
            />
          </div>
        </div>
      </div>

      <div className="mt-4 p-3 rounded-xl bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-600 border border-gray-200 dark:border-gray-600">
        <h3 className="text-base font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide mb-2 text-center">Date Code Information</h3>
        <DatecodeDisplay
          batchNumber={batchNumber}
          line={line}
          productionDate={productionDate}
          expiryDate={expiryDate}
          productionTime={productionTime}
          masterData={masterData}
          className="text-base font-mono whitespace-pre-line text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-800 p-2 rounded-lg border text-center"
        />
      </div>

      <div className="flex gap-2 mt-4 pt-3 border-t border-gray-200 dark:border-gray-600">
        <button
          onClick={() => onDelete(id)}
          className="flex-1 px-3 py-2 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-800/30 text-red-700 dark:text-red-300 rounded-md transition-colors text-sm font-medium border border-red-200 dark:border-red-700"
        >
          Delete
        </button>
        <button
          onClick={handleDuplicate}
          className="flex-1 px-3 py-2 bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/20 dark:hover:bg-blue-800/30 text-blue-700 dark:text-blue-300 rounded-md transition-colors text-sm font-medium border border-blue-200 dark:border-blue-700"
        >
          Duplicate
        </button>
      </div>
    </div>
  );
}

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

// Shipment Editor Component (simplified version)
function ShipmentEditor({ shipmentId, onBack, masterData }) {
  const { showToast } = useToast();
  const [cards, setCards] = useState([]);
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

  const handleInputChange = (field, value) => {
    if (field === 'truckNumber') {
      value = value.toUpperCase().replace(/\s+/g, "-");
    }
    setShipmentData(prev => ({ ...prev, [field]: value }));
  };

  const addCard = () => {
    const newCard = {
      id: Date.now() + Math.random(),
      serial: cards.length + 1,
      focusOnRender: true,
      initialData: {}
    };
    setCards(prev => [...prev, newCard]);
  };

  const deleteCard = (id) => {
    setCards(prev => {
      const filtered = prev.filter(c => c.id !== id);
      return filtered.map((card, index) => ({
        ...card,
        serial: index + 1
      }));
    });
  };

  const duplicateCard = (id, cardData) => {
    const index = cards.findIndex(c => c.id === id);
    if (index > -1) {
      const newCard = {
        id: Date.now() + Math.random(),
        serial: cards.length + 1,
        focusOnRender: true,
        initialData: cardData
      };
      const updated = [...cards];
      updated.splice(index + 1, 0, newCard);
      const reindexed = updated.map((card, idx) => ({
        ...card,
        serial: idx + 1
      }));
      setCards(reindexed);
    }
  };

  const handleCardUpdate = (cardId, cardData) => {
    setCards(prev => prev.map(card => 
      card.id === cardId ? { ...card, initialData: cardData } : card
    ));
  };

  const handleSubmit = async () => {
    // Basic validation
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

    showToast('Shipment submission would happen here in full implementation', 'info');
  };

  const getTitle = () => {
    if (shipmentData.truckNumber && shipmentData.dealer) {
      return `Edit: ${shipmentData.truckNumber} - ${shipmentData.dealer}`;
    } else if (shipmentData.truckNumber) {
      return `Edit: ${shipmentData.truckNumber}`;
    } else {
      return 'New Shipment';
    }
  };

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
          
          {/* Basic Form Fields */}
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="relative">
              <label className="absolute -top-2 left-3 text-sm bg-white dark:bg-gray-800 px-1 text-gray-600 dark:text-gray-300 z-20">
                Loading Date
              </label>
              <input
                type="date"
                value={shipmentData.loadingDate}
                onChange={(e) => handleInputChange('loadingDate', e.target.value)}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2.5 text-base bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
              />
            </div>
            <div className="relative">
              <label className="absolute -top-2 left-3 text-sm bg-white dark:bg-gray-800 px-1 text-gray-600 dark:text-gray-300 z-20">
                Truck Number
              </label>
              <input
                type="text"
                value={shipmentData.truckNumber}
                onChange={(e) => handleInputChange('truckNumber', e.target.value)}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2.5 text-base bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                placeholder="ABC-123"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="relative">
              <label className="absolute -top-2 left-3 text-sm bg-white dark:bg-gray-800 px-1 text-gray-600 dark:text-gray-300 z-20">
                Dealer
              </label>
              <input
                type="text"
                value={shipmentData.dealer}
                onChange={(e) => handleInputChange('dealer', e.target.value)}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2.5 text-base bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                placeholder="Dealer name"
              />
            </div>
            <div className="relative">
              <label className="absolute -top-2 left-3 text-sm bg-white dark:bg-gray-800 px-1 text-gray-600 dark:text-gray-300 z-20">
                Address
              </label>
              <input
                type="text"
                value={shipmentData.address}
                onChange={(e) => handleInputChange('address', e.target.value)}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2.5 text-base bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                placeholder="Delivery address"
              />
            </div>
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
              onClick={addCard}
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
            onClick={addCard}
            className="w-full bg-green-50 hover:bg-green-100 dark:bg-green-900/20 dark:hover:bg-green-800/30 text-green-700 dark:text-green-300 py-3 rounded-lg transition-colors font-medium border border-green-200 dark:border-green-700 border-dashed"
          >
            {cards.length > 0 ? '+ Add Another Pallet' : '+ Add First Pallet'}
          </button>
        </div>
        
        {/* Action Buttons */}
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 shadow-sm dark:shadow-none mt-6">
          <div className="flex flex-col sm:flex-row gap-3 sm:justify-end">
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="px-6 py-3 bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-600 text-white rounded-lg transition-colors font-medium border border-green-600 dark:border-green-700 disabled:opacity-50"
            >
              {loading ? 'Submitting...' : 'Submit'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Shipment List Component
function ShipmentList({ onNewShipment, onEditShipment, onViewShipment, masterData }) {
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(false);

  // Mock data for demo
  useEffect(() => {
    setShipments([
      {
        id: 1,
        truck_number: "ABC-123",
        dealer: "Sample Dealer",
        loading_date: "2024-01-15",
        pallet_quantity: 24,
        grade: { name: "Premium", grade: "A" }
      }
    ]);
  }, []);

  const ShipmentItem = ({ shipment }) => (
    <div
      className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 shadow-sm hover:shadow-md dark:shadow-none dark:hover:shadow-none transition-all duration-200 cursor-pointer"
      onClick={() => onViewShipment(shipment.id)}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex-1">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-2">
            {`${shipment.truck_number} --> ${shipment.dealer}`}
          </h3>
          <div className="flex flex-wrap gap-2 sm:gap-4 text-sm text-gray-600 dark:text-gray-300">
            <span>{`Pallets: ${shipment.pallet_quantity}`}</span>
            <span>{`Grade: ${shipment.grade?.name || 'N/A'}`}</span>
          </div>
        </div>
        <div className="flex flex-row gap-2 sm:ml-4">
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
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Recent Shipments</h2>
          {shipments.length > 0 ? (
            <div className="space-y-3">
              {shipments.map(shipment => <ShipmentItem key={shipment.id} shipment={shipment} />)}
            </div>
          ) : (
            <div className="text-center py-12 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg">
              <span className="text-6xl mb-3 block">📦</span>
              <p className="text-gray-500 dark:text-gray-400">No shipments found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Main Shipments App Component
function ShipmentsApp() {
  const { masterData, loading } = useMasterData();
  const [currentView, setCurrentView] = useState('list');
  const [selectedShipmentId, setSelectedShipmentId] = useState(null);
  const [user, setUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);

  // Check authentication and authorization
  useEffect(() => {
    const checkAuth = async () => {
      try {
        if (typeof window !== 'undefined' && window.SUQCD_AUTH) {
          const isAuth = await window.SUQCD_AUTH.isAuthenticated();
          if (!isAuth) {
            window.location.href = '/login/';
            return;
          }

          const response = await window.SUQCD_AUTH.getCurrentUser();
          const userData = response.user;
          
          // Check if user has required permissions (Traceability or Manager)
          if (!userData.is_traceability && !userData.is_manager) {
            window.location.href = '/?error=403';
            return;
          }
          
          setUser(userData);
        }
      } catch (error) {
        console.error('Auth check failed:', error);
        window.location.href = '/login/';
        return;
      } finally {
        setAuthChecking(false);
      }
    };

    checkAuth();

    // Listen for logout events
    const handleLogout = () => {
      window.location.href = '/login/';
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('auth:logout', handleLogout);
      return () => window.removeEventListener('auth:logout', handleLogout);
    }
  }, []);

  // Handle URL hash routing
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.slice(1);
      let newView = 'list';
      let newShipmentId = null;
      
      if (hash === 'new') {
        newView = 'editor';
        newShipmentId = null;
      } else if (hash.startsWith('edit/')) {
        const id = hash.replace('edit/', '');
        newView = 'editor';
        newShipmentId = id;
      } else if (hash.startsWith('view/')) {
        const id = hash.replace('view/', '');
        newView = 'view';
        newShipmentId = id;
      }
      
      setCurrentView(newView);
      setSelectedShipmentId(newShipmentId);
    };

    handleHashChange();
    if (typeof window !== 'undefined') {
      window.addEventListener('hashchange', handleHashChange);
      return () => window.removeEventListener('hashchange', handleHashChange);
    }
  }, []);

  const handleNewShipment = () => {
    window.location.hash = '#new';
  };

  const handleEditShipment = (id) => {
    window.location.hash = `#edit/${id}`;
  };

  const handleViewShipment = (id) => {
    window.location.hash = `#view/${id}`;
  };

  const handleBack = () => {
    window.location.hash = '';
  };

  if (authChecking || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">
            {authChecking ? 'Checking permissions...' : 'Loading master data...'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Universal Navbar */}
      <UniversalNavbar user={user} showNavbar={true} />
      
      {/* Main content */}
      <div className="pt-4">
        {currentView === 'list' && (
          <ShipmentList 
            onNewShipment={handleNewShipment}
            onEditShipment={handleEditShipment}
            onViewShipment={handleViewShipment}
            masterData={masterData}
          />
        )}
        
        {currentView === 'editor' && (
          <ShipmentEditor 
            shipmentId={selectedShipmentId}
            onBack={handleBack}
            masterData={masterData}
          />
        )}
        
        {currentView === 'view' && (
          <div className="max-w-7xl mx-auto px-4 py-6">
            <div className="text-center py-16">
              <div className="w-20 h-20 mx-auto mb-4 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
                <span className="text-3xl">👁️</span>
              </div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-3">
                View Shipment - Coming Soon
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                The ViewShipment component will display detailed shipment information.
              </p>
              <button
                onClick={handleBack}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
              >
                Back to List
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ShipmentsPage() {
  return (
    <ToastProvider>
      <ShipmentsApp />
    </ToastProvider>
  );
}