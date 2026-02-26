// @ts-nocheck
'use client';

import React from 'react';
import { createRoot } from 'react-dom/client';

const ReactDOM = { createRoot };

function fetchFromAPI(...args) {
  return window.fetchFromAPI(...args);
}

function fetchFromAPIWithAuth(...args) {
  return window.fetchFromAPIWithAuth(...args);
}

// API Configuration
    const API_ENDPOINTS = {
        batches: '/api/lab/batches/',
        hourlyAnalysis: '/api/lab/hourly-analysis/',
        flavours: '/api/trace/flavours/',
        lines: '/api/trace/lines/',
        grades: '/api/trace/grades/',
        checkExpiry: '/api/trace/check-expiry/',
    };

    // Toast Context (from shipments.html)
    const ToastContext = React.createContext();

    function useToast() {
        const context = React.useContext(ToastContext);
        if (!context) throw new Error('useToast must be used within ToastProvider');
        return context;
    }

    function ToastProvider({ children }) {
        const [toasts, setToasts] = React.useState([]);

        const showToast = (message, type = 'info') => {
            const id = Date.now();
            setToasts(prev => [...prev, { id, message, type }]);
            setTimeout(() => {
                setToasts(prev => prev.filter(t => t.id !== id));
            }, 3000);
        };

        return React.createElement(ToastContext.Provider, { value: { showToast } },
            children,
            React.createElement('div', { className: 'fixed top-20 right-4 z-[9999] space-y-2' },
                toasts.map(toast => 
                    React.createElement('div', {
                        key: toast.id,
                        className: `animate-slide-in px-4 py-3 rounded-lg shadow-lg flex items-center gap-2 text-white ${
                            toast.type === 'success' ? 'bg-green-500' :
                            toast.type === 'error' ? 'bg-red-500' :
                            toast.type === 'warning' ? 'bg-amber-500' :
                            'bg-blue-500'
                        }`
                    },
                        React.createElement('span', null, toast.message)
                    )
                )
            )
        );
    }

    // Utility functions
    function formatDateDDMMYYYY(dateStr) {
        if (!dateStr) return "";
        const [year, month, day] = dateStr.split("-");
        return `${day}/${month}/${year}`;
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
        const [masterData, setMasterData] = React.useState({
            grades: [],
            lines: [],
            flavours: []
        });
        const [loading, setLoading] = React.useState(true);

        React.useEffect(() => {
            const loadMasterData = async () => {
                try {
                    // Check localStorage cache first
                    if (masterDataCache.load() && masterDataCache.isValid()) {
                        setMasterData(masterDataCache.data);
                        setLoading(false);
                        return;
                    }

                    const [gradesRes, linesRes, flavoursRes] = await Promise.all([
                        fetchFromAPIWithAuth(API_ENDPOINTS.grades),
                        fetchFromAPIWithAuth(API_ENDPOINTS.lines),
                        fetchFromAPIWithAuth(API_ENDPOINTS.flavours)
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
                } catch (error) {
                    console.error('Failed to load master data:', error);
                    showGlobalApiError('Failed to load master data');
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

    // Hourly Analysis Card Component (equivalent to PalletCard in shipments)
    function HourlyAnalysisCard({ id, serial, onDelete, onDuplicate, focusOnRender, initialData = {}, onUpdate, masterData, batchFlavour, batchRanges, batchNumber }) {
        const [prodDate, setProdDate] = React.useState(initialData.prod_date || "");
        const [prodTime, setProdTime] = React.useState(initialData.prod_time || "");
        const [co2, setCo2] = React.useState(initialData.co2 || "");
        const [tAcid, setTAcid] = React.useState(initialData.t_acid || "");
        const [brix, setBrix] = React.useState(initialData.brix || "");
        const [line, setLine] = React.useState(initialData.line || "");
        const [grade, setGrade] = React.useState(initialData.grade || "");
        const [gradeOverridden, setGradeOverridden] = React.useState(false);

        const cardRef = React.useRef(null);

        React.useEffect(() => {
            if (focusOnRender) {
                cardRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
            }
        }, [focusOnRender]);

        // Auto-calculate best before date when production date changes using frontend logic
        const [bbDate, setBbDate] = React.useState(initialData.bb_date || '');
        React.useEffect(() => {
            if (prodDate && batchFlavour) {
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

        // Auto-calculate grade based on batch ranges and measured values - pause when manually overridden
        React.useEffect(() => {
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
        React.useEffect(() => {
            if (gradeOverridden) {
                setGradeOverridden(false);
            }
        }, [co2, tAcid, brix]);

        React.useEffect(() => {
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
        const formatDateDDMMYY = (dateStr) => {
            if (!dateStr) return "";
            const [year, month, day] = dateStr.split("-");
            return `${day}${month}${year.slice(-2)}`;
        };
        const bbFormatted = formatDateDDMMYY(bbDate);
        const prodFormatted = formatDateDDMMYY(prodDate);
        const lineCode = masterData.linesById?.[line]?.line || '?';
        const dateCode = `BB${bbFormatted || "??"}${batchNumber || "??"}\n${prodFormatted || "??"}${lineCode}${prodTime ? prodTime.slice(0, 5) : "??"}`;

        const isComplete = prodDate && prodTime && co2 && tAcid && line && grade;
        const selectedGrade = masterData.gradesById?.[parseInt(grade)];

        return React.createElement('div', {
            ref: cardRef,
            className: `group relative rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-4 shadow-sm hover:shadow-md dark:shadow-none dark:hover:shadow-none transition-all duration-300 w-full border-l-4 ${
                isComplete ? 'border-l-green-500 dark:border-l-green-400' : 'border-l-amber-400 dark:border-l-amber-300'
            }`
        },
            React.createElement('div', { className: 'flex items-center justify-between mb-4' },
                React.createElement('h1', { className: 'text-lg font-bold text-gray-900 dark:text-gray-100' },
                    (prodTime && prodDate) ? `${prodTime.slice(0, 5)} ${formatDateDDMMMYYYY(prodDate)}` : 
                    prodDate ? formatDateDDMMMYYYY(prodDate) : 'Set Date'
                ),
                React.createElement('div', { className: 'relative min-w-[120px]' },
                    React.createElement('label', { className: 'absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500 z-10' }, 'Grade'),
                    React.createElement('select', {
                        value: grade,
                        onChange: (e) => {
                            setGrade(e.target.value);
                            setGradeOverridden(true);
                        },
                        className: 'w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors font-bold text-center'
                    },
                        React.createElement('option', { value: '' }, 'Select Grade'),
                        masterData.grades.map(g => 
                            React.createElement('option', { key: g.id, value: g.id }, `${g.grade} - ${g.name}`)
                        )
                    )
                )
            ),

            React.createElement('div', { className: 'space-y-3 mt-6' },
                // First row: Date, Line, Time
                React.createElement('div', { className: 'grid grid-cols-5 gap-3' },
                    React.createElement('div', { className: 'relative col-span-2' },
                        React.createElement('label', { className: 'absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500 z-10' }, 'Date'),
                        React.createElement('input', {
                            type: 'date',
                            value: prodDate,
                            onChange: (e) => setProdDate(e.target.value),
                            className: 'w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                        })
                    ),
                    React.createElement('div', { className: 'relative col-span-1' },
                        React.createElement('label', { className: 'absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500 z-10' }, 'Line'),
                        React.createElement('select', {
                            value: line,
                            onChange: (e) => setLine(e.target.value),
                            className: 'w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                        },
                            React.createElement('option', { value: '' }, '-'),
                            masterData.lines.map(l => 
                                React.createElement('option', { key: l.id, value: l.id }, l.line)
                            )
                        )
                    ),
                    React.createElement('div', { className: 'relative col-span-2' },
                        React.createElement('label', { className: 'absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500 z-10' }, 'Time'),
                        React.createElement('input', {
                            type: 'time',
                            value: prodTime,
                            onChange: (e) => setProdTime(e.target.value),
                            className: 'w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                        })
                    )
                ),

                // Second row: CO2, TA, Brix (if applicable)
                batchFlavour?.sugar ? (
                    React.createElement('div', { className: 'grid grid-cols-3 gap-3' },
                        React.createElement('div', { className: 'relative' },
                            React.createElement('label', { className: 'absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500 z-10' }, 'CO₂'),
                            React.createElement('input', {
                                type: 'number',
                                step: '0.01',
                                value: co2,
                                onChange: (e) => setCo2(e.target.value),
                                placeholder: 'CO₂',
                                className: 'w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                            })
                        ),
                        React.createElement('div', { className: 'relative' },
                            React.createElement('label', { className: 'absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500 z-10' }, 'TA'),
                            React.createElement('input', {
                                type: 'number',
                                step: '0.01',
                                value: tAcid,
                                onChange: (e) => setTAcid(e.target.value),
                                placeholder: 'TA',
                                className: 'w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                            })
                        ),
                        React.createElement('div', { className: 'relative' },
                            React.createElement('label', { className: 'absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500 z-10' }, 'Brix'),
                            React.createElement('input', {
                                type: 'number',
                                step: '0.01',
                                value: brix,
                                onChange: (e) => setBrix(e.target.value),
                                placeholder: 'Brix',
                                className: 'w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                            })
                        )
                    )
                ) : (
                    React.createElement('div', { className: 'grid grid-cols-2 gap-3' },
                        React.createElement('div', { className: 'relative' },
                            React.createElement('label', { className: 'absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500 z-10' }, 'CO₂'),
                            React.createElement('input', {
                                type: 'number',
                                step: '0.01',
                                value: co2,
                                onChange: (e) => setCo2(e.target.value),
                                placeholder: 'CO₂',
                                className: 'w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                            })
                        ),
                        React.createElement('div', { className: 'relative' },
                            React.createElement('label', { className: 'absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500 z-10' }, 'TA'),
                            React.createElement('input', {
                                type: 'number',
                                step: '0.01',
                                value: tAcid,
                                onChange: (e) => setTAcid(e.target.value),
                                placeholder: 'TA',
                                className: 'w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                            })
                        )
                    )
                )
            ),

            // Date Code Information
            React.createElement('div', { className: 'mt-4 p-3 rounded-xl bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-600 border border-gray-200 dark:border-gray-600' },
                React.createElement('h3', { className: 'text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide mb-2 text-center' }, 'Date Code Information'),
                React.createElement('p', { 
                    className: 'text-sm font-mono whitespace-pre-line text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-800 p-2 rounded-lg border text-center'
                }, dateCode)
            ),

            React.createElement('div', { className: 'flex gap-2 mt-4 pt-3 border-t border-gray-200 dark:border-gray-600' },
                React.createElement('button', {
                    onClick: () => onDelete(id),
                    className: 'flex-1 px-3 py-2 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-800/30 text-red-700 dark:text-red-300 rounded-md transition-colors text-sm font-medium border border-red-200 dark:border-red-700'
                }, 'Delete'),
                React.createElement('button', {
                    onClick: handleDuplicate,
                    className: 'flex-1 px-3 py-2 bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/20 dark:hover:bg-blue-800/30 text-blue-700 dark:text-blue-300 rounded-md transition-colors text-sm font-medium border border-blue-200 dark:border-blue-700'
                }, 'Duplicate')
            )
        );
    }

    // Batch Editor Component (equivalent to ShipmentEditor)
    function BatchEditor({ batchId, onBack, masterData }) {
        const { showToast } = useToast();
        const [analysisCards, setAnalysisCards] = React.useState([]);
        const [currentDraftData, setCurrentDraftData] = React.useState(null);
        const [batchData, setBatchData] = React.useState({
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
        const [loading, setLoading] = React.useState(false);

        // Load batch data if editing
        React.useEffect(() => {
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
                const response = await fetchFromAPIWithAuth(`${API_ENDPOINTS.batches}${batchId}/`);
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

            } catch (error) {
                console.error('Failed to load batch:', error);
                showToast('Failed to load batch data', 'error');
            } finally {
                setLoading(false);
            }
        };

        // Auto-save to localStorage (drafts only)
        React.useEffect(() => {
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

            //if (!batchData.startTime) {
            //    showToast('Start time is required', 'error');
            //    return;
            //}

            if (analysisCards.length === 0) {
                showToast('At least one lab log is required', 'error');
                return;
            }

            // Validate required range fields
            //if (!batchData.minTA || !batchData.maxTA || !batchData.minCO2 || !batchData.maxCO2) {
            //    showToast('All target range fields (Min/Max TA and CO₂) are required', 'error');
            //    return;
            //}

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
                            if (flavourObj && data.prod_date) {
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
                
                if (shouldUpdate) {
                    // Update existing batch with PUT
                    const targetId = originalBatchId || parseInt(batchId);
                    submitted = await fetchFromAPIWithAuth(`${API_ENDPOINTS.batches}${targetId}/`, { 
                        method: 'PUT', 
                        body: JSON.stringify(payload) 
                    });
                } else {
                    // Create new batch with POST
                    submitted = await fetchFromAPIWithAuth(API_ENDPOINTS.batches, { 
                        method: 'POST', 
                        body: JSON.stringify(payload) 
                    });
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
                if (isApiBatch) {
                    const numericId = parseInt(batchId);
                    await fetchFromAPIWithAuth(`${API_ENDPOINTS.batches}${numericId}/`, { method: 'DELETE' });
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
            return React.createElement('div', { className: 'flex items-center justify-center min-h-screen' },
                React.createElement('div', { className: 'text-center' },
                    React.createElement('div', { className: 'animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4' }),
                    React.createElement('p', { className: 'text-gray-600 dark:text-gray-400' }, 'Loading batch...')
                )
            );
        }

        return React.createElement('div', { className: 'min-h-full' },
            // Header
            React.createElement('div', { className: 'sticky top-0 bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm border-b border-gray-200/50 dark:border-gray-700/50 z-10' },
                React.createElement('div', { className: 'max-w-7xl mx-auto px-4 py-3' },
                    React.createElement('div', { className: 'flex items-center gap-3' },
                        React.createElement('button', {
                            onClick: onBack,
                            className: 'p-2 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 rounded-lg transition-colors'
                        }, '← Back'),
                        React.createElement('div', null,
                            React.createElement('h1', { className: 'text-lg font-semibold text-gray-900 dark:text-gray-100' }, getTitle()),
                            React.createElement('p', { className: 'text-sm text-gray-500 dark:text-gray-400' },
                                `${analysisCards.length} ${analysisCards.length === 1 ? 'lab log' : 'lab logs'} created`
                            )
                        )
                    )
                )
            ),

            // Main Content
            React.createElement('div', { className: 'max-w-7xl mx-auto px-4 py-6' },
                // Batch Details Form
                React.createElement('div', { className: 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 shadow-sm dark:shadow-none mb-6' },
                    React.createElement('h2', { className: 'text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4' }, 'Batch Details'),
                    
                    // Row 1: Flavour and Batch Number
                    React.createElement('div', { className: 'grid grid-cols-5 gap-3 mb-4' },
                        React.createElement('div', { className: 'relative col-span-3' },
                            React.createElement('label', { className: 'absolute -top-2 left-3 text-sm bg-white dark:bg-gray-800 px-1 text-gray-600 dark:text-gray-300 z-20' }, 'Flavour'),
                            React.createElement('select', {
                                value: batchData.flavour,
                                onChange: (e) => handleInputChange('flavour', e.target.value),
                                className: 'w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2.5 text-base bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                            },
                                React.createElement('option', { value: '' }, 'Select Flavour'),
                                masterData.flavours.map(f => 
                                    React.createElement('option', { key: f.id, value: f.id }, f.display_name)
                                )
                            )
                        ),
                        React.createElement('div', { className: 'relative col-span-2' },
                            React.createElement('label', { className: 'absolute -top-2 left-3 text-sm bg-white dark:bg-gray-800 px-1 text-gray-600 dark:text-gray-300 z-20' }, 'Batch Number'),
                            React.createElement('input', {
                                type: 'text',
                                value: batchData.batchNumber,
                                onChange: (e) => handleInputChange('batchNumber', e.target.value),
                                className: 'w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2.5 text-base bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors',
                                placeholder: 'KN01X'
                            })
                        )
                    ),

                    // Row 2: Start Time and Stop Time
                    React.createElement('div', { className: 'grid grid-cols-2 gap-3 mb-4' },
                        React.createElement('div', { className: 'relative' },
                            React.createElement('label', { className: 'absolute -top-2 left-3 text-sm bg-white dark:bg-gray-800 px-1 text-gray-600 dark:text-gray-300 z-20' }, 'Start Time'),
                            React.createElement('input', {
                                type: 'datetime-local',
                                value: batchData.startTime,
                                onChange: (e) => handleInputChange('startTime', e.target.value),
                                className: 'w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2.5 text-base bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                            })
                        ),
                        React.createElement('div', { className: 'relative' },
                            React.createElement('label', { className: 'absolute -top-2 left-3 text-sm bg-white dark:bg-gray-800 px-1 text-gray-600 dark:text-gray-300 z-20' }, 'Stop Time'),
                            React.createElement('input', {
                                type: 'datetime-local',
                                value: batchData.stopTime,
                                onChange: (e) => handleInputChange('stopTime', e.target.value),
                                className: 'w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2.5 text-base bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                            })
                        )
                    ),

                    // Row 3: Control Target Group
                    React.createElement('div', { className: 'mb-4' },
                        React.createElement('h3', { className: 'text-xs text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-2' }, 'control target'),
                        React.createElement('div', { className: 'grid grid-cols-3 gap-3 p-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg border border-gray-200 dark:border-gray-600' },
                            React.createElement('div', { className: 'relative' },
                                React.createElement('label', { className: 'absolute -top-2 left-3 text-sm bg-gray-50 dark:bg-gray-700 px-1 text-gray-600 dark:text-gray-300 z-20' }, 'CO₂'),
                                React.createElement('input', {
                                    type: 'number',
                                    step: '0.01',
                                    value: batchData.controlCO2,
                                    onChange: (e) => handleInputChange('controlCO2', e.target.value),
                                    className: 'w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2.5 text-base bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                                })
                            ),
                            React.createElement('div', { className: 'relative' },
                                React.createElement('label', { className: 'absolute -top-2 left-3 text-sm bg-gray-50 dark:bg-gray-700 px-1 text-gray-600 dark:text-gray-300 z-20' }, 'TA'),
                                React.createElement('input', {
                                    type: 'number',
                                    step: '0.01',
                                    value: batchData.controlTA,
                                    onChange: (e) => handleInputChange('controlTA', e.target.value),
                                    className: 'w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2.5 text-base bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                                })
                            ),
                            batchFlavour?.sugar && React.createElement('div', { className: 'relative' },
                                React.createElement('label', { className: 'absolute -top-2 left-3 text-sm bg-gray-50 dark:bg-gray-700 px-1 text-gray-600 dark:text-gray-300 z-20' }, 'Brix'),
                                React.createElement('input', {
                                    type: 'number',
                                    step: '0.01',
                                    value: batchData.controlBrix,
                                    onChange: (e) => handleInputChange('controlBrix', e.target.value),
                                    className: 'w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2.5 text-base bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                                })
                            )
                        )
                    ),

                    // Row 4: Target Range Group
                    React.createElement('div', null,
                        React.createElement('h3', { className: 'text-xs text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-2' }, 'target range'),
                        React.createElement('div', { className: 'p-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg border border-gray-200 dark:border-gray-600 space-y-3' },
                            // Min values row
                            React.createElement('div', { className: 'grid grid-cols-3 gap-3' },
                                React.createElement('div', { className: 'relative' },
                                    React.createElement('label', { className: 'absolute -top-2 left-3 text-sm bg-gray-50 dark:bg-gray-700 px-1 text-gray-600 dark:text-gray-300 z-20' }, 'Min CO₂'),
                                    React.createElement('input', {
                                        type: 'number',
                                        step: '0.01',
                                        value: batchData.minCO2,
                                        onChange: (e) => handleInputChange('minCO2', e.target.value),
                                        className: 'w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2.5 text-base bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                                    })
                                ),
                                React.createElement('div', { className: 'relative' },
                                    React.createElement('label', { className: 'absolute -top-2 left-3 text-sm bg-gray-50 dark:bg-gray-700 px-1 text-gray-600 dark:text-gray-300 z-20' }, 'Min TA'),
                                    React.createElement('input', {
                                        type: 'number',
                                        step: '0.01',
                                        value: batchData.minTA,
                                        onChange: (e) => handleInputChange('minTA', e.target.value),
                                        className: 'w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2.5 text-base bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                                    })
                                ),
                                batchFlavour?.sugar && React.createElement('div', { className: 'relative' },
                                    React.createElement('label', { className: 'absolute -top-2 left-3 text-sm bg-gray-50 dark:bg-gray-700 px-1 text-gray-600 dark:text-gray-300 z-20' }, 'Min Brix'),
                                    React.createElement('input', {
                                        type: 'number',
                                        step: '0.01',
                                        value: batchData.minBrix,
                                        onChange: (e) => handleInputChange('minBrix', e.target.value),
                                        className: 'w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2.5 text-base bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                                    })
                                )
                            ),
                            // Max values row
                            React.createElement('div', { className: 'grid grid-cols-3 gap-3' },
                                React.createElement('div', { className: 'relative' },
                                    React.createElement('label', { className: 'absolute -top-2 left-3 text-sm bg-gray-50 dark:bg-gray-700 px-1 text-gray-600 dark:text-gray-300 z-20' }, 'Max CO₂'),
                                    React.createElement('input', {
                                        type: 'number',
                                        step: '0.01',
                                        value: batchData.maxCO2,
                                        onChange: (e) => handleInputChange('maxCO2', e.target.value),
                                        className: 'w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2.5 text-base bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                                    })
                                ),
                                React.createElement('div', { className: 'relative' },
                                    React.createElement('label', { className: 'absolute -top-2 left-3 text-sm bg-gray-50 dark:bg-gray-700 px-1 text-gray-600 dark:text-gray-300 z-20' }, 'Max TA'),
                                    React.createElement('input', {
                                        type: 'number',
                                        step: '0.01',
                                        value: batchData.maxTA,
                                        onChange: (e) => handleInputChange('maxTA', e.target.value),
                                        className: 'w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2.5 text-base bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                                    })
                                ),
                                batchFlavour?.sugar && React.createElement('div', { className: 'relative' },
                                    React.createElement('label', { className: 'absolute -top-2 left-3 text-sm bg-gray-50 dark:bg-gray-700 px-1 text-gray-600 dark:text-gray-300 z-20' }, 'Max Brix'),
                                    React.createElement('input', {
                                        type: 'number',
                                        step: '0.01',
                                        value: batchData.maxBrix,
                                        onChange: (e) => handleInputChange('maxBrix', e.target.value),
                                        className: 'w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2.5 text-base bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                                    })
                                )
                            )
                        )
                    )
                ),

                // Hourly Analysis Section
                analysisCards.length === 0 ? (
                    React.createElement('div', { className: 'text-center py-16' },
                        React.createElement('div', { className: 'w-20 h-20 mx-auto mb-4 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center' },
                            React.createElement('span', { className: 'text-3xl' }, '🧪')
                        ),
                        React.createElement('h2', { className: 'text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2' }, 'No lab logs yet'),
                        React.createElement('p', { className: 'text-gray-600 dark:text-gray-400 mb-6' }, 'Add hourly analysis data to this batch'),
                        React.createElement('button', {
                            onClick: () => addAnalysisCard(),
                            className: 'bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-600 text-white px-6 py-3 rounded-md font-medium transition-colors border border-green-600 dark:border-green-700'
                        }, '+ Add First Lab Log')
                    )
                ) : (
                    React.createElement('div', { className: 'grid gap-4 grid-cols-1 lg:grid-cols-2 xl:grid-cols-3' },
                        analysisCards.map((card) => 
                            React.createElement(HourlyAnalysisCard, {
                                key: card.id,
                                ...card,
                                onDelete: deleteAnalysisCard,
                                onDuplicate: duplicateAnalysisCard,
                                onUpdate: handleAnalysisUpdate,
                                masterData: masterData,
                                batchFlavour: batchFlavour,
                                batchRanges: batchRanges,
                                batchNumber: batchData.batchNumber
                            })
                        )
                    )
                ),

                // Add Lab Log Button
                React.createElement('div', { className: 'mt-6 pt-4 border-t border-gray-200 dark:border-gray-700' },
                    React.createElement('button', {
                        onClick: () => addAnalysisCard(),
                        className: 'w-full bg-green-50 hover:bg-green-100 dark:bg-green-900/20 dark:hover:bg-green-800/30 text-green-700 dark:text-green-300 py-3 rounded-lg transition-colors font-medium border border-green-200 dark:border-green-700 border-dashed'
                    }, analysisCards.length > 0 ? '+ Add Another Lab Log' : '+ Add First Lab Log')
                ),
                
                // Action Buttons
                React.createElement('div', { className: 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 shadow-sm dark:shadow-none mt-6' },
                    React.createElement('div', { className: 'flex flex-col sm:flex-row gap-3 sm:justify-end' },
                        React.createElement('button', {
                            onClick: handleDelete,
                            disabled: loading,
                            className: 'px-6 py-3 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-800/30 text-red-700 dark:text-red-300 rounded-lg transition-colors font-medium border border-red-200 dark:border-red-700 disabled:opacity-50 order-3 sm:order-1'
                        }, 'Delete'),
                        React.createElement('button', {
                            onClick: handleSave,
                            disabled: loading,
                            className: 'px-6 py-3 bg-gray-50 hover:bg-gray-100 dark:bg-gray-800/50 dark:hover:bg-gray-700/50 text-gray-700 dark:text-gray-300 rounded-lg transition-colors font-medium border border-gray-200 dark:border-gray-600 disabled:opacity-50 order-2'
                        }, 'Save Draft'),
                        React.createElement('button', {
                            onClick: handleSubmit,
                            disabled: loading,
                            className: 'px-6 py-3 bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-600 text-white rounded-lg transition-colors font-medium border border-green-600 dark:border-green-700 disabled:opacity-50 order-1 sm:order-3'
                        }, (() => {
                            if (loading) return 'Submitting...';
                            const { shouldUpdate } = getBatchType(batchId, currentDraftData);
                            return shouldUpdate ? 'Update' : 'Submit';
                        })())
                    )
                )
            )
        );
    }

    // Batch List Component
    function BatchList({ onViewBatch, onEditBatch, onNewBatch, masterData }) {
        const { showToast } = useToast();
        const [batches, setBatches] = React.useState([]);
        const [loading, setLoading] = React.useState(false);
        const [page, setPage] = React.useState(1);
        const [hasMore, setHasMore] = React.useState(false);

        React.useEffect(() => {
            loadBatches();
        }, []);

        const loadBatches = async (pageNum = 1) => {
            setLoading(true);
            try {
                const response = await fetchFromAPIWithAuth(`${API_ENDPOINTS.batches}?page=${pageNum}`);
                
                if (pageNum === 1) {
                    setBatches(response.results || []);
                } else {
                    setBatches(prev => [...prev, ...(response.results || [])]);
                }
                
                setHasMore(!!response.next);
                setPage(pageNum);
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
                await fetchFromAPIWithAuth(`${API_ENDPOINTS.batches}${batch.id}/`, { method: 'DELETE' });
                setBatches(prev => prev.filter(b => b.id !== batch.id));
                showGlobalApiSuccess('Batch deleted');
            } catch (error) {
                showGlobalApiError('Failed to delete batch');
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
                
                if (type === 'draft') {
                    const startTime = batch.start_datetime 
                        ? formatDateDDMMYYYY(batch.start_datetime.split('T')[0]) 
                        : 'No Date';
                    return `${flavour} - ${batchNumber} (${startTime})`;
                } else {
                    const startTime = batch.start_datetime 
                        ? formatDateDDMMYYYY(batch.start_datetime.split('T')[0]) 
                        : 'No Date';
                    return `${flavour} - ${batchNumber} (${startTime})`;
                }
            };
            
            return React.createElement('div', {
                className: 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 shadow-sm hover:shadow-md dark:shadow-none dark:hover:shadow-none transition-all duration-200 cursor-pointer',
                onClick: () => onViewBatch(batch.id)
            },
                React.createElement('div', { className: 'flex flex-col sm:flex-row sm:items-center justify-between gap-4' },
                    React.createElement('div', { className: 'flex-1' },
                        React.createElement('h3', { className: 'text-sm font-semibold text-gray-900 dark:text-gray-100 mb-2' },
                            getTitle()
                        ),
                        React.createElement('div', { className: 'flex flex-wrap gap-2 sm:gap-4 text-sm text-gray-600 dark:text-gray-300' },
                            React.createElement('span', null, `Lab Logs: ${analysisCount}`),
                            React.createElement('span', null, `Control TA: ${batch.control_ta || '-'}`),
                            React.createElement('span', null, `Control CO₂: ${batch.control_co2 || '-'}`),
                            batch.control_brix && React.createElement('span', { className: 'hidden md:inline' }, `Control Brix: ${batch.control_brix}`)
                        )
                    ),
                    React.createElement('div', { className: 'flex flex-row gap-2 sm:ml-4' },
                        React.createElement('button', {
                            onClick: (e) => {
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
                            },
                            className: 'px-3 py-1.5 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-800/30 text-red-700 dark:text-red-300 rounded-md transition-colors text-xs font-medium border border-red-200 dark:border-red-700'
                        }, 'Delete'),
                        React.createElement('button', {
                            onClick: (e) => {
                                e.stopPropagation();
                                onEditBatch(batch.id);
                            },
                            className: 'px-3 py-1.5 bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/20 dark:hover:bg-blue-800/30 text-blue-700 dark:text-blue-300 rounded-md transition-colors text-xs font-medium border border-blue-200 dark:border-blue-700'
                        }, 'Edit')
                    )
                )
            );
        };

        return React.createElement('div', { className: 'min-h-full' },
            // Header
            React.createElement('div', { className: 'sticky top-0 bg-white/95 dark:bg-gray-900/95 backdrop-blur-lg border-b border-gray-200 dark:border-gray-700 z-10' },
                React.createElement('div', { className: 'max-w-7xl mx-auto px-4 py-4' },
                    React.createElement('div', { className: 'flex items-center justify-between' },
                        React.createElement('h1', { className: 'text-lg font-bold text-gray-900 dark:text-gray-100' }, 'Laboratory Batches'),
                        React.createElement('button', {
                            onClick: onNewBatch,
                            className: 'bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-600 text-white px-3 py-2 rounded-md text-sm font-medium transition-colors border border-green-600 dark:border-green-700'
                        }, '+ New Batch')
                    )
                )
            ),

            React.createElement('div', { className: 'max-w-7xl mx-auto px-4 py-6' },
                // Drafts section
                (drafts.length > 0) && (
                    React.createElement('div', { className: 'mb-8' },
                        React.createElement('h2', { className: 'text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4' }, `Drafts (${drafts.length})`),
                        React.createElement('div', { className: 'space-y-3' },
                            drafts.map(d => React.createElement(BatchItem, { key: d.id, batch: d, type: 'draft' }))
                        )
                    )
                ),

                // Submitted section
                React.createElement('div', null,
                    React.createElement('h2', { className: 'text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4' }, 'Submitted Batches'),
                    batches.length > 0 ? (
                        React.createElement('div', null,
                            // Group batches by start date
                            (() => {
                                const groupedByDate = {};
                                batches.forEach(batch => {
                                    const date = batch.start_datetime ? batch.start_datetime.split('T')[0] : 'No Date';
                                    if (!groupedByDate[date]) {
                                        groupedByDate[date] = [];
                                    }
                                    groupedByDate[date].push(batch);
                                });

                                const sortedDates = Object.keys(groupedByDate).sort((a, b) => {
                                    if (a === 'No Date') return 1;
                                    if (b === 'No Date') return -1;
                                    return new Date(b) - new Date(a); // Most recent first
                                });

                                return sortedDates.map(date => 
                                    React.createElement('div', { key: date, className: 'mb-6' },
                                        React.createElement('h3', { 
                                            className: 'text-sm font-medium text-gray-700 dark:text-gray-300 mb-3 pb-2 border-b border-gray-200 dark:border-gray-600' 
                                        }, 
                                            date === 'No Date' ? 'No Start Date' : formatDateDDMMMYYYY(date)
                                        ),
                                        React.createElement('div', { className: 'space-y-3' },
                                            groupedByDate[date].map(b => 
                                                React.createElement(BatchItem, { key: b.id, batch: b, type: 'submitted' })
                                            )
                                        )
                                    )
                                );
                            })(),
                            hasMore && React.createElement('div', { className: 'text-center mt-6' },
                                React.createElement('button', {
                                    onClick: handleLoadMore,
                                    disabled: loading,
                                    className: 'px-4 py-2 bg-gray-50 hover:bg-gray-100 dark:bg-gray-800/50 dark:hover:bg-gray-700/50 text-gray-700 dark:text-gray-300 rounded-md transition-colors font-medium border border-gray-200 dark:border-gray-600 disabled:opacity-50'
                                }, loading ? 'Loading...' : 'Load More')
                            )
                        )
                    ) : (
                        React.createElement('div', { className: 'text-center py-12 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg' },
                            React.createElement('span', { className: 'text-6xl mb-3 block' }, '🧪'),
                            React.createElement('p', { className: 'text-gray-500 dark:text-gray-400' }, 'No submitted batches yet')
                        )
                    )
                )
            )
        );
    }

    // View Batch Component
    function ViewBatch({ batchId, onBack, masterData }) {
        const [batch, setBatch] = React.useState(null);
        const [loading, setLoading] = React.useState(true);

        React.useEffect(() => {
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
                    const res = await fetchFromAPIWithAuth(`${API_ENDPOINTS.batches}${batchId}/`);
                    setBatch(res);
                    setLoading(false);
                    return;
                } catch (e) {
                    // Not found
                }

                setBatch(null);
                setLoading(false);
            };

            loadBatch();
        }, [batchId]);

        if (loading) {
            return React.createElement('div', { className: 'flex items-center justify-center min-h-screen' },
                React.createElement('div', { className: 'text-center' },
                    React.createElement('div', { className: 'animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4' }),
                    React.createElement('p', { className: 'text-gray-600 dark:text-gray-400' }, 'Loading batch...')
                )
            );
        }

        if (!batch) {
            return React.createElement('div', { className: 'flex items-center justify-center min-h-screen' },
                React.createElement('p', { className: 'text-gray-600' }, 'Batch not found')
            );
        }

        const hourlyAnalysis = batch.hourly_analysis || [];

        return React.createElement('div', { className: 'min-h-full' },
            // Header
            React.createElement('div', { className: 'sticky top-0 bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm border-b border-gray-200/50 dark:border-gray-700/50 z-10' },
                React.createElement('div', { className: 'max-w-7xl mx-auto px-4 py-3' },
                    React.createElement('div', { className: 'flex items-center gap-3' },
                        React.createElement('button', { 
                            onClick: onBack, 
                            className: 'p-2 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 rounded-lg transition-colors' 
                        }, '← Back'),
                        React.createElement('div', null,
                            React.createElement('h1', { className: 'text-lg font-semibold text-gray-900 dark:text-gray-100' }, 
                                `${masterData.flavoursById?.[batch.flavour]?.display_name || 'Unknown'} - ${batch.batch_number || 'No Batch Number'}`
                            )
                        )
                    )
                )
            ),
            React.createElement('div', { className: 'max-w-7xl mx-auto px-4 py-6' },
                React.createElement('div', { className: 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 shadow-sm dark:shadow-none mb-6' },
                    React.createElement('h2', { className: 'text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4' }, 'Batch Information'),
                    
                    // Batch details with consistent row layout
                    React.createElement('div', { className: 'space-y-4' },
                        // Flavour and Batch Number on same line
                        React.createElement('div', { className: 'grid grid-cols-2 gap-6' },
                            React.createElement('div', null,
                                React.createElement('p', { className: 'text-sm text-gray-500 dark:text-gray-400' }, 'Flavour'),
                                React.createElement('p', { className: 'text-sm font-semibold' }, 
                                    masterData.flavoursById?.[batch.flavour]?.display_name || batch.flavour || '-'
                                )
                            ),
                            React.createElement('div', null,
                                React.createElement('p', { className: 'text-sm text-gray-500 dark:text-gray-400' }, 'Batch Number'),
                                React.createElement('p', { className: 'text-sm font-semibold' }, batch.batch_number || '-')
                            )
                        ),
                        // Start and Stop Time on same line
                        React.createElement('div', { className: 'grid grid-cols-2 gap-6' },
                            React.createElement('div', null,
                                React.createElement('p', { className: 'text-sm text-gray-500 dark:text-gray-400' }, 'Start Time'),
                                React.createElement('p', { className: 'text-sm font-semibold' }, 
                                    batch.start_datetime ? new Date(batch.start_datetime).toLocaleString('en-GB', { 
                                        day: '2-digit', month: 'short', year: 'numeric', 
                                        hour: '2-digit', minute: '2-digit', hour12: false 
                                    }) : '-'
                                )
                            ),
                            React.createElement('div', null,
                                React.createElement('p', { className: 'text-sm text-gray-500 dark:text-gray-400' }, 'Stop Time'),
                                React.createElement('p', { className: 'text-sm font-semibold' }, 
                                    batch.stop_datetime ? new Date(batch.stop_datetime).toLocaleString('en-GB', { 
                                        day: '2-digit', month: 'short', year: 'numeric', 
                                        hour: '2-digit', minute: '2-digit', hour12: false 
                                    }) : '-'
                                )
                            )
                        ),
                        // All target/control values on same line
                        React.createElement('div', null,
                            React.createElement('p', { className: 'text-sm text-gray-500 dark:text-gray-400 mb-2' }, 'Target Control Values'),
                            React.createElement('div', { className: 'flex flex-wrap gap-6 text-sm font-semibold text-gray-900 dark:text-gray-100' },
                                React.createElement('span', null, `TA: ${batch.control_ta || '-'}`),
                                React.createElement('span', null, `CO₂: ${batch.control_co2 || '-'}`),
                                batch.control_brix && React.createElement('span', null, `Brix: ${batch.control_brix}`)
                            )
                        )
                    )
                ),
                React.createElement('div', { className: 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 shadow-sm dark:shadow-none' },
                    React.createElement('h2', { className: 'text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4' }, 
                        `Hourly Analysis (${hourlyAnalysis.length})`
                    ),
                    hourlyAnalysis.length > 0 ? React.createElement('div', { className: 'grid gap-4 grid-cols-1 lg:grid-cols-2 xl:grid-cols-3' },
                        hourlyAnalysis.map((analysis, idx) => {
                            // Format datecode exactly like editor card
                            const formatDateDDMMYY = (dateStr) => {
                                if (!dateStr) return "";
                                const [year, month, day] = dateStr.split("-");
                                return `${day}${month}${year.slice(-2)}`;
                            };
                            const bbFormatted = formatDateDDMMYY(analysis.bb_date);
                            const prodFormatted = formatDateDDMMYY(analysis.prod_date);
                            const lineCode = masterData.linesById?.[analysis.line]?.line || '?';
                            const dateCode = `BB${bbFormatted || "??"}${batch.batch_number || "??"}\n${prodFormatted || "??"}${lineCode}${analysis.prod_time ? analysis.prod_time.slice(0, 5) : "??"}`;
                            
                            const selectedGrade = masterData.gradesById?.[analysis.grade];
                            const isComplete = analysis.prod_date && analysis.prod_time && analysis.co2 && analysis.t_acid && analysis.line && analysis.grade;
                            
                            return React.createElement('div', { 
                                key: analysis.id || idx, 
                                className: `rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-4 shadow-sm hover:shadow-md dark:shadow-none dark:hover:shadow-none transition-all duration-300 border-l-4 ${
                                    isComplete ? 'border-l-green-500 dark:border-l-green-400' : 'border-l-amber-400 dark:border-l-amber-300'
                                }`
                            },
                                // Title: time & date (exactly like editor card)
                                React.createElement('div', { className: 'flex items-center justify-between mb-4' },
                                    React.createElement('h1', { className: 'text-lg font-bold text-gray-900 dark:text-gray-100' },
                                        (analysis.prod_time && analysis.prod_date) ? 
                                            `${analysis.prod_time.slice(0, 5)} ${formatDateDDMMMYYYY(analysis.prod_date)}` : 
                                            analysis.prod_date ? formatDateDDMMMYYYY(analysis.prod_date) : 'No Date'
                                    ),
                                    // Grade display (like editor but read-only)
                                    selectedGrade && React.createElement('div', { className: 'px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-lg' },
                                        React.createElement('span', { className: 'text-sm font-medium text-gray-700 dark:text-gray-300' }, 
                                            `${selectedGrade.grade} - ${selectedGrade.name}`
                                        )
                                    )
                                ),
                                
                                // Spec values row (simple minimal text)
                                React.createElement('div', { className: 'text-sm text-gray-600 dark:text-gray-400 mb-4' },
                                    React.createElement('div', { className: 'flex flex-wrap gap-4' },
                                        React.createElement('span', null, `CO₂: ${analysis.co2 || '-'}`),
                                        React.createElement('span', null, `TA: ${analysis.t_acid || '-'}`),
                                        analysis.brix && React.createElement('span', null, `Brix: ${analysis.brix}`),
                                        React.createElement('span', null, `Line: ${masterData.linesById?.[analysis.line]?.line || analysis.line || '-'}`)
                                    )
                                ),
                                
                                // Date Code Information (exactly like editor card)
                                React.createElement('div', { className: 'mt-4 p-3 rounded-xl bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-600 border border-gray-200 dark:border-gray-600' },
                                    React.createElement('h3', { className: 'text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide mb-2 text-center' }, 'Date Code Information'),
                                    React.createElement('p', { 
                                        className: 'text-sm font-mono whitespace-pre-line text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-800 p-2 rounded-lg border text-center'
                                    }, dateCode)
                                )
                            )
                        })
                    ) : React.createElement('p', { className: 'text-gray-500 dark:text-gray-400 text-center py-8' }, 'No hourly analysis data in this batch')
                ),
                
                // Action Buttons
                React.createElement('div', { className: 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 shadow-sm dark:shadow-none mt-6' },
                    React.createElement('div', { className: 'flex flex-col sm:flex-row gap-3 sm:justify-end' },
                        React.createElement('button', { onClick: async () => {
                            if (!window.confirm('Delete this batch?')) return;
                            if (typeof batchId === 'number') {
                                try { await fetchFromAPIWithAuth(`${API_ENDPOINTS.batches}${batchId}/`, { method: 'DELETE' }); onBack(); }
                                catch(e) {}
                            } else {
                                const drafts = JSON.parse(localStorage.getItem('batchDrafts') || '[]');
                                const filtered = drafts.filter(d => d.id !== batchId);
                                localStorage.setItem('batchDrafts', JSON.stringify(filtered));
                                onBack();
                            }
                        }, className: 'px-4 py-2.5 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-800/30 text-red-700 dark:text-red-300 rounded-lg transition-colors text-sm font-medium border border-red-200 dark:border-red-700 order-1' }, 'Delete'),
                        React.createElement('button', { 
                            onClick: () => window.location.hash = `#edit/${batch.id || batchId}`, 
                            className: 'px-4 py-2.5 bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 text-white rounded-lg transition-colors text-sm font-medium border border-blue-600 dark:border-blue-700 order-2' 
                        }, 'Edit')
                    )
                )
            )
        );
    }

    // App state persistence utilities
    const APP_STATE_KEY = 'suqcd_lab_app_state';
    
    function saveAppState(view, batchId) {
        try {
            const state = {
                currentView: view,
                selectedBatchId: batchId,
                timestamp: Date.now(),
                url: window.location.hash
            };
            localStorage.setItem(APP_STATE_KEY, JSON.stringify(state));
        } catch (e) {
            console.warn('Failed to save app state:', e);
        }
    }
    
    function loadAppState() {
        try {
            const saved = localStorage.getItem(APP_STATE_KEY);
            if (saved) {
                const state = JSON.parse(saved);
                if (state.timestamp && (Date.now() - state.timestamp < 60 * 60 * 1000)) {
                    return state;
                }
            }
        } catch (e) {
            console.warn('Failed to load app state:', e);
            localStorage.removeItem(APP_STATE_KEY);
        }
        return null;
    }

    // Main App Component
    function LaboratoryApp() {
        const { masterData, loading } = useMasterData();
        const [currentView, setCurrentView] = React.useState('list');
        const [selectedBatchId, setSelectedBatchId] = React.useState(null);
        const [stateRestored, setStateRestored] = React.useState(false);
        const [user, setUser] = React.useState(null);
        const [authChecking, setAuthChecking] = React.useState(true);

        // Check authentication and authorization
        React.useEffect(() => {
            const checkAuth = async () => {
                try {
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

            window.addEventListener('auth:logout', handleLogout);
            return () => window.removeEventListener('auth:logout', handleLogout);
        }, []);

        // Restore state from localStorage on first load
        React.useEffect(() => {
            if (!stateRestored && !loading) {
                const savedState = loadAppState();
                if (savedState && savedState.url === window.location.hash) {
                    setCurrentView(savedState.currentView);
                    setSelectedBatchId(savedState.selectedBatchId);
                    console.log('Restored app state from localStorage:', savedState);
                }
                setStateRestored(true);
            }
        }, [loading, stateRestored]);

        // Handle URL hash routing
        React.useEffect(() => {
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
                
                // Save state to localStorage
                saveAppState(newView, newBatchId);
            };

            handleHashChange();
            window.addEventListener('hashchange', handleHashChange);
            return () => window.removeEventListener('hashchange', handleHashChange);
        }, []);

        const handleNewBatch = () => {
            window.location.hash = '#new';
        };

        const handleEditBatch = (id) => {
            window.location.hash = `#edit/${id}`;
        };

        const handleBack = () => {
            window.location.hash = '';
        };

        // Clear any existing loading content when app is ready
        React.useEffect(() => {
            if (!loading && !authChecking) {
                setTimeout(() => {
                    try {
                        const reactRoot = document.getElementById('react-root');
                        const loadingDiv = reactRoot?.querySelector('.flex.items-center.justify-center.min-h-screen');
                        if (loadingDiv && loadingDiv.parentNode === reactRoot) {
                            loadingDiv.remove();
                        }
                    } catch (error) {
                        console.warn('Failed to remove loading div:', error);
                    }
                }, 100);
            }
        }, [loading, authChecking]);

        if (authChecking || loading) {
            return React.createElement('div', { className: 'flex items-center justify-center min-h-screen' },
                React.createElement('div', { className: 'text-center' },
                    React.createElement('div', { className: 'animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4' }),
                    React.createElement('p', { className: 'text-gray-600 dark:text-gray-400' }, 
                        authChecking ? 'Checking permissions...' : 'Loading master data...'
                    )
                )
            );
        }

        return React.createElement(ToastProvider, null,
            React.createElement('div', { className: 'min-h-screen bg-gray-50 dark:bg-gray-900' },
                // Universal Navbar
                React.createElement(window.SUQCD_NAVBAR.UniversalNavbar, { user, showNavbar: true }),
                
                // Main content with proper spacing
                React.createElement('div', { className: 'pt-4' },
                    currentView === 'list' ? 
                        React.createElement(BatchList, {
                            onViewBatch: (id) => { window.location.hash = `#view/${id}`; },
                            onEditBatch: handleEditBatch,
                            onNewBatch: handleNewBatch,
                            masterData
                        }) :
                    currentView === 'editor' ? React.createElement(BatchEditor, {
                        batchId: selectedBatchId,
                        onBack: handleBack,
                        masterData
                    }) :
                    React.createElement(ViewBatch, {
                        batchId: selectedBatchId,
                        onBack: handleBack,
                        masterData
                    })
                )
            )
        );
    }

    // Cleanup old drafts on app start
    function cleanupOldDrafts() {
        try {
            const drafts = JSON.parse(localStorage.getItem('batchDrafts') || '[]');
            const oneWeekAgo = new Date();
            oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
            
            const cleaned = drafts.filter(draft => {
                const lastModified = new Date(draft.lastModified || draft.updated_at || 0);
                return lastModified > oneWeekAgo;
            });
            
            if (cleaned.length !== drafts.length) {
                localStorage.setItem('batchDrafts', JSON.stringify(cleaned));
                console.log(`Cleaned up ${drafts.length - cleaned.length} old drafts`);
            }
        } catch (error) {
            console.error('Error cleaning up drafts:', error);
        }
    }

export function mountLaboratory() {
  cleanupOldDrafts();
  const root = ReactDOM.createRoot(document.getElementById('react-root'));
  root.render(React.createElement(LaboratoryApp));
  return () => root?.unmount?.();
}

