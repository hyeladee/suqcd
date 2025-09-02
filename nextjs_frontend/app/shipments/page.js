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

// ViewShipment Component (complete React frontend version)
function ViewShipment({ shipmentId, onBack, masterData }) {
  const [shipment, setShipment] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadShipment = async () => {
      try {
        // Try local storage first
        const drafts = JSON.parse(localStorage.getItem('shipmentDrafts') || '[]');
        const localShipment = drafts.find(s => s.id === shipmentId);
        
        if (localShipment) {
          setShipment(localShipment);
          setLoading(false);
          return;
        }

        // Try API
        if (typeof window !== 'undefined' && window.fetchFromAPIWithAuth) {
          const res = await window.fetchFromAPIWithAuth(`${API_ENDPOINTS.shipments}${shipmentId}/`);
          setShipment(res);
          setLoading(false);
          return;
        }
      } catch (e) {
        // fall back to local
      }

      // Not found
      setShipment(null);
      setLoading(false);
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
        <div className="text-center">
          <p className="text-gray-600 dark:text-gray-400">Shipment not found</p>
          <button
            onClick={onBack}
            className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
          >
            Back to List
          </button>
        </div>
      </div>
    );
  }

  const pallets = shipment.pallets || shipment.cards || [];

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
              <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                {`${shipment.truck_number || shipment.truckNumber || 'No Truck'} - ${shipment.dealer || 'No Dealer'}`}
              </h1>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 shadow-sm dark:shadow-none mb-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Shipment Information</h2>
          
          {/* Row 1: Loading Date and Grade */}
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
          
          {/* Row 2: Truck Number, Truck Type, Quantity */}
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
                {masterData.truckTypesById?.[shipment.truck_type || shipment.truckType]?.type || '-'}
              </p>
            </div>
            <div className="col-span-1">
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">Quantity</p>
              <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 text-center">
                {shipment.pallet_quantity || shipment.palletQuantity || '-'}
              </p>
            </div>
          </div>
          
          {/* Row 3: Dealer, State, Address */}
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
          
          {/* Remarks section */}
          {shipment.remarks && (
            <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Remarks</p>
              <p className="text-sm text-gray-900 dark:text-gray-100 bg-gray-50 dark:bg-gray-700/50 rounded-md p-3">
                {shipment.remarks}
              </p>
            </div>
          )}
        </div>

        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 shadow-sm dark:shadow-none">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">{`Pallets (${pallets.length})`}</h2>
          {pallets.length > 0 ? (
            <div className="grid gap-4 grid-cols-1 lg:grid-cols-2">
              {pallets.map((p, idx) => (
                <div key={p.id || idx} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                      {masterData.flavoursById?.[p.flavour || p.initialData?.flavour]?.display_name || 'Unknown Flavour'}
                    </h3>
                    <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs">
                      {`Grade: ${masterData.gradesById?.[p.grade || p.initialData?.grade]?.grade || p.grade || p.initialData?.grade || '-'}`}
                    </span>
                  </div>
                  <div className="mt-3 p-3 rounded-lg bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-600 border border-gray-200 dark:border-gray-600">
                    <h4 className="text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide mb-2 text-center">Date Code Information</h4>
                    <DatecodeDisplay
                      batchNumber={p.batch_number || p.initialData?.batchNumber}
                      line={p.line || p.initialData?.line}
                      productionDate={p.prod_date || p.initialData?.productionDate}
                      expiryDate={p.bb_date || p.initialData?.expiryDate}
                      productionTime={(p.prod_time || p.initialData?.productionTime || '').toString().slice(0,5)}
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
                if (typeof shipmentId === 'number') {
                  try { 
                    if (typeof window !== 'undefined' && window.fetchFromAPIWithAuth) {
                      await window.fetchFromAPIWithAuth(`${API_ENDPOINTS.shipments}${shipmentId}/`, { method: 'DELETE' }); 
                      onBack(); 
                    }
                  } catch(e) {}
                } else {
                  const drafts = JSON.parse(localStorage.getItem('shipmentDrafts') || '[]');
                  const filtered = drafts.filter(d => d.id !== shipmentId);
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

// Utility function to detect shipment type (from React frontend)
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

// Shipment Editor Component (full React frontend version)
function ShipmentEditor({ shipmentId, onBack, masterData }) {
  const { showToast } = useToast();
  const [cards, setCards] = useState([]);
  const [currentDraftData, setCurrentDraftData] = useState(null); // Store current draft data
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
        setCurrentDraftData(localShipment); // Store the draft data
        setShipmentData({
          truckNumber: localShipment.truckNumber || "",
          loadingDate: localShipment.loadingDate || "",
          palletQuantity: localShipment.palletQuantity || "",
          grade: localShipment.grade || "",
          truckType: localShipment.truckType || "",
          dealer: localShipment.dealer || "",
          address: localShipment.address || localShipment.destination || "", // Handle both old and new field names
          state: localShipment.state || "",
          remarks: localShipment.remarks || ""
        });
        setCards(localShipment.cards || []);
        return;
      }

      // Try to load from API
      if (typeof window !== 'undefined' && window.fetchFromAPIWithAuth) {
        const response = await window.fetchFromAPIWithAuth(`${API_ENDPOINTS.shipments}${shipmentId}/`);
        setShipmentData({
          truckNumber: response.truck_number || '',
          loadingDate: response.loading_date || '',
          palletQuantity: response.pallet_quantity || '',
          grade: response.grade || '',
          truckType: response.truck_type || '',
          dealer: response.dealer || '',
          address: response.Address || response.destination || '', // Handle both Address and destination
          state: response.state || '',
          remarks: response.remarks || ''
        });

        // Convert API pallets to cards format
        const pallets = response.pallets || [];
        const convertedCards = pallets.map((pallet, index) => ({
          id: pallet.id || Date.now() + index,
          palletId: pallet.id, // Store the API pallet ID for updates
          serial: index + 1,
          initialData: {
            flavour: pallet.flavour,
            grade: pallet.grade,
            expiryDate: pallet.bb_date,
            batchNumber: pallet.batch_number,
            productionDate: pallet.prod_date,
            line: pallet.line,
            productionTime: pallet.prod_time?.slice(0, 5) // Remove seconds
          }
        }));
        setCards(convertedCards);
      }
    } catch (error) {
      console.error('Failed to load shipment:', error);
      showToast('Failed to load shipment data', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Auto-save to localStorage (drafts only) - reduced frequency
  useEffect(() => {
    const saveTimeout = setTimeout(() => {
      if (shipmentData.truckNumber || shipmentData.dealer || cards.length > 0) {
        saveShipmentDraft();
      }
    }, 5000); // Increased from 1000ms to 5000ms (5 seconds)

    return () => clearTimeout(saveTimeout);
  }, [shipmentData, cards]);

  const saveShipmentDraft = () => {
    try {
      const draftData = {
        id: shipmentId || `draft_${Date.now()}`,
        ...shipmentData,
        cards: cards,
        timestamp: Date.now(),
        originalShipmentId: currentDraftData?.originalShipmentId || (typeof shipmentId === 'number' ? shipmentId : null)
      };

      const drafts = JSON.parse(localStorage.getItem('shipmentDrafts') || '[]');
      const existingIndex = drafts.findIndex(d => d.id === draftData.id);
      
      if (existingIndex > -1) {
        drafts[existingIndex] = draftData;
      } else {
        drafts.push(draftData);
      }
      
      localStorage.setItem('shipmentDrafts', JSON.stringify(drafts));
      console.log('Draft saved:', draftData.id);
    } catch (error) {
      console.warn('Failed to save draft:', error);
    }
  };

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
    // Comprehensive validation
    if (!shipmentData.truckNumber.trim()) {
      showToast('Truck number is required', 'error');
      return;
    }
    
    if (!shipmentData.loadingDate) {
      showToast('Loading date is required', 'error');
      return;
    }

    if (!shipmentData.dealer.trim()) {
      showToast('Dealer is required', 'error');
      return;
    }

    if (cards.length === 0) {
      showToast('At least one pallet is required', 'error');
      return;
    }

    // Validate all cards are complete
    const incompleteCards = cards.filter((card, index) => {
      const data = card.initialData;
      return !data.flavour || !data.productionDate || !data.batchNumber || !data.line || !data.productionTime;
    });

    if (incompleteCards.length > 0) {
      showToast('All pallets must be completed before submission', 'error');
      return;
    }

    setLoading(true);
    
    try {
      const { isApiShipment, isDraft, originalShipmentId } = getShipmentType(shipmentId, currentDraftData);
      
      // Prepare payload
      const payload = {
        truck_number: shipmentData.truckNumber,
        loading_date: shipmentData.loadingDate,
        dealer: shipmentData.dealer,
        Address: shipmentData.address, // Note: Capital A to match API
        state: shipmentData.state,
        remarks: shipmentData.remarks,
        truck_type: shipmentData.truckType,
        grade: shipmentData.grade,
        pallets: cards.map(card => ({
          ...(card.palletId ? { id: card.palletId } : {}), // Include ID only for existing pallets
          flavour: parseInt(card.initialData.flavour),
          grade: parseInt(card.initialData.grade),
          bb_date: card.initialData.expiryDate,
          batch_number: card.initialData.batchNumber,
          prod_date: card.initialData.productionDate,
          line: parseInt(card.initialData.line),
          prod_time: card.initialData.productionTime ? `${card.initialData.productionTime}:00` : null
        }))
      };

      let submitted;
      
      if (typeof window !== 'undefined' && window.fetchFromAPIWithAuth) {
        if (isApiShipment) {
          // Update existing shipment with PUT
          submitted = await window.fetchFromAPIWithAuth(`${API_ENDPOINTS.shipments}${shipmentId}/`, { 
            method: 'PUT', 
            body: JSON.stringify(payload) 
          });
        } else if (isDraft && originalShipmentId) {
          // Update the original shipment (draft was created from existing shipment)
          submitted = await window.fetchFromAPIWithAuth(`${API_ENDPOINTS.shipments}${originalShipmentId}/`, { 
            method: 'PUT', 
            body: JSON.stringify(payload) 
          });
        } else {
          // Create new shipment with POST
          submitted = await window.fetchFromAPIWithAuth(API_ENDPOINTS.shipments, { 
            method: 'POST', 
            body: JSON.stringify(payload) 
          });
        }

        // Clean up draft if this was a draft submission
        if (isDraft) {
          const drafts = JSON.parse(localStorage.getItem('shipmentDrafts') || '[]');
          const filtered = drafts.filter(d => d.id !== shipmentId);
          localStorage.setItem('shipmentDrafts', JSON.stringify(filtered));
        }

        // Show success message and navigate back
        showToast(
          isApiShipment || (isDraft && originalShipmentId) 
            ? 'Shipment updated successfully' 
            : 'Shipment created successfully', 
          'success'
        );
        
        setTimeout(() => {
          onBack();
        }, 1000);
      }
    } catch (error) {
      console.error('Submission failed:', error);
      showToast(error.message || 'Failed to submit shipment', 'error');
    } finally {
      setLoading(false);
    }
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
        {/* Shipment Details Form - Exact React Frontend Layout */}
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 shadow-sm dark:shadow-none mb-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Shipment Details</h2>
          
          {/* Row 1: Loading Date and Grade (1/2 each) */}
          <div className="grid grid-cols-2 gap-3 mb-4">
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
                Grade
              </label>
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

          {/* Row 2: Truck Number, Truck Type, Quantity (2/5, 2/5, 1/5) */}
          <div className="grid grid-cols-5 gap-3 mb-4">
            <div className="relative col-span-2">
              <label className="absolute -top-2 left-3 text-sm bg-white dark:bg-gray-800 px-1 text-gray-600 dark:text-gray-300 z-20">
                Truck Number
              </label>
              <input
                type="text"
                value={shipmentData.truckNumber}
                onChange={(e) => handleInputChange('truckNumber', e.target.value)}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 p-3 text-base bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors font-mono"
                placeholder="ABC-123"
              />
            </div>
            <div className="relative col-span-2">
              <label className="absolute -top-2 left-3 text-sm bg-white dark:bg-gray-800 px-1 text-gray-600 dark:text-gray-300 z-20">
                Truck Type
              </label>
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
              <label className="absolute -top-2 left-3 text-sm bg-white dark:bg-gray-800 px-1 text-gray-600 dark:text-gray-300 z-20">
                Qty
              </label>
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

          {/* Row 3: Dealer, State, Address (keeping same proportions as before) */}
          <div className="grid grid-cols-3 lg:grid-cols-12 gap-3 mb-4">
            <div className="relative col-span-2 lg:col-span-6">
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
            <div className="relative col-span-1 lg:col-span-3">
              <label className="absolute -top-2 left-3 text-sm bg-white dark:bg-gray-800 px-1 text-gray-600 dark:text-gray-300 z-20">
                State
              </label>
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

          {/* Row 4: Remarks (full width as text input) */}
          <div className="relative">
            <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500 z-10">
              Remarks
            </label>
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

// Shipment List Component (full React frontend version)
function ShipmentList({ onNewShipment, onEditShipment, onViewShipment, masterData }) {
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
      if (typeof window !== 'undefined' && window.fetchFromAPIWithAuth) {
        const response = await window.fetchFromAPIWithAuth(`${API_ENDPOINTS.shipments}?page=${pageNum}`);
        
        if (pageNum === 1) {
          setShipments(response.results || []);
        } else {
          setShipments(prev => [...prev, ...(response.results || [])]);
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
          window.showGlobalApiSuccess('Shipment deleted');
        }
      }
    } catch (error) {
      if (typeof window !== 'undefined' && window.showGlobalApiError) {
        window.showGlobalApiError('Failed to delete shipment');
      }
    }
  };

  // Load drafts from localStorage
  const drafts = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('shipmentDrafts') || '[]') : [];

  const ShipmentItem = ({ shipment, type }) => {
    // Get sub-text information (exactly like React version)
    const palletQty = (shipment.pallets?.length ?? shipment.cards?.length) || shipment.pallet_quantity || shipment.palletQuantity || 0;
    
    // Access data directly using lookup objects (exactly like React version)
    const gradeDisplay = shipment.grade?.name || shipment.grade?.grade || 
                        masterData.gradesById?.[shipment.grade]?.name || 
                        masterData.gradesById?.[shipment.grade]?.grade || '-';
    const stateDisplay = shipment.state?.state || 
                        masterData.statesById?.[shipment.state]?.state || '-';
    const truckTypeDisplay = (shipment.truck_type?.type || shipment.truckType?.type) || 
                            masterData.truckTypesById?.[shipment.truck_type || shipment.truckType]?.type || 'Unknown';

    // Determine title based on type (exactly like React version)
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
              <span>{`Pallet: ${palletQty}`}</span>
              <span>{`Grade: ${gradeDisplay}`}</span>
              <span>{`State: ${stateDisplay}`}</span>
              <span className="hidden md:inline">{`Truck Type: ${truckTypeDisplay}`}</span>
              <span className="hidden md:inline">{`Address: ${shipment.Address || shipment.address || shipment.destination || '-'}`}</span>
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
                  window.location.reload();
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
        {/* Drafts Section */}
        {drafts.length > 0 && (
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Drafts ({drafts.length})</h2>
            <div className="space-y-3">
              {drafts.map(draft => <ShipmentItem key={draft.id} shipment={draft} type="draft" />)}
            </div>
          </div>
        )}

        {/* API Shipments Section */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">All Shipments</h2>
          {shipments.length > 0 ? (
            <div className="space-y-3">
              {shipments.map(shipment => <ShipmentItem key={shipment.id} shipment={shipment} type="api" />)}
              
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
            </div>
          ) : loading ? (
            <div className="text-center py-12 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
              <p className="text-gray-500 dark:text-gray-400">Loading shipments...</p>
            </div>
          ) : (
            <div className="text-center py-12 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg">
              <span className="text-6xl mb-3 block">📦</span>
              <p className="text-gray-500 dark:text-gray-400">No shipments found</p>
              <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">Create your first shipment to get started</p>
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
  const [stateRestored, setStateRestored] = useState(false);
  const [user, setUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);

  // Check authentication and authorization
  useEffect(() => {
    const checkAuth = async () => {
      try {
        // Wait for globals to be ready
        const waitForGlobals = () => {
          return new Promise((resolve) => {
            const checkGlobals = () => {
              if (typeof window !== 'undefined' && window.SUQCD_AUTH) {
                resolve();
              } else {
                setTimeout(checkGlobals, 50);
              }
            };
            checkGlobals();
          });
        };

        await waitForGlobals();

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

  // State restoration on mount (before hash handling)
  useEffect(() => {
    if (!stateRestored && typeof window !== 'undefined') {
      try {
        const savedState = JSON.parse(localStorage.getItem('shipmentsAppState') || 'null');
        if (savedState && savedState.url === window.location.hash) {
          setCurrentView(savedState.currentView);
          setSelectedShipmentId(savedState.selectedShipmentId);
          console.log('Restored app state from localStorage:', savedState);
        }
      } catch (error) {
        console.warn('Failed to restore app state:', error);
      }
      setStateRestored(true);
    }
  }, [stateRestored]);

  // Handle URL hash routing
  useEffect(() => {
    if (!stateRestored) return; // Wait for state restoration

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
      
      // Save state to localStorage
      const appState = {
        currentView: newView,
        selectedShipmentId: newShipmentId,
        url: window.location.hash
      };
      localStorage.setItem('shipmentsAppState', JSON.stringify(appState));
    };

    handleHashChange();
    if (typeof window !== 'undefined') {
      window.addEventListener('hashchange', handleHashChange);
      return () => window.removeEventListener('hashchange', handleHashChange);
    }
  }, [stateRestored]);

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
          <ViewShipment 
            shipmentId={selectedShipmentId}
            onBack={handleBack}
            masterData={masterData}
          />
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