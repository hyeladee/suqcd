import React, { useState, useEffect } from 'react';
import { fetchFromAPIWithAuth } from '@/lib/api';
import { formatDateDDMMYYYY, formatDateDDMMMYYYY, cleanupOldDrafts } from '@/lib/utils-simple';
import { useToast } from '@/components/ui/SimpleToast';
import { MasterData } from '@/hooks/useMasterData';
import { HourlyAnalysisCard } from './HourlyAnalysisCard';

interface Batch {
  id: number;
  batch_number: string;
  flavour: number;
  start_datetime: string;
  stop_datetime?: string;
  control_ta?: number;
  control_brix?: number;
  control_co2?: number;
  min_ta?: number;
  max_ta?: number;
  min_co2?: number;
  max_co2?: number;
  min_brix?: number;
  max_brix?: number;
  hourly_analysis: any[];
}

interface LocalBatch {
  id: string;
  batch_number: string;
  flavour: number;
  start_datetime: string;
  stop_datetime?: string;
  control_ta?: number;
  control_brix?: number;
  control_co2?: number;
  min_ta?: number;
  max_ta?: number;
  min_co2?: number;
  max_co2?: number;
  min_brix?: number;
  max_brix?: number;
  hourly_analysis: any[];
  lastModified: string;
  status: string;
  originalBatchId?: number;
  isEditingExisting?: boolean;
}

interface AnalysisCard {
  id: string | number;
  analysisId?: number;
  serial: number;
  focusOnRender?: boolean;
  initialData: {
    prod_date?: string;
    prod_time?: string;
    co2?: string;
    t_acid?: string;
    brix?: string;
    line?: string;
    bb_date?: string;
    grade?: string;
  };
}

interface BatchEditorProps {
  batchId: string | number | null;
  onBack: () => void;
  masterData: MasterData;
}

interface BatchData {
  batchNumber: string;
  flavour: string;
  startTime: string;
  stopTime: string;
  controlTA: string;
  controlBrix: string;
  controlCO2: string;
  minTA: string;
  maxTA: string;
  minCO2: string;
  maxCO2: string;
  minBrix: string;
  maxBrix: string;
}

interface BatchType {
  isNew: boolean;
  isApiBatch: boolean;
  isDraft: boolean;
  originalBatchId?: number;
  shouldUpdate: boolean;
}

export function BatchEditor({ batchId, onBack, masterData }: BatchEditorProps) {
  const { showToast } = useToast();
  const [analysisCards, setAnalysisCards] = useState<AnalysisCard[]>([]);
  const [currentDraftData, setCurrentDraftData] = useState<LocalBatch | null>(null);
  const [batchData, setBatchData] = useState<BatchData>({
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

  // Batch type determination helper
  const getBatchType = (id: string | number | null, draftData?: LocalBatch | null): BatchType => {
    if (!id) {
      return { isNew: true, isApiBatch: false, isDraft: false, shouldUpdate: false };
    }

    const isNumeric = typeof id === 'number' || /^\d+$/.test(String(id));
    if (isNumeric) {
      return {
        isNew: false,
        isApiBatch: true,
        isDraft: false,
        shouldUpdate: true,
        originalBatchId: parseInt(String(id))
      };
    }

    // Draft ID - check if it's editing an existing API batch
    const isEditingExisting = draftData?.isEditingExisting && draftData?.originalBatchId;
    return {
      isNew: false,
      isApiBatch: false,
      isDraft: true,
      shouldUpdate: !!isEditingExisting,
      originalBatchId: isEditingExisting ? draftData?.originalBatchId : undefined
    };
  };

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
      const drafts: LocalBatch[] = JSON.parse(localStorage.getItem('batchDrafts') || '[]');
      const localBatch = drafts.find(b => b.id === batchId);

      if (localBatch) {
        setCurrentDraftData(localBatch);
        setBatchData({
          batchNumber: localBatch.batch_number || "",
          flavour: String(localBatch.flavour || ""),
          startTime: localBatch.start_datetime ? new Date(localBatch.start_datetime).toISOString().slice(0, 16) : "",
          stopTime: localBatch.stop_datetime ? new Date(localBatch.stop_datetime).toISOString().slice(0, 16) : "",
          controlTA: String(localBatch.control_ta || ""),
          controlBrix: String(localBatch.control_brix || ""),
          controlCO2: String(localBatch.control_co2 || ""),
          minTA: String(localBatch.min_ta || ""),
          maxTA: String(localBatch.max_ta || ""),
          minCO2: String(localBatch.min_co2 || ""),
          maxCO2: String(localBatch.max_co2 || ""),
          minBrix: String(localBatch.min_brix || ""),
          maxBrix: String(localBatch.max_brix || "")
        });
        setAnalysisCards(localBatch.hourly_analysis || []);
        return;
      }

      // Try to load from API
      const response: Batch = await fetchFromAPIWithAuth(`/api/lab/batches/${batchId}/`);
      setBatchData({
        batchNumber: response.batch_number || '',
        flavour: String(response.flavour || ''),
        startTime: response.start_datetime ? new Date(response.start_datetime).toISOString().slice(0, 16) : '',
        stopTime: response.stop_datetime ? new Date(response.stop_datetime).toISOString().slice(0, 16) : '',
        controlTA: String(response.control_ta || ''),
        controlBrix: String(response.control_brix || ''),
        controlCO2: String(response.control_co2 || ''),
        minTA: String(response.min_ta || ''),
        maxTA: String(response.max_ta || ''),
        minCO2: String(response.min_co2 || ''),
        maxCO2: String(response.max_co2 || ''),
        minBrix: String(response.min_brix || ''),
        maxBrix: String(response.max_brix || '')
      });

      // Convert API hourly analysis to cards format
      const hourlyAnalysis = response.hourly_analysis || [];
      const convertedCards: AnalysisCard[] = hourlyAnalysis.map((analysis: any, index: number) => ({
        id: analysis.id || Date.now() + index,
        analysisId: analysis.id,
        serial: index + 1,
        initialData: {
          prod_date: analysis.prod_date,
          prod_time: analysis.prod_time?.slice(0, 5),
          co2: String(analysis.co2 || ''),
          t_acid: String(analysis.t_acid || ''),
          brix: String(analysis.brix || ''),
          line: String(analysis.line || ''),
          bb_date: analysis.bb_date,
          grade: String(analysis.grade || '')
        }
      }));
      setAnalysisCards(convertedCards);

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
    const draftData: LocalBatch = {
      id: String(draftId),
      batch_number: batchData.batchNumber,
      flavour: parseInt(batchData.flavour) || 0,
      start_datetime: batchData.startTime,
      stop_datetime: batchData.stopTime,
      control_ta: parseFloat(batchData.controlTA) || undefined,
      control_brix: parseFloat(batchData.controlBrix) || undefined,
      control_co2: parseFloat(batchData.controlCO2) || undefined,
      min_ta: parseFloat(batchData.minTA) || undefined,
      max_ta: parseFloat(batchData.maxTA) || undefined,
      min_co2: parseFloat(batchData.minCO2) || undefined,
      max_co2: parseFloat(batchData.maxCO2) || undefined,
      min_brix: parseFloat(batchData.minBrix) || undefined,
      max_brix: parseFloat(batchData.maxBrix) || undefined,
      hourly_analysis: analysisCards,
      lastModified: new Date().toISOString(),
      status: 'draft',
      // Preserve original batch info for proper update logic
      originalBatchId: isApiBatch ? parseInt(String(batchId)) : undefined,
      isEditingExisting: isApiBatch
    };

    const drafts: LocalBatch[] = JSON.parse(localStorage.getItem('batchDrafts') || '[]');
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

  const handleAnalysisUpdate = (cardId: string | number, cardData: any) => {
    setAnalysisCards(prev => prev.map(card =>
      card.id === cardId ? { ...card, initialData: cardData } : card
    ));
  };

  const addAnalysisCard = (insertIndex: number = analysisCards.length, initialData: any = {}) => {
    const newCard: AnalysisCard = {
      id: Date.now() + Math.random(),
      analysisId: undefined,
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

  const deleteAnalysisCard = (id: string | number) => {
    setAnalysisCards((prev) => {
      const filtered = prev.filter((c) => c.id !== id);
      return filtered.map((card, index) => ({
        ...card,
        serial: index + 1
      }));
    });
  };

  const duplicateAnalysisCard = (id: string | number, cardData: any) => {
    const index = analysisCards.findIndex((c) => c.id === id);
    if (index > -1) {
      addAnalysisCard(index + 1, cardData);
    }
  };

  const handleInputChange = (field: keyof BatchData, value: string) => {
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
            const flavourObj = masterData.flavoursById?.[parseInt(batchData.flavour)];
            if (flavourObj && data.prod_date) {
              // Use simple 6-month default shelf life calculation
              const prodDate = new Date(data.prod_date);
              const bbDate = new Date(prodDate);
              bbDate.setMonth(bbDate.getMonth() + 6); // Default 6 months shelf life
              bb_date = bbDate.toISOString().split('T')[0];
            }
          } catch (error) {
            console.warn('Failed to calculate bb_date:', error);
          }
        }

        const analysisData: any = {
          co2: parseFloat(data.co2 || '0'),
          t_acid: parseFloat(data.t_acid || '0'),
          brix: data.brix ? parseFloat(data.brix) : null,
          grade: parseInt(data.grade || '0'),
          bb_date: bb_date,  // Calculated or provided
          prod_date: data.prod_date,  // Required field
          line: parseInt(data.line || '0'),  // Required field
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

      if (shouldUpdate) {
        // Update existing batch with PUT
        const targetId = originalBatchId || parseInt(String(batchId));
        submitted = await fetchFromAPIWithAuth(`/api/lab/batches/${targetId}/`, {
          method: 'PUT',
          body: JSON.stringify(payload)
        });
      } else {
        // Create new batch with POST
        submitted = await fetchFromAPIWithAuth('/api/lab/batches/', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
      }

      const action = shouldUpdate ? 'updated' : 'created';
      showToast(`Batch "${submitted.batch_number}" ${action} successfully!`, 'success');

      // Remove related draft if any
      const drafts: LocalBatch[] = JSON.parse(localStorage.getItem('batchDrafts') || '[]');
      const filtered = drafts.filter(d => d.batch_number !== batchData.batchNumber || d.start_datetime !== batchData.startTime);
      localStorage.setItem('batchDrafts', JSON.stringify(filtered));

      onBack();
    } catch (error: any) {
      console.error('Failed to submit batch:', error);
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
      if (isApiBatch) {
        const numericId = parseInt(String(batchId));
        await fetchFromAPIWithAuth(`/api/lab/batches/${numericId}/`, { method: 'DELETE' });
        showToast('Batch deleted successfully', 'success');
      } else {
        const drafts: LocalBatch[] = JSON.parse(localStorage.getItem('batchDrafts') || '[]');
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
    min_brix: parseFloat(batchData.minBrix) || undefined,
    max_brix: parseFloat(batchData.maxBrix) || undefined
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
                {masterData.flavours.map(f =>
                  <option key={f.id} value={f.id}>{f.display_name}</option>
                )}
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
            {analysisCards.map((card) =>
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
            )}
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