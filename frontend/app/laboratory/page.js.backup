'use client';

import { useState, useEffect, createContext, useContext, useRef } from 'react';
import UniversalNavbar from '../components/UniversalNavbar';

// API Configuration
const API_ENDPOINTS = {
  batches: '/api/lab/batches/',
  hourlyAnalysis: '/api/lab/hourly-analysis/',
  flavours: '/api/trace/flavours/',
  lines: '/api/trace/lines/',
  grades: '/api/trace/grades/',
  checkExpiry: '/api/trace/check-expiry/',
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
      <div className="fixed top-20 right-4 z-[9999] space-y-2">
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

// ViewBatch Component
function ViewBatch({ batchId, onBack, masterData }) {
  const [batch, setBatch] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadBatch = async () => {
      try {
        // Try local storage first
        const drafts = JSON.parse(localStorage.getItem('batchDrafts') || '[]');
        const localBatch = drafts.find(b => b.id === batchId);
        
        if (localBatch) {
          setBatch(localBatch);
          setLoading(false);
          return;
        }

        // Try API
        if (typeof window !== 'undefined' && window.fetchFromAPIWithAuth) {
          const res = await window.fetchFromAPIWithAuth(`${API_ENDPOINTS.batches}${batchId}/`);
          setBatch(res);
          setLoading(false);
          return;
        }
      } catch (e) {
        // Not found
      }

      setBatch(null);
      setLoading(false);
    };

    loadBatch();
  }, [batchId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading batch...</p>
        </div>
      </div>
    );
  }

  if (!batch) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-gray-600 dark:text-gray-400">Batch not found</p>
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

  const hourlyAnalysis = batch.hourly_analysis || [];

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
                {`${masterData.flavoursById?.[batch.flavour]?.display_name || 'Unknown'} - ${batch.batch_number || 'No Batch Number'}`}
              </h1>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 shadow-sm dark:shadow-none mb-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Batch Information</h2>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Flavour</p>
                <p className="text-sm font-semibold">
                  {masterData.flavoursById?.[batch.flavour]?.display_name || batch.flavour || '-'}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Batch Number</p>
                <p className="text-sm font-semibold">{batch.batch_number || '-'}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Start Time</p>
                <p className="text-sm font-semibold">
                  {batch.start_datetime ? new Date(batch.start_datetime).toLocaleString('en-GB', { 
                    day: '2-digit', month: 'short', year: 'numeric', 
                    hour: '2-digit', minute: '2-digit', hour12: false 
                  }) : '-'}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Stop Time</p>
                <p className="text-sm font-semibold">
                  {batch.stop_datetime ? new Date(batch.stop_datetime).toLocaleString('en-GB', { 
                    day: '2-digit', month: 'short', year: 'numeric', 
                    hour: '2-digit', minute: '2-digit', hour12: false 
                  }) : '-'}
                </p>
              </div>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Target Control Values</p>
              <div className="flex flex-wrap gap-6 text-sm font-semibold text-gray-900 dark:text-gray-100">
                <span>{`TA: ${batch.control_ta || '-'}`}</span>
                <span>{`CO₂: ${batch.control_co2 || '-'}`}</span>
                {batch.control_brix && <span>{`Brix: ${batch.control_brix}`}</span>}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 shadow-sm dark:shadow-none">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
            {`Hourly Analysis (${hourlyAnalysis.length})`}
          </h2>
          {hourlyAnalysis.length > 0 ? (
            <div className="grid gap-4 grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
              {hourlyAnalysis.map((analysis, idx) => {
                const selectedGrade = masterData.gradesById?.[analysis.grade];
                const isComplete = analysis.prod_date && analysis.prod_time && analysis.co2 && analysis.t_acid && analysis.line && analysis.grade;
                
                const bbFormatted = formatDateDDMMYY(analysis.bb_date);
                const prodFormatted = formatDateDDMMYY(analysis.prod_date);
                const lineCode = masterData.linesById?.[analysis.line]?.line || '?';
                const dateCode = `BB${bbFormatted || "??"}${batch.batch_number || "??"}\n${prodFormatted || "??"}${lineCode}${analysis.prod_time ? analysis.prod_time.slice(0, 5) : "??"}`;
                
                return (
                  <div
                    key={analysis.id || idx}
                    className={`rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-4 shadow-sm hover:shadow-md dark:shadow-none dark:hover:shadow-none transition-all duration-300 border-l-4 ${
                      isComplete ? 'border-l-green-500 dark:border-l-green-400' : 'border-l-amber-400 dark:border-l-amber-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <h1 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                        {(analysis.prod_time && analysis.prod_date) ? 
                          `${analysis.prod_time.slice(0, 5)} ${formatDateDDMMMYYYY(analysis.prod_date)}` : 
                          analysis.prod_date ? formatDateDDMMMYYYY(analysis.prod_date) : 'No Date'
                        }
                      </h1>
                      {selectedGrade && (
                        <div className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-lg">
                          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                            {`${selectedGrade.grade} - ${selectedGrade.name}`}
                          </span>
                        </div>
                      )}
                    </div>
                    
                    <div className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                      <div className="flex flex-wrap gap-4">
                        <span>{`CO₂: ${analysis.co2 || '-'}`}</span>
                        <span>{`TA: ${analysis.t_acid || '-'}`}</span>
                        {analysis.brix && <span>{`Brix: ${analysis.brix}`}</span>}
                        <span>{`Line: ${masterData.linesById?.[analysis.line]?.line || analysis.line || '-'}`}</span>
                      </div>
                    </div>
                    
                    <div className="mt-4 p-3 rounded-xl bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-600 border border-gray-200 dark:border-gray-600">
                      <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide mb-2 text-center">Date Code Information</h3>
                      <pre className="text-sm font-mono whitespace-pre-line text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-800 p-2 rounded-lg border text-center">
                        {dateCode}
                      </pre>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-gray-500 dark:text-gray-400 text-center py-8">No hourly analysis data in this batch</p>
          )}
        </div>
        
        {/* Action Buttons */}
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 shadow-sm dark:shadow-none mt-6">
          <div className="flex flex-col sm:flex-row gap-3 sm:justify-end">
            <button
              onClick={async () => {
                if (!window.confirm('Delete this batch?')) return;
                if (typeof batchId === 'number') {
                  try { 
                    if (typeof window !== 'undefined' && window.fetchFromAPIWithAuth) {
                      await window.fetchFromAPIWithAuth(`${API_ENDPOINTS.batches}${batchId}/`, { method: 'DELETE' }); 
                      onBack(); 
                    }
                  } catch(e) {}
                } else {
                  const drafts = JSON.parse(localStorage.getItem('batchDrafts') || '[]');
                  const filtered = drafts.filter(d => d.id !== batchId);
                  localStorage.setItem('batchDrafts', JSON.stringify(filtered));
                  onBack();
                }
              }}
              className="px-4 py-2.5 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-800/30 text-red-700 dark:text-red-300 rounded-lg transition-colors text-sm font-medium border border-red-200 dark:border-red-700 order-1"
            >
              Delete
            </button>
            <button
              onClick={() => window.location.hash = `#edit/${batch.id || batchId}`}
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
        localStorage.setItem('suqcd_lab_master_data_cache', JSON.stringify({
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
      const cached = localStorage.getItem('suqcd_lab_master_data_cache');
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
      localStorage.removeItem('suqcd_lab_master_data_cache');
    }
    return false;
  },
  
  clear: function() {
    this.data = null;
    this.timestamp = null;
    localStorage.removeItem('suqcd_lab_master_data_cache');
  }
};

// Custom hook for master data with caching
function useMasterData() {
  const [masterData, setMasterData] = useState({
    grades: [],
    lines: [],
    flavours: []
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
          const [gradesRes, linesRes, flavoursRes] = await Promise.all([
            window.fetchFromAPIWithAuth(API_ENDPOINTS.grades),
            window.fetchFromAPIWithAuth(API_ENDPOINTS.lines),
            window.fetchFromAPIWithAuth(API_ENDPOINTS.flavours)
          ]);

          const normalize = (data) => Array.isArray(data) ? data : (data && Array.isArray(data.results) ? data.results : []);

          const normalizedGrades = normalize(gradesRes);
          const normalizedLines = normalize(linesRes);
          const normalizedFlavours = normalize(flavoursRes);

          const processedData = {
            grades: normalizedGrades,
            lines: normalizedLines,
            flavours: normalizedFlavours,
            // Create lookup objects for direct access
            gradesById: normalizedGrades.reduce((acc, item) => { acc[item.id] = item; return acc; }, {}),
            linesById: normalizedLines.reduce((acc, item) => { acc[item.id] = item; return acc; }, {}),
            flavoursById: normalizedFlavours.reduce((acc, item) => { acc[item.id] = item; return acc; }, {})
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

// Utility function to detect batch type
function getBatchType(batchId, draftData = null) {
  if (!batchId) return { isNew: true, isApiBatch: false, isDraft: false, originalBatchId: null };
  
  const isApiBatch = !isNaN(parseInt(batchId)) && !batchId.toString().startsWith('draft_');
  const isDraft = batchId.toString().startsWith('draft_');
  
  // For drafts, check if they're editing an existing batch
  let originalBatchId = null;
  if (isDraft && draftData) {
    originalBatchId = draftData.originalBatchId || null;
  }
  
  return { 
    isNew: false, 
    isApiBatch, 
    isDraft, 
    originalBatchId,
    shouldUpdate: isApiBatch || (isDraft && originalBatchId)
  };
}

// Hourly Analysis Card Component
function HourlyAnalysisCard({ id, serial, onDelete, onDuplicate, focusOnRender, initialData = {}, onUpdate, masterData, batchFlavour, batchRanges, batchNumber }) {
  const [prodDate, setProdDate] = useState(initialData.prod_date || "");
  const [prodTime, setProdTime] = useState(initialData.prod_time || "");
  const [co2, setCo2] = useState(initialData.co2 || "");
  const [tAcid, setTAcid] = useState(initialData.t_acid || "");
  const [brix, setBrix] = useState(initialData.brix || "");
  const [line, setLine] = useState(initialData.line || "");
  const [grade, setGrade] = useState(initialData.grade || "");
  const [gradeOverridden, setGradeOverridden] = useState(false);

  const cardRef = useRef(null);

  useEffect(() => {
    if (focusOnRender) {
      cardRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [focusOnRender]);

  // Auto-calculate best before date when production date changes
  const [bbDate, setBbDate] = useState(initialData.bb_date || '');
  useEffect(() => {
    if (prodDate && batchFlavour && typeof window !== 'undefined' && window.SUQCD_EXPIRY) {
      try {
        const computed = window.SUQCD_EXPIRY.computeBestBeforeDate(batchFlavour, prodDate);
        setBbDate(computed);
      } catch (error) {
        console.error('Error calculating BB date:', error);
        // Fallback calculation - 6 months
        const date = new Date(prodDate);
        date.setMonth(date.getMonth() + 6);
        setBbDate(date.toISOString().split("T")[0]);
      }
    }
  }, [prodDate, batchFlavour]);

  // Auto-calculate grade based on batch ranges and measured values
  useEffect(() => {
    if (co2 && tAcid && batchRanges && !gradeOverridden) {
      const co2Val = parseFloat(co2);
      const taVal = parseFloat(tAcid);
      const brixVal = brix ? parseFloat(brix) : null;

      // Check if values are within spec ranges
      const co2InRange = co2Val >= batchRanges.min_co2 && co2Val <= batchRanges.max_co2;
      const taInRange = taVal >= batchRanges.min_ta && taVal <= batchRanges.max_ta;
      let brixInRange = true;
      
      if (batchFlavour?.sugar && batchRanges.min_brix !== null && batchRanges.max_brix !== null) {
        brixInRange = brixVal >= batchRanges.min_brix && brixVal <= batchRanges.max_brix;
      }

      // Calculate and set grade only if not overridden
      const gradeM = masterData.grades.find(g => g.grade === 'M');
      const gradeO = masterData.grades.find(g => g.grade === 'O');
      const gradeN = masterData.grades.find(g => g.grade === 'N');

      if (co2InRange && taInRange && brixInRange) {
        setGrade(gradeM?.id || '');
      } else if (!isNaN(co2Val) && !isNaN(taVal)) {
        setGrade(gradeO?.id || '');
      } else {
        setGrade(gradeN?.id || '');
      }
    }
  }, [co2, tAcid, brix, batchRanges, masterData.grades, batchFlavour?.sugar, gradeOverridden]);

  // Reset override flag when spec values change to resume auto-calculation
  useEffect(() => {
    if (gradeOverridden) {
      setGradeOverridden(false);
    }
  }, [co2, tAcid, brix]);

  useEffect(() => {
    if (onUpdate) {
      onUpdate(id, getCurrentCardData());
    }
  }, [prodDate, prodTime, co2, tAcid, brix, line, grade, bbDate]);

  const getCurrentCardData = () => ({
    prod_date: prodDate,
    prod_time: prodTime,
    co2: co2 ? parseFloat(co2) : null,
    t_acid: tAcid ? parseFloat(tAcid) : null,
    brix: brix ? parseFloat(brix) : null,
    line: line ? parseInt(line) : null,
    bb_date: bbDate,
    grade: grade ? parseInt(grade) : null
  });

  const handleDuplicate = () => {
    onDuplicate(id, getCurrentCardData());
  };

  // Format datecode exactly like shipment pallet card
  const bbFormatted = formatDateDDMMYY(bbDate);
  const prodFormatted = formatDateDDMMYY(prodDate);
  const lineCode = masterData.linesById?.[line]?.line || '?';
  const dateCode = `BB${bbFormatted || "??"}${batchNumber || "??"}\n${prodFormatted || "??"}${lineCode}${prodTime ? prodTime.slice(0, 5) : "??"}`;

  const isComplete = prodDate && prodTime && co2 && tAcid && line && grade;

  return (
    <div
      ref={cardRef}
      className={`group relative rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-4 shadow-sm hover:shadow-md dark:shadow-none dark:hover:shadow-none transition-all duration-300 w-full border-l-4 ${
        isComplete ? 'border-l-green-500 dark:border-l-green-400' : 'border-l-amber-400 dark:border-l-amber-300'
      }`}
    >
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-lg font-bold text-gray-900 dark:text-gray-100">
          {(prodTime && prodDate) ? `${prodTime.slice(0, 5)} ${formatDateDDMMMYYYY(prodDate)}` : 
           prodDate ? formatDateDDMMMYYYY(prodDate) : 'Set Date'}
        </h1>
        <div className="relative min-w-[120px]">
          <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500 z-10">Grade</label>
          <select
            value={grade}
            onChange={(e) => {
              setGrade(e.target.value);
              setGradeOverridden(true);
            }}
            className="w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors font-bold text-center"
          >
            <option value="">Select Grade</option>
            {masterData.grades.map(g => (
              <option key={g.id} value={g.id}>{`${g.grade} - ${g.name}`}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-3 mt-6">
        {/* First row: Date, Line, Time */}
        <div className="grid grid-cols-5 gap-3">
          <div className="relative col-span-2">
            <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500 z-10">Date</label>
            <input
              type="date"
              value={prodDate}
              onChange={(e) => setProdDate(e.target.value)}
              className="w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
            />
          </div>
          <div className="relative col-span-1">
            <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500 z-10">Line</label>
            <select
              value={line}
              onChange={(e) => setLine(e.target.value)}
              className="w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
            >
              <option value="">-</option>
              {masterData.lines.map(l => (
                <option key={l.id} value={l.id}>{l.line}</option>
              ))}
            </select>
          </div>
          <div className="relative col-span-2">
            <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500 z-10">Time</label>
            <input
              type="time"
              value={prodTime}
              onChange={(e) => setProdTime(e.target.value)}
              className="w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
            />
          </div>
        </div>

        {/* Second row: CO2, TA, Brix (if applicable) */}
        {batchFlavour?.sugar ? (
          <div className="grid grid-cols-3 gap-3">
            <div className="relative">
              <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500 z-10">CO₂</label>
              <input
                type="number"
                step="0.01"
                value={co2}
                onChange={(e) => setCo2(e.target.value)}
                placeholder="CO₂"
                className="w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
              />
            </div>
            <div className="relative">
              <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500 z-10">TA</label>
              <input
                type="number"
                step="0.01"
                value={tAcid}
                onChange={(e) => setTAcid(e.target.value)}
                placeholder="TA"
                className="w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
              />
            </div>
            <div className="relative">
              <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500 z-10">Brix</label>
              <input
                type="number"
                step="0.01"
                value={brix}
                onChange={(e) => setBrix(e.target.value)}
                placeholder="Brix"
                className="w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
              />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <div className="relative">
              <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500 z-10">CO₂</label>
              <input
                type="number"
                step="0.01"
                value={co2}
                onChange={(e) => setCo2(e.target.value)}
                placeholder="CO₂"
                className="w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
              />
            </div>
            <div className="relative">
              <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500 z-10">TA</label>
              <input
                type="number"
                step="0.01"
                value={tAcid}
                onChange={(e) => setTAcid(e.target.value)}
                placeholder="TA"
                className="w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
              />
            </div>
          </div>
        )}
      </div>

      {/* Date Code Information */}
      <div className="mt-4 p-3 rounded-xl bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-600 border border-gray-200 dark:border-gray-600">
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide mb-2 text-center">Date Code Information</h3>
        <pre className="text-sm font-mono whitespace-pre-line text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-800 p-2 rounded-lg border text-center">
          {dateCode}
        </pre>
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

// Batch Editor Component
function BatchEditor({ batchId, onBack, masterData }) {
  const { showToast } = useToast();
  const [analysisCards, setAnalysisCards] = useState([]);
  const [currentDraftData, setCurrentDraftData] = useState(null);
  const [batchData, setBatchData] = useState({
    batchNumber: "",
    flavour: "",
    startTime: "",
    stopTime: "",
    controlTA: "",
    controlBrix: "",
    controlCO2: "",
    minTA: "",
    maxTA: "",
    minCO2: "",
    maxCO2: "",
    minBrix: "",
    maxBrix: ""
  });
  const [loading, setLoading] = useState(false);

  // Load batch data if editing
  useEffect(() => {
    if (batchId) {
      loadBatchData();
    }
  }, [batchId]);

  const loadBatchData = async () => {
    setLoading(true);
    try {
      // Try to load from localStorage first (drafts)
      const drafts = JSON.parse(localStorage.getItem('batchDrafts') || '[]');
      const localBatch = drafts.find(b => b.id === batchId);
      
      if (localBatch) {
        setCurrentDraftData(localBatch);
        setBatchData({
          batchNumber: localBatch.batch_number || "",
          flavour: localBatch.flavour || "",
          startTime: localBatch.start_datetime ? new Date(localBatch.start_datetime).toISOString().slice(0, 16) : "",
          stopTime: localBatch.stop_datetime ? new Date(localBatch.stop_datetime).toISOString().slice(0, 16) : "",
          controlTA: localBatch.control_ta || "",
          controlBrix: localBatch.control_brix || "",
          controlCO2: localBatch.control_co2 || "",
          minTA: localBatch.min_ta || "",
          maxTA: localBatch.max_ta || "",
          minCO2: localBatch.min_co2 || "",
          maxCO2: localBatch.max_co2 || "",
          minBrix: localBatch.min_brix || "",
          maxBrix: localBatch.max_brix || ""
        });
        setAnalysisCards(localBatch.hourly_analysis || []);
        return;
      }

      // Try to load from API
      if (typeof window !== 'undefined' && window.fetchFromAPIWithAuth) {
        const response = await window.fetchFromAPIWithAuth(`${API_ENDPOINTS.batches}${batchId}/`);
        setBatchData({
          batchNumber: response.batch_number || '',
          flavour: response.flavour || '',
          startTime: response.start_datetime ? new Date(response.start_datetime).toISOString().slice(0, 16) : '',
          stopTime: response.stop_datetime ? new Date(response.stop_datetime).toISOString().slice(0, 16) : '',
          controlTA: response.control_ta || '',
          controlBrix: response.control_brix || '',
          controlCO2: response.control_co2 || '',
          minTA: response.min_ta || '',
          maxTA: response.max_ta || '',
          minCO2: response.min_co2 || '',
          maxCO2: response.max_co2 || '',
          minBrix: response.min_brix || '',
          maxBrix: response.max_brix || ''
        });

        // Convert API hourly analysis to cards format
        const hourlyAnalysis = response.hourly_analysis || [];
        const convertedCards = hourlyAnalysis.map((analysis, index) => ({
          id: analysis.id || Date.now() + index,
          analysisId: analysis.id,
          serial: index + 1,
          initialData: {
            prod_date: analysis.prod_date,
            prod_time: analysis.prod_time?.slice(0, 5),
            co2: analysis.co2,
            t_acid: analysis.t_acid,
            brix: analysis.brix,
            line: analysis.line,
            bb_date: analysis.bb_date,
            grade: analysis.grade
          }
        }));
        setAnalysisCards(convertedCards);
      }

    } catch (error) {
      console.error('Failed to load batch:', error);
      showToast('Failed to load batch data', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Auto-save to localStorage (drafts only)
  useEffect(() => {
    const saveTimeout = setTimeout(() => {
      if (batchData.batchNumber || batchData.flavour || analysisCards.length > 0) {
        saveBatchDraft();
      }
    }, 5000); // 5 seconds

    return () => clearTimeout(saveTimeout);
  }, [batchData, analysisCards]);

  const saveBatchDraft = () => {
    // Use consistent ID to prevent duplicate drafts
    const { isNew, isApiBatch, isDraft } = getBatchType(batchId);
    const draftId = batchId || `draft_${batchData.batchNumber || 'new'}_${batchData.startTime || Date.now()}`;
    const draftData = {
      id: draftId,
      batch_number: batchData.batchNumber,
      flavour: batchData.flavour,
      start_datetime: batchData.startTime,
      stop_datetime: batchData.stopTime,
      control_ta: batchData.controlTA,
      control_brix: batchData.controlBrix,
      control_co2: batchData.controlCO2,
      min_ta: batchData.minTA,
      max_ta: batchData.maxTA,
      min_co2: batchData.minCO2,
      max_co2: batchData.maxCO2,
      min_brix: batchData.minBrix,
      max_brix: batchData.maxBrix,
      hourly_analysis: analysisCards,
      lastModified: new Date().toISOString(),
      status: 'draft',
      // Preserve original batch info for proper update logic
      originalBatchId: isApiBatch ? parseInt(batchId) : null,
      isEditingExisting: isApiBatch
    };

    const drafts = JSON.parse(localStorage.getItem('batchDrafts') || '[]');
    const existingIndex = drafts.findIndex(b => b.id === draftId);
    
    if (existingIndex > -1) {
      drafts[existingIndex] = draftData;
    } else {
      // Remove old drafts with same batch number and start time to prevent duplicates
      const filtered = drafts.filter(d => 
        !(d.batch_number === batchData.batchNumber && d.start_datetime === batchData.startTime)
      );
      filtered.push(draftData);
      localStorage.setItem('batchDrafts', JSON.stringify(filtered));
      return;
    }
    
    localStorage.setItem('batchDrafts', JSON.stringify(drafts));
  };

  const handleAnalysisUpdate = (cardId, cardData) => {
    setAnalysisCards(prev => prev.map(card => 
      card.id === cardId ? { ...card, initialData: cardData } : card
    ));
  };

  const addAnalysisCard = (insertIndex = analysisCards.length, initialData = {}) => {
    const newCard = {
      id: Date.now() + Math.random(),
      analysisId: null,
      serial: analysisCards.length + 1,
      focusOnRender: true,
      initialData
    };
    const updated = [...analysisCards];
    updated.splice(insertIndex, 0, newCard);
    
    const reindexed = updated.map((card, index) => ({
      ...card,
      serial: index + 1
    }));
    
    setAnalysisCards(reindexed);
  };

  const deleteAnalysisCard = (id) => {
    setAnalysisCards((prev) => {
      const filtered = prev.filter((c) => c.id !== id);
      return filtered.map((card, index) => ({
        ...card,
        serial: index + 1
      }));
    });
  };

  const duplicateAnalysisCard = (id, cardData) => {
    const index = analysisCards.findIndex((c) => c.id === id);
    if (index > -1) {
      addAnalysisCard(index + 1, cardData);
    }
  };

  const handleInputChange = (field, value) => {
    if (field === 'batchNumber') {
      // Apply constraints: max 5 digits, always caps, O->0
      let processedValue = value
        .toUpperCase()                    // Always caps
        .replace(/O/g, '0')               // O and o become 0
        .replace(/[^A-Z0-9]/g, '')        // Only alphanumeric
        .slice(0, 5);                     // Max 5 characters
      setBatchData(prev => ({ ...prev, [field]: processedValue }));
    } else {
      setBatchData(prev => ({ ...prev, [field]: value }));
    }
  };

  const handleSubmit = async () => {
    // Validation
    if (!batchData.batchNumber) {
      showToast('Batch number is required', 'error');
      return;
    }

    if (!batchData.flavour) {
      showToast('Flavour is required', 'error');
      return;
    }

    if (!batchData.startTime) {
      showToast('Start time is required', 'error');
      return;
    }

    if (analysisCards.length === 0) {
      showToast('At least one lab log is required', 'error');
      return;
    }

    // Validate required range fields
    if (!batchData.minTA || !batchData.maxTA || !batchData.minCO2 || !batchData.maxCO2) {
      showToast('All target range fields (Min/Max TA and CO₂) are required', 'error');
      return;
    }

    // Completeness check
    for (let i = 0; i < analysisCards.length; i++) {
      const a = analysisCards[i].initialData || {};
      if (!a.prod_date || !a.prod_time || !a.co2 || !a.t_acid || !a.line || !a.grade) {
        showToast(`Lab Log #${i + 1} is incomplete. All required fields must be filled.`, 'warning');
        return;
      }
      // bb_date should be auto-calculated from prod_date, warn if missing
      if (!a.bb_date) {
        console.warn(`Lab Log #${i + 1} missing bb_date - should be auto-calculated from prod_date`);
      }
    }

    setLoading(true);
    try {
      console.log('=== SUBMIT DEBUG INFO ===');
      console.log('Batch Data:', batchData);
      console.log('Analysis Cards:', analysisCards);
      console.log('Number of analysis cards:', analysisCards.length);
      
      // Build hourly analysis payload
      const hourlyAnalysisPayload = analysisCards.map(card => {
        const data = card.initialData || {};
        
        // Calculate bb_date using the global expiry calculation function
        let bb_date = data.bb_date;
        if (!bb_date && data.prod_date && batchData.flavour) {
          try {
            const flavourObj = masterData.flavoursById[batchData.flavour];
            if (flavourObj && data.prod_date && typeof window !== 'undefined' && window.SUQCD_EXPIRY) {
              bb_date = window.SUQCD_EXPIRY.computeBestBeforeDate(flavourObj, data.prod_date);
            }
          } catch (error) {
            console.warn('Failed to calculate bb_date:', error);
          }
        }
        
        const analysisData = {
          co2: parseFloat(data.co2),
          t_acid: parseFloat(data.t_acid),
          brix: data.brix ? parseFloat(data.brix) : null,
          grade: parseInt(data.grade),
          bb_date: bb_date,  // Calculated or provided
          prod_date: data.prod_date,  // Required field
          line: parseInt(data.line),  // Required field
          prod_time: data.prod_time  // Required field, no null fallback
        };
        
        // For updates: include analysis ID if it exists
        if (card.analysisId) {
          analysisData.id = card.analysisId;
        }
        
        return analysisData;
      });

      // Build payload matching the model
      const payload = {
        batch_number: batchData.batchNumber,
        flavour: parseInt(batchData.flavour),
        start_datetime: batchData.startTime ? new Date(batchData.startTime).toISOString() : null,
        stop_datetime: batchData.stopTime ? new Date(batchData.stopTime).toISOString() : null,
        control_ta: batchData.controlTA ? parseFloat(batchData.controlTA) : null,
        control_brix: batchData.controlBrix ? parseFloat(batchData.controlBrix) : null,
        control_co2: batchData.controlCO2 ? parseFloat(batchData.controlCO2) : null,
        min_ta: parseFloat(batchData.minTA),
        max_ta: parseFloat(batchData.maxTA),
        min_co2: parseFloat(batchData.minCO2),
        max_co2: parseFloat(batchData.maxCO2),
        min_brix: batchData.minBrix ? parseFloat(batchData.minBrix) : null,
        max_brix: batchData.maxBrix ? parseFloat(batchData.maxBrix) : null,
        hourly_analysis: hourlyAnalysisPayload
      };

      console.log('Final payload:', JSON.stringify(payload, null, 2));
      
      // Determine if this is create or update using smart logic from shipments
      const { isNew, isApiBatch, isDraft, originalBatchId, shouldUpdate } = getBatchType(batchId, currentDraftData);
      console.log('Batch type:', { isNew, isApiBatch, isDraft, originalBatchId, shouldUpdate });
      
      let submitted;
      
      if (shouldUpdate && typeof window !== 'undefined' && window.fetchFromAPIWithAuth) {
        // Update existing batch with PUT
        const targetId = originalBatchId || parseInt(batchId);
        submitted = await window.fetchFromAPIWithAuth(`${API_ENDPOINTS.batches}${targetId}/`, { 
          method: 'PUT', 
          body: JSON.stringify(payload) 
        });
      } else {
        // Create new batch with POST
        if (typeof window !== 'undefined' && window.fetchFromAPIWithAuth) {
          submitted = await window.fetchFromAPIWithAuth(API_ENDPOINTS.batches, { 
            method: 'POST', 
            body: JSON.stringify(payload) 
          });
        }
      }
      
      const action = shouldUpdate ? 'updated' : 'created';
      showToast(`Batch "${submitted.batch_number}" ${action} successfully!`, 'success');

      // Remove related draft if any
      const drafts = JSON.parse(localStorage.getItem('batchDrafts') || '[]');
      const filtered = drafts.filter(d => d.batch_number !== batchData.batchNumber || d.start_datetime !== batchData.startTime);
      localStorage.setItem('batchDrafts', JSON.stringify(filtered));

      onBack();
    } catch (error) {
      console.error('Failed to submit batch:', error);
      console.error('Payload was:', JSON.stringify(payload, null, 2));
      const errorMsg = error.message || 'Failed to submit batch';
      showToast(`Submit failed: ${errorMsg}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    saveBatchDraft();
    showToast('Batch saved as draft', 'success');
    onBack();
  };

  const handleDelete = async () => {
    const { isNew, isApiBatch, isDraft } = getBatchType(batchId);
    const itemType = isApiBatch ? 'batch' : 'draft';
    
    if (!window.confirm(`Are you sure you want to delete this ${itemType}?`)) return;

    setLoading(true);
    try {
      if (isApiBatch && typeof window !== 'undefined' && window.fetchFromAPIWithAuth) {
        const numericId = parseInt(batchId);
        await window.fetchFromAPIWithAuth(`${API_ENDPOINTS.batches}${numericId}/`, { method: 'DELETE' });
        showToast('Batch deleted successfully', 'success');
      } else {
        const drafts = JSON.parse(localStorage.getItem('batchDrafts') || '[]');
        const filtered = drafts.filter(b => b.id !== batchId);
        localStorage.setItem('batchDrafts', JSON.stringify(filtered));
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
    const { isNew, isApiBatch, isDraft } = getBatchType(batchId);
    const prefix = isNew ? 'New' : 'Edit';
    
    if (batchData.batchNumber && batchData.flavour) {
      const flavourName = masterData.flavoursById?.[parseInt(batchData.flavour)]?.display_name;
      return `${prefix}: ${flavourName} - ${batchData.batchNumber}`;
    } else if (batchData.batchNumber) {
      return `${prefix}: ${batchData.batchNumber}`;
    } else {
      return `${prefix} Batch`;
    }
  };

  // Get batch ranges and flavour info for analysis cards
  const batchRanges = {
    min_ta: parseFloat(batchData.minTA) || 0,
    max_ta: parseFloat(batchData.maxTA) || 0,
    min_co2: parseFloat(batchData.minCO2) || 0,
    max_co2: parseFloat(batchData.maxCO2) || 0,
    min_brix: parseFloat(batchData.minBrix) || null,
    max_brix: parseFloat(batchData.maxBrix) || null
  };

  const batchFlavour = masterData.flavoursById?.[parseInt(batchData.flavour)];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading batch...</p>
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
                {`${analysisCards.length} ${analysisCards.length === 1 ? 'lab log' : 'lab logs'} created`}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Batch Details Form */}
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 shadow-sm dark:shadow-none mb-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Batch Details</h2>
          
          {/* Row 1: Flavour and Batch Number */}
          <div className="grid grid-cols-5 gap-3 mb-4">
            <div className="relative col-span-3">
              <label className="absolute -top-2 left-3 text-sm bg-white dark:bg-gray-800 px-1 text-gray-600 dark:text-gray-300 z-20">Flavour</label>
              <select
                value={batchData.flavour}
                onChange={(e) => handleInputChange('flavour', e.target.value)}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2.5 text-base bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
              >
                <option value="">Select Flavour</option>
                {masterData.flavours.map(f => (
                  <option key={f.id} value={f.id}>{f.display_name}</option>
                ))}
              </select>
            </div>
            <div className="relative col-span-2">
              <label className="absolute -top-2 left-3 text-sm bg-white dark:bg-gray-800 px-1 text-gray-600 dark:text-gray-300 z-20">Batch Number</label>
              <input
                type="text"
                value={batchData.batchNumber}
                onChange={(e) => handleInputChange('batchNumber', e.target.value)}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2.5 text-base bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                placeholder="KN01X"
              />
            </div>
          </div>

          {/* Row 2: Start Time and Stop Time */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="relative">
              <label className="absolute -top-2 left-3 text-sm bg-white dark:bg-gray-800 px-1 text-gray-600 dark:text-gray-300 z-20">Start Time</label>
              <input
                type="datetime-local"
                value={batchData.startTime}
                onChange={(e) => handleInputChange('startTime', e.target.value)}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2.5 text-base bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
              />
            </div>
            <div className="relative">
              <label className="absolute -top-2 left-3 text-sm bg-white dark:bg-gray-800 px-1 text-gray-600 dark:text-gray-300 z-20">Stop Time</label>
              <input
                type="datetime-local"
                value={batchData.stopTime}
                onChange={(e) => handleInputChange('stopTime', e.target.value)}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2.5 text-base bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
              />
            </div>
          </div>

          {/* Row 3: Control Target Group */}
          <div className="mb-4">
            <h3 className="text-xs text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-2">control target</h3>
            <div className="grid grid-cols-3 gap-3 p-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg border border-gray-200 dark:border-gray-600">
              <div className="relative">
                <label className="absolute -top-2 left-3 text-sm bg-gray-50 dark:bg-gray-700 px-1 text-gray-600 dark:text-gray-300 z-20">CO₂</label>
                <input
                  type="number"
                  step="0.01"
                  value={batchData.controlCO2}
                  onChange={(e) => handleInputChange('controlCO2', e.target.value)}
                  className="w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2.5 text-base bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                />
              </div>
              <div className="relative">
                <label className="absolute -top-2 left-3 text-sm bg-gray-50 dark:bg-gray-700 px-1 text-gray-600 dark:text-gray-300 z-20">TA</label>
                <input
                  type="number"
                  step="0.01"
                  value={batchData.controlTA}
                  onChange={(e) => handleInputChange('controlTA', e.target.value)}
                  className="w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2.5 text-base bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                />
              </div>
              {batchFlavour?.sugar && (
                <div className="relative">
                  <label className="absolute -top-2 left-3 text-sm bg-gray-50 dark:bg-gray-700 px-1 text-gray-600 dark:text-gray-300 z-20">Brix</label>
                  <input
                    type="number"
                    step="0.01"
                    value={batchData.controlBrix}
                    onChange={(e) => handleInputChange('controlBrix', e.target.value)}
                    className="w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2.5 text-base bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Row 4: Target Range Group */}
          <div>
            <h3 className="text-xs text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-2">target range</h3>
            <div className="p-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg border border-gray-200 dark:border-gray-600 space-y-3">
              {/* Min values row */}
              <div className="grid grid-cols-3 gap-3">
                <div className="relative">
                  <label className="absolute -top-2 left-3 text-sm bg-gray-50 dark:bg-gray-700 px-1 text-gray-600 dark:text-gray-300 z-20">Min CO₂</label>
                  <input
                    type="number"
                    step="0.01"
                    value={batchData.minCO2}
                    onChange={(e) => handleInputChange('minCO2', e.target.value)}
                    className="w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2.5 text-base bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  />
                </div>
                <div className="relative">
                  <label className="absolute -top-2 left-3 text-sm bg-gray-50 dark:bg-gray-700 px-1 text-gray-600 dark:text-gray-300 z-20">Min TA</label>
                  <input
                    type="number"
                    step="0.01"
                    value={batchData.minTA}
                    onChange={(e) => handleInputChange('minTA', e.target.value)}
                    className="w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2.5 text-base bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  />
                </div>
                {batchFlavour?.sugar && (
                  <div className="relative">
                    <label className="absolute -top-2 left-3 text-sm bg-gray-50 dark:bg-gray-700 px-1 text-gray-600 dark:text-gray-300 z-20">Min Brix</label>
                    <input
                      type="number"
                      step="0.01"
                      value={batchData.minBrix}
                      onChange={(e) => handleInputChange('minBrix', e.target.value)}
                      className="w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2.5 text-base bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                    />
                  </div>
                )}
              </div>
              {/* Max values row */}
              <div className="grid grid-cols-3 gap-3">
                <div className="relative">
                  <label className="absolute -top-2 left-3 text-sm bg-gray-50 dark:bg-gray-700 px-1 text-gray-600 dark:text-gray-300 z-20">Max CO₂</label>
                  <input
                    type="number"
                    step="0.01"
                    value={batchData.maxCO2}
                    onChange={(e) => handleInputChange('maxCO2', e.target.value)}
                    className="w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2.5 text-base bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  />
                </div>
                <div className="relative">
                  <label className="absolute -top-2 left-3 text-sm bg-gray-50 dark:bg-gray-700 px-1 text-gray-600 dark:text-gray-300 z-20">Max TA</label>
                  <input
                    type="number"
                    step="0.01"
                    value={batchData.maxTA}
                    onChange={(e) => handleInputChange('maxTA', e.target.value)}
                    className="w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2.5 text-base bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  />
                </div>
                {batchFlavour?.sugar && (
                  <div className="relative">
                    <label className="absolute -top-2 left-3 text-sm bg-gray-50 dark:bg-gray-700 px-1 text-gray-600 dark:text-gray-300 z-20">Max Brix</label>
                    <input
                      type="number"
                      step="0.01"
                      value={batchData.maxBrix}
                      onChange={(e) => handleInputChange('maxBrix', e.target.value)}
                      className="w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2.5 text-base bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Hourly Analysis Section */}
        {analysisCards.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-20 h-20 mx-auto mb-4 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
              <span className="text-3xl">🧪</span>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">No lab logs yet</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">Add hourly analysis data to this batch</p>
            <button
              onClick={() => addAnalysisCard()}
              className="bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-600 text-white px-6 py-3 rounded-md font-medium transition-colors border border-green-600 dark:border-green-700"
            >
              + Add First Lab Log
            </button>
          </div>
        ) : (
          <div className="grid gap-4 grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
            {analysisCards.map((card) => (
              <HourlyAnalysisCard
                key={card.id}
                {...card}
                onDelete={deleteAnalysisCard}
                onDuplicate={duplicateAnalysisCard}
                onUpdate={handleAnalysisUpdate}
                masterData={masterData}
                batchFlavour={batchFlavour}
                batchRanges={batchRanges}
                batchNumber={batchData.batchNumber}
              />
            ))}
          </div>
        )}

        {/* Add Lab Log Button */}
        <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={() => addAnalysisCard()}
            className="w-full bg-green-50 hover:bg-green-100 dark:bg-green-900/20 dark:hover:bg-green-800/30 text-green-700 dark:text-green-300 py-3 rounded-lg transition-colors font-medium border border-green-200 dark:border-green-700 border-dashed"
          >
            {analysisCards.length > 0 ? '+ Add Another Lab Log' : '+ Add First Lab Log'}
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
                const { shouldUpdate } = getBatchType(batchId, currentDraftData);
                return shouldUpdate ? 'Update' : 'Submit';
              })()}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Batch List Component
function BatchList({ onViewBatch, onEditBatch, onNewBatch, masterData }) {
  const { showToast } = useToast();
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  useEffect(() => {
    loadBatches();
  }, []);

  const loadBatches = async (pageNum = 1) => {
    setLoading(true);
    try {
      if (typeof window !== 'undefined' && window.fetchFromAPIWithAuth) {
        const response = await window.fetchFromAPIWithAuth(`${API_ENDPOINTS.batches}?page=${pageNum}`);
        
        if (pageNum === 1) {
          setBatches(response.results || []);
        } else {
          setBatches(prev => [...prev, ...(response.results || [])]);
        }
        
        setHasMore(!!response.next);
        setPage(pageNum);
      }
    } catch (error) {
      console.error('Failed to load batches:', error);
      showToast('Failed to load batches', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleLoadMore = () => {
    if (!loading && hasMore) {
      loadBatches(page + 1);
    }
  };

  const handleDelete = async (batch) => {
    if (!window.confirm(`Are you sure you want to delete batch ${batch.batch_number}?`)) return;

    try {
      if (typeof window !== 'undefined' && window.fetchFromAPIWithAuth) {
        await window.fetchFromAPIWithAuth(`${API_ENDPOINTS.batches}${batch.id}/`, { method: 'DELETE' });
        setBatches(prev => prev.filter(b => b.id !== batch.id));
        if (typeof window !== 'undefined' && window.showGlobalApiSuccess) {
          window.showGlobalApiSuccess('Batch deleted');
        }
      }
    } catch (error) {
      if (typeof window !== 'undefined' && window.showGlobalApiError) {
        window.showGlobalApiError('Failed to delete batch');
      }
    }
  };

  // Load drafts from localStorage
  const drafts = JSON.parse(localStorage.getItem('batchDrafts') || '[]');

  const BatchItem = ({ batch, type }) => {
    const analysisCount = (batch.hourly_analysis?.length) || 0;
    
    const flavourDisplay = batch.flavour?.display_name || 
                          masterData.flavoursById?.[batch.flavour]?.display_name || '-';

    const getTitle = () => {
      const batchNumber = batch.batch_number || 'No Batch Number';
      const flavour = flavourDisplay;
      
      const startTime = batch.start_datetime 
        ? formatDateDDMMYYYY(batch.start_datetime.split('T')[0]) 
        : 'No Date';
      return `${flavour} - ${batchNumber} (${startTime})`;
    };
    
    return (
      <div
        className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 shadow-sm hover:shadow-md dark:shadow-none dark:hover:shadow-none transition-all duration-200 cursor-pointer"
        onClick={() => onViewBatch(batch.id)}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex-1">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-2">
              {getTitle()}
            </h3>
            <div className="flex flex-wrap gap-2 sm:gap-4 text-sm text-gray-600 dark:text-gray-300">
              <span>{`Lab Logs: ${analysisCount}`}</span>
              <span>{`Control TA: ${batch.control_ta || '-'}`}</span>
              <span>{`Control CO₂: ${batch.control_co2 || '-'}`}</span>
              {batch.control_brix && <span className="hidden md:inline">{`Control Brix: ${batch.control_brix}`}</span>}
            </div>
          </div>
          <div className="flex flex-row gap-2 sm:ml-4">
            <button
              onClick={(e) => {
                e.stopPropagation();
                const itemName = type === 'draft' ? 'draft' : 'batch';
                const identifier = batch.batch_number || 'this item';
                if (!window.confirm(`Are you sure you want to delete this ${itemName} (${identifier})?`)) return;
                
                if (type === 'draft') {
                  const filtered = drafts.filter(b => b.id !== batch.id);
                  localStorage.setItem('batchDrafts', JSON.stringify(filtered));
                  window.location.reload();
                } else {
                  handleDelete(batch);
                }
              }}
              className="px-3 py-1.5 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-800/30 text-red-700 dark:text-red-300 rounded-md transition-colors text-xs font-medium border border-red-200 dark:border-red-700"
            >
              Delete
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEditBatch(batch.id);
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
            <h1 className="text-lg font-bold text-gray-900 dark:text-gray-100">Laboratory Batches</h1>
            <button
              onClick={onNewBatch}
              className="bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-600 text-white px-3 py-2 rounded-md text-sm font-medium transition-colors border border-green-600 dark:border-green-700"
            >
              + New Batch
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Drafts section */}
        {drafts.length > 0 && (
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">{`Drafts (${drafts.length})`}</h2>
            <div className="space-y-3">
              {drafts.map(d => <BatchItem key={d.id} batch={d} type="draft" />)}
            </div>
          </div>
        )}

        {/* Submitted section */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Submitted Batches</h2>
          {batches.length > 0 ? (
            <div className="space-y-3">
              {batches.map(batch => <BatchItem key={batch.id} batch={batch} type="submitted" />)}
              {hasMore && (
                <button
                  onClick={handleLoadMore}
                  disabled={loading}
                  className="w-full py-3 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors font-medium border border-blue-200 dark:border-blue-700 border-dashed disabled:opacity-50"
                >
                  {loading ? 'Loading...' : 'Load More'}
                </button>
              )}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 mx-auto mb-4 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
                <span className="text-2xl">🧪</span>
              </div>
              <p className="text-gray-600 dark:text-gray-400">No batches found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Main Laboratory App Component
function LaboratoryApp() {
  const { masterData, loading } = useMasterData();
  const [currentView, setCurrentView] = useState('list');
  const [selectedBatchId, setSelectedBatchId] = useState(null);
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
          
          // Check if user has required permissions (Laboratory or Manager)
          if (!userData.is_laboratory && !userData.is_manager) {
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
      const hash = window.location.hash.slice(1); // Remove #
      let newView = 'list';
      let newBatchId = null;
      
      if (hash === '') {
        newView = 'list';
        newBatchId = null;
      } else if (hash === 'new') {
        newView = 'editor';
        newBatchId = null;
      } else if (hash.startsWith('edit/')) {
        const id = hash.replace('edit/', '');
        newView = 'editor';
        newBatchId = id;
      } else if (hash.startsWith('view/')) {
        const id = hash.replace('view/', '');
        newView = 'view';
        newBatchId = id;
      } else {
        newView = 'list';
        newBatchId = null;
      }
      
      setCurrentView(newView);
      setSelectedBatchId(newBatchId);
    };

    handleHashChange();
    if (typeof window !== 'undefined') {
      window.addEventListener('hashchange', handleHashChange);
      return () => window.removeEventListener('hashchange', handleHashChange);
    }
  }, []);

  const handleNewBatch = () => {
    window.location.hash = '#new';
  };

  const handleEditBatch = (id) => {
    window.location.hash = `#edit/${id}`;
  };

  const handleViewBatch = (id) => {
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
          <BatchList 
            onNewBatch={handleNewBatch}
            onEditBatch={handleEditBatch}
            onViewBatch={handleViewBatch}
            masterData={masterData}
          />
        )}
        
        {currentView === 'editor' && (
          <BatchEditor 
            batchId={selectedBatchId}
            onBack={handleBack}
            masterData={masterData}
          />
        )}
        
        {currentView === 'view' && (
          <ViewBatch 
            batchId={selectedBatchId}
            onBack={handleBack}
            masterData={masterData}
          />
        )}
      </div>
    </div>
  );
}

export default function LaboratoryPage() {
  return (
    <ToastProvider>
      <LaboratoryApp />
    </ToastProvider>
  );
}