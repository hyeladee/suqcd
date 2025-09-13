'use client';

import { useState, useEffect, useRef } from 'react';
import UniversalNavbar from '../components/UniversalNavbar';
import { useAuth } from '../contexts/AuthContext';
import { useMasterData } from '../hooks/useMasterData';
import { fetchFromAPIWithAuth } from '../utils/auth';
import { formatDateDDMMYY, formatDateDDMMYYYY, formatDateDDMMMYYYY } from '../utils/format';
import { useToast } from '../components/Toast';

// API Configuration
const API_ENDPOINTS = {
  batches: '/api/lab/batches/',
  hourlyAnalysis: '/api/lab/hourly-analysis/',
};

// Utility function to detect batch type
function getBatchType(batchId, draftData = null) {
  if (!batchId) return { isNew: true, isApiBatch: false, isDraft: false, originalBatchId: null };
  
  const isApiBatch = !isNaN(parseInt(batchId)) && !batchId.toString().startsWith('draft_');
  const isDraft = batchId.toString().startsWith('draft_');
  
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

// Hourly Analysis Card Component (equivalent to PalletCard in shipments)
function HourlyAnalysisCard({ 
  id, 
  serial, 
  onDelete, 
  onDuplicate, 
  focusOnRender, 
  initialData = {}, 
  onUpdate, 
  masterData, 
  batchFlavour, 
  batchRanges, 
  batchNumber 
}) {
  const [prodDate, setProdDate] = useState(initialData.prod_date || "");
  const [prodTime, setProdTime] = useState(initialData.prod_time || "");
  const [co2, setCo2] = useState(initialData.co2 || "");
  const [tAcid, setTAcid] = useState(initialData.t_acid || "");
  const [brix, setBrix] = useState(initialData.brix || "");
  const [line, setLine] = useState(initialData.line || "");
  const [grade, setGrade] = useState(initialData.grade || "");
  const [gradeOverridden, setGradeOverridden] = useState(false);
  const [bbDate, setBbDate] = useState(initialData.bb_date || '');

  const cardRef = useRef(null);

  useEffect(() => {
    if (focusOnRender) {
      cardRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [focusOnRender]);

  // Auto-calculate best before date when production date changes
  useEffect(() => {
    if (prodDate && batchFlavour) {
      try {
        if (typeof window !== 'undefined' && window.SUQCD_EXPIRY) {
          const computed = window.SUQCD_EXPIRY.computeBestBeforeDate(batchFlavour, prodDate);
          setBbDate(computed);
        } else {
          // Fallback calculation - 6 months
          const date = new Date(prodDate);
          date.setMonth(date.getMonth() + 6);
          setBbDate(date.toISOString().split("T")[0]);
        }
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

  // Reset override flag when spec values change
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
  const selectedGrade = masterData.gradesById?.[parseInt(grade)];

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

      {/* Datecode section */}
      <div className="mt-4 p-3 rounded-xl bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-600 border border-gray-200 dark:border-gray-600">
        <h3 className="text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide mb-2 text-center">Date Code Information</h3>
        <p className="text-sm font-mono whitespace-pre-line text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-800 p-2 rounded-lg border text-center">{dateCode}</p>
      </div>

      {/* Action buttons */}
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

// Main Laboratory App Component - exactly matching react_frontend structure
function LaboratoryApp() {
  const { user } = useAuth();
  const { masterData, loading: masterDataLoading } = useMasterData();
  const { showToast } = useToast();
  
  const [currentView, setCurrentView] = useState('batches');
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // For batch editor
  const [selectedBatch, setSelectedBatch] = useState(null);
  const [batchData, setBatchData] = useState({
    date: '',
    batchNumber: '',
    flavour: '',
    grade: ''
  });
  const [hourlyCards, setHourlyCards] = useState([]);

  // Check user permissions
  const hasPermission = user && (user.is_manager || user.is_laboratory);

  // Redirect if no permission
  useEffect(() => {
    if (user && !hasPermission) {
      window.location.href = '/?error=403';
    }
  }, [user, hasPermission]);

  // Load data on mount
  useEffect(() => {
    if (hasPermission && currentView === 'batches') {
      loadBatches();
    }
  }, [hasPermission, currentView]);

  const loadBatches = async () => {
    setLoading(true);
    try {
      const response = await fetchFromAPIWithAuth(API_ENDPOINTS.batches);
      setBatches(response.results || response || []);
    } catch (error) {
      console.error('Failed to load batches:', error);
      showToast('Failed to load batches', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (!hasPermission) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <UniversalNavbar showNavbar={true} />
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">Access Denied</h1>
            <p className="text-gray-600 dark:text-gray-400">You need Laboratory or Manager permissions to access this page.</p>
          </div>
        </div>
      </div>
    );
  }

  if (masterDataLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <UniversalNavbar showNavbar={true} />
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <p className="text-gray-600 dark:text-gray-400">Loading master data...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <UniversalNavbar showNavbar={true} />
      
      <div className="pt-4">
        {/* Header */}
        <div className="sticky top-0 bg-white/95 dark:bg-gray-900/95 backdrop-blur-lg border-b border-gray-200 dark:border-gray-700 z-10">
          <div className="max-w-7xl mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <h1 className="text-lg font-bold text-gray-900 dark:text-gray-100">Laboratory</h1>
              <button
                onClick={() => setCurrentView('new')}
                className="bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-600 text-white px-3 py-2 rounded-md text-sm font-medium transition-colors border border-green-600 dark:border-green-700"
              >
                + New Batch
              </button>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 py-6">
          {currentView === 'batches' ? (
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">All Batches</h2>
              {batches.length > 0 ? (
                <div className="space-y-3">
                  {batches.map(batch => (
                    <div key={batch.id} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 shadow-sm hover:shadow-md dark:shadow-none dark:hover:shadow-none transition-all duration-200 cursor-pointer">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex-1">
                          <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-2">
                            {batch.batch_number} - {masterData.flavoursById?.[batch.flavour]?.display_name || 'Unknown Flavour'}
                          </h3>
                          <div className="flex flex-wrap gap-2 sm:gap-4 text-sm text-gray-600 dark:text-gray-300">
                            <span>Date: {formatDateDDMMMYYYY(batch.date)}</span>
                            <span>Grade: {masterData.gradesById?.[batch.grade]?.grade || '-'}</span>
                            <span>Analyses: {batch.hourly_analyses?.length || 0}</span>
                          </div>
                        </div>
                        <div className="flex flex-row gap-2 sm:ml-4">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (!window.confirm(`Are you sure you want to delete batch ${batch.batch_number}?`)) return;
                              // Delete logic here
                            }}
                            className="px-3 py-1.5 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-800/30 text-red-700 dark:text-red-300 rounded-md transition-colors text-xs font-medium border border-red-200 dark:border-red-700"
                          >
                            Delete
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedBatch(batch.id);
                              setCurrentView('editor');
                            }}
                            className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/20 dark:hover:bg-blue-800/30 text-blue-700 dark:text-blue-300 rounded-md transition-colors text-xs font-medium border border-blue-200 dark:border-blue-700"
                          >
                            Edit
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg">
                  <span className="text-6xl mb-3 block">🧪</span>
                  <p className="text-gray-500 dark:text-gray-400">No batches created yet</p>
                </div>
              )}
            </div>
          ) : (
            <div>
              <button
                onClick={() => setCurrentView('batches')}
                className="mb-4 p-2 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 rounded-lg transition-colors"
              >
                ← Back to Batches
              </button>
              
              {/* Batch Editor Component would go here */}
              <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 shadow-sm dark:shadow-none">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">New Batch</h2>
                <p className="text-gray-600 dark:text-gray-400">Batch editor functionality coming soon...</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function LaboratoryPage() {
  return <LaboratoryApp />;
}