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

// ============================================
// MODULE: Configuration
// ============================================
    window.SUQCD_SHIPMENTS = window.SUQCD_SHIPMENTS || {};
    
    window.SUQCD_SHIPMENTS.Config = {
        API_ENDPOINTS: {
            shipments: '/api/trace/shipments/',
            grades: '/api/trace/grades/',
            lines: '/api/trace/lines/',
            truckTypes: '/api/trace/truck-types/',
            flavours: '/api/trace/flavours/',
            states: '/api/trace/states/',
            checkGrade: '/api/trace/check-grade/',
        },
        CACHE_DURATION: 60 * 60 * 1000, // 1 hour
        DRAFT_CLEANUP_DAYS: 7,
        DRAFT_AUTOSAVE_DELAY: 5000, // 5 seconds
        APP_STATE_KEY: 'suqcd_shipments_app_state'
    };

    // ============================================
    // MODULE: Utilities
    // ============================================
    window.SUQCD_SHIPMENTS.Utils = {
        // Date formatting functions
        formatDateDDMMYYYY(dateStr) {
            if (!dateStr) return "";
            const [year, month, day] = dateStr.split("-");
            return `${day}/${month}/${year}`;
        },

        formatDateDDMMYY(dateStr) {
            if (!dateStr) return "";
            const [year, month, day] = dateStr.split("-");
            return `${day}${month}${year.slice(-2)}`;
        },

        formatDateDDMMMYYYY(dateStr) {
            if (!dateStr) return "";
            const date = new Date(dateStr);
            const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
            const day = date.getDate().toString().padStart(2, '0');
            const month = months[date.getMonth()];
            const year = date.getFullYear();
            return `${day} ${month} ${year}`;
        },

        // Shipment type detection
        getShipmentType(shipmentId, draftData = null) {
            if (!shipmentId) return { isNew: true, isApiShipment: false, isDraft: false, originalShipmentId: null };
            
            const isApiShipment = !isNaN(parseInt(shipmentId)) && !shipmentId.toString().startsWith('draft_');
            const isDraft = shipmentId.toString().startsWith('draft_');
            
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
        },

        // Clean up old drafts
        cleanupOldDrafts() {
            try {
                const drafts = JSON.parse(localStorage.getItem('shipmentDrafts') || '[]');
                const cutoffDate = new Date();
                cutoffDate.setDate(cutoffDate.getDate() - this.Config.DRAFT_CLEANUP_DAYS);
                
                const cleaned = drafts.filter(draft => {
                    const lastModified = new Date(draft.lastModified || draft.updated_at || 0);
                    return lastModified > cutoffDate;
                });
                
                if (cleaned.length !== drafts.length) {
                    localStorage.setItem('shipmentDrafts', JSON.stringify(cleaned));
                    console.log(`Cleaned up ${drafts.length - cleaned.length} old drafts`);
                }
            } catch (error) {
                console.error('Error cleaning up drafts:', error);
            }
        }
    };

    // ============================================
    // MODULE: Master Data Cache
    // ============================================
    window.SUQCD_SHIPMENTS.MasterDataCache = {
        data: null,
        timestamp: null,
        
        isValid() {
            const { CACHE_DURATION } = window.SUQCD_SHIPMENTS.Config;
            return this.data && this.timestamp && (Date.now() - this.timestamp < CACHE_DURATION);
        },
        
        save() {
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
        
        load() {
            try {
                const cached = localStorage.getItem('suqcd_master_data_cache');
                if (cached) {
                    const parsed = JSON.parse(cached);
                    const { CACHE_DURATION } = window.SUQCD_SHIPMENTS.Config;
                    if (parsed.data && parsed.timestamp && (Date.now() - parsed.timestamp < CACHE_DURATION)) {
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
        
        clear() {
            this.data = null;
            this.timestamp = null;
            localStorage.removeItem('suqcd_master_data_cache');
        }
    };

    // ============================================
    // MODULE: Toast Context
    // ============================================
    window.SUQCD_SHIPMENTS.ToastContext = React.createContext();

    window.SUQCD_SHIPMENTS.useToast = function() {
        const context = React.useContext(window.SUQCD_SHIPMENTS.ToastContext);
        if (!context) throw new Error('useToast must be used within ToastProvider');
        return context;
    };

    window.SUQCD_SHIPMENTS.ToastProvider = function({ children }) {
        const [toasts, setToasts] = React.useState([]);

        const showToast = (message, type = 'info') => {
            const id = Date.now();
            setToasts(prev => [...prev, { id, message, type }]);
            setTimeout(() => {
                setToasts(prev => prev.filter(t => t.id !== id));
            }, 3000);
        };

        return React.createElement(window.SUQCD_SHIPMENTS.ToastContext.Provider, { value: { showToast } },
            children,
            React.createElement('div', { className: 'fixed bottom-4 right-4 z-50 space-y-2' },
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
    };

    // ============================================
    // MODULE: Hooks
    // ============================================
    window.SUQCD_SHIPMENTS.Hooks = {
        useMasterData() {
            const [masterData, setMasterData] = React.useState({
                grades: [],
                lines: [],
                truckTypes: [],
                flavours: [],
                states: []
            });
            const [loading, setLoading] = React.useState(true);
            const { API_ENDPOINTS } = window.SUQCD_SHIPMENTS.Config;
            const cache = window.SUQCD_SHIPMENTS.MasterDataCache;

            React.useEffect(() => {
                const loadMasterData = async () => {
                    try {
                        // Check cache first
                        if (cache.load() && cache.isValid()) {
                            setMasterData(cache.data);
                            setLoading(false);
                            return;
                        }

                        const [gradesRes, linesRes, truckTypesRes, flavoursRes, statesRes] = await Promise.all([
                            fetchFromAPIWithAuth(API_ENDPOINTS.grades),
                            fetchFromAPIWithAuth(API_ENDPOINTS.lines),
                            fetchFromAPIWithAuth(API_ENDPOINTS.truckTypes),
                            fetchFromAPIWithAuth(API_ENDPOINTS.flavours),
                            fetchFromAPIWithAuth(API_ENDPOINTS.states)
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
                            gradesById: normalizedGrades.reduce((acc, item) => { acc[item.id] = item; return acc; }, {}),
                            linesById: normalizedLines.reduce((acc, item) => { acc[item.id] = item; return acc; }, {}),
                            truckTypesById: normalizedTruckTypes.reduce((acc, item) => { acc[item.id] = item; return acc; }, {}),
                            flavoursById: normalizedFlavours.reduce((acc, item) => { acc[item.id] = item; return acc; }, {}),
                            statesById: normalizedStates.reduce((acc, item) => { acc[item.id] = item; return acc; }, {})
                        };
                        
                        cache.data = processedData;
                        cache.timestamp = Date.now();
                        cache.save();
                        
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
    };

    // ============================================
    // MODULE: App State Management
    // ============================================
    window.SUQCD_SHIPMENTS.AppState = {
        save(view, shipmentId) {
            const { APP_STATE_KEY } = window.SUQCD_SHIPMENTS.Config;
            try {
                const state = {
                    currentView: view,
                    selectedShipmentId: shipmentId,
                    timestamp: Date.now(),
                    url: window.location.hash
                };
                localStorage.setItem(APP_STATE_KEY, JSON.stringify(state));
            } catch (e) {
                console.warn('Failed to save app state:', e);
            }
        },
        
        load() {
            const { APP_STATE_KEY, CACHE_DURATION } = window.SUQCD_SHIPMENTS.Config;
            try {
                const saved = localStorage.getItem(APP_STATE_KEY);
                if (saved) {
                    const state = JSON.parse(saved);
                    if (state.timestamp && (Date.now() - state.timestamp < CACHE_DURATION)) {
                        return state;
                    }
                }
            } catch (e) {
                console.warn('Failed to load app state:', e);
                localStorage.removeItem(APP_STATE_KEY);
            }
            return null;
        }
    };

    // ============================================
    // MODULE: Components - DatecodeDisplay
    // ============================================
    window.SUQCD_SHIPMENTS.DatecodeDisplay = function({ batchNumber, line, productionDate, expiryDate, productionTime, masterData, className = '' }) {
        const { formatDateDDMMYY } = window.SUQCD_SHIPMENTS.Utils;
        const expiryFormatted = formatDateDDMMYY(expiryDate);
        const productionFormatted = formatDateDDMMYY(productionDate);
        const lineDisplay = masterData.linesById?.[line]?.line || line || "??";
        const dateCode = `BB${expiryFormatted || "??"}${batchNumber || "??"}\n${productionFormatted || "??"}${lineDisplay}${productionTime || "??"}`;
        
        return React.createElement('pre', { className: `font-mono text-sm whitespace-pre-line ${className}` }, 
            dateCode
        );
    };

    // ============================================
    // MODULE: Components - PalletCard
    // ============================================
    window.SUQCD_SHIPMENTS.PalletCard = function({ id, serial, onDelete, onDuplicate, focusOnRender, initialData = {}, onUpdate, masterData }) {
        const [flavour, setFlavour] = React.useState(initialData.flavour || "");
        const [grade, setGrade] = React.useState(initialData.grade || "");
        const [expiryDate, setExpiryDate] = React.useState(initialData.expiryDate || "");
        const [batchNumber, setBatchNumber] = React.useState(initialData.batchNumber || "");
        const [productionDate, setProductionDate] = React.useState(initialData.productionDate || "");
        const [line, setLine] = React.useState(initialData.line || "");
        const [productionTime, setProductionTime] = React.useState(initialData.productionTime || "");

        const cardRef = React.useRef(null);
        const { API_ENDPOINTS } = window.SUQCD_SHIPMENTS.Config;
        const { formatDateDDMMYY, formatDateDDMMYYYY } = window.SUQCD_SHIPMENTS.Utils;
        const DatecodeDisplay = window.SUQCD_SHIPMENTS.DatecodeDisplay;

        React.useEffect(() => {
            if (focusOnRender) {
                cardRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
            }
        }, [focusOnRender]);

        // Auto-calculate expiry date
        React.useEffect(() => {
            if (productionDate && flavour) {
                const flavourObj = masterData.flavoursById?.[parseInt(flavour)];
                if (flavourObj) {
                    try {
                        const bbDate = window.SUQCD_EXPIRY.computeBestBeforeDate(flavourObj, productionDate);
                        setExpiryDate(bbDate);
                    } catch (error) {
                        console.error('Error calculating expiry:', error);
                        const date = new Date(productionDate);
                        date.setMonth(date.getMonth() + 6);
                        setExpiryDate(date.toISOString().split("T")[0]);
                    }
                }
            }
        }, [productionDate, flavour, masterData.flavours]);

        // Auto-calculate grade
        React.useEffect(() => {
            if (flavour && productionDate && batchNumber && line && productionTime) {
                const time = productionTime && productionTime.length === 5 ? `${productionTime}:00` : productionTime;
                const params = new URLSearchParams({
                    flavour_id: String(parseInt(flavour)),
                    batch_number: batchNumber,
                    date: productionDate,
                    time: time
                });

                fetchFromAPIWithAuth(`${API_ENDPOINTS.checkGrade}?${params.toString()}`, {
                    suppressGlobalError: true
                }).then(response => {
                    if (response && response.grade) {
                        setGrade(response.grade.id);
                    } else {
                        setGrade('');
                    }
                }).catch((error) => {
                    setGrade('');
                });
            }
        }, [flavour, productionDate, batchNumber, line, productionTime]);

        React.useEffect(() => {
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

        return React.createElement('div', {
            ref: cardRef,
            className: `group relative rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-4 shadow-sm hover:shadow-md dark:shadow-none dark:hover:shadow-none transition-all duration-300 w-full border-l-4 ${
                isComplete ? 'border-l-green-500 dark:border-l-green-400' : 'border-l-amber-400 dark:border-l-amber-300'
            }`
        },
            React.createElement('div', { className: 'flex items-center justify-between mb-4' },
                React.createElement('h1', { className: 'text-2xl font-bold text-gray-900 dark:text-gray-100' },
                    `${serial.toString().padStart(2, "0")} - ${selectedFlavour ? selectedFlavour.display_name : 'Select Flavour'}`
                ),
                React.createElement('div', { className: 'relative min-w-[120px]' },
                    React.createElement('label', { className: 'absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500 z-10' }, 'Grade'),
                    React.createElement('select', {
                        value: grade,
                        onChange: (e) => setGrade(e.target.value),
                        className: 'w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors font-bold text-center'
                    },
                        React.createElement('option', { value: '' }, 'Select Grade'),
                        masterData.grades.map(g => 
                            React.createElement('option', { key: g.id, value: g.id }, `${g.grade} - ${g.name}`)
                        )
                    )
                )
            ),

            React.createElement('div', { className: 'space-y-3' },
                React.createElement('div', { className: 'grid grid-cols-10 gap-3' },
                    React.createElement('div', { className: 'relative col-span-4' },
                        React.createElement('label', { className: 'absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500' }, 'Flavour'),
                        React.createElement('select', {
                            value: flavour,
                            onChange: (e) => setFlavour(e.target.value),
                            className: 'w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                        },
                            React.createElement('option', { value: '' }, 'Choose...'),
                            masterData.flavours.map(f => 
                                React.createElement('option', { key: f.id, value: f.id }, f.display_name)
                            )
                        )
                    ),
                    React.createElement('div', { className: 'relative col-span-3' },
                        React.createElement('label', { className: 'absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500' }, 'Expiry Date'),
                        React.createElement('input', {
                            type: 'text',
                            value: formatDateDDMMYYYY(expiryDate),
                            readOnly: true,
                            className: 'w-full rounded-xl border border-gray-200 dark:border-gray-600 p-3 text-sm bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
                        })
                    ),
                    React.createElement('div', { className: 'relative col-span-3' },
                        React.createElement('label', { className: 'absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500' }, 'Batch'),
                        React.createElement('input', {
                            type: 'text',
                            value: batchNumber,
                            onChange: handleBatchChange,
                            placeholder: 'KN01X',
                            className: 'w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-base bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors font-mono'
                        })
                    )
                ),

                React.createElement('div', { className: 'grid grid-cols-5 gap-3' },
                    React.createElement('div', { className: 'relative col-span-2' },
                        React.createElement('label', { className: 'absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500' }, 'Production Date'),
                        React.createElement('input', {
                            type: 'date',
                            value: productionDate,
                            onChange: (e) => setProductionDate(e.target.value),
                            className: 'w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                        })
                    ),
                    React.createElement('div', { className: 'relative col-span-1' },
                        React.createElement('label', { className: 'absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500' }, 'Line *'),
                        React.createElement('select', {
                            value: line,
                            onChange: (e) => setLine(e.target.value),
                            className: `w-full rounded-xl border p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${
                                line ? 'border-gray-300 dark:border-gray-600' : 'border-red-300 dark:border-red-600'
                            }`
                        },
                            React.createElement('option', { value: '' }, 'Select Line'),
                            masterData.lines.map(l => 
                                React.createElement('option', { key: l.id, value: l.id }, l.line)
                            )
                        )
                    ),
                    React.createElement('div', { className: 'relative col-span-2' },
                        React.createElement('label', { className: 'absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500' }, 'Production Time'),
                        React.createElement('input', {
                            type: 'time',
                            value: productionTime,
                            onChange: (e) => setProductionTime(e.target.value),
                            className: 'w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                        })
                    )
                )
            ),

            React.createElement('div', { className: 'mt-4 p-3 rounded-xl bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-600 border border-gray-200 dark:border-gray-600' },
                React.createElement('h3', { className: 'text-base font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide mb-2 text-center' }, 'Date Code Information'),
                React.createElement(DatecodeDisplay, {
                    batchNumber,
                    line,
                    productionDate,
                    expiryDate,
                    productionTime,
                    masterData,
                    className: 'text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-800 p-2 rounded-lg border text-center'
                })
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
    };

    // ============================================
    // MODULE: Components - ShipmentEditor
    // ============================================
    window.SUQCD_SHIPMENTS.ShipmentEditor = function({ shipmentId, onBack, masterData }) {
        const { showToast } = window.SUQCD_SHIPMENTS.useToast();
        const [cards, setCards] = React.useState([]);
        const [currentDraftData, setCurrentDraftData] = React.useState(null);
        const [shipmentData, setShipmentData] = React.useState({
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
        const [loading, setLoading] = React.useState(false);

        const { API_ENDPOINTS, DRAFT_AUTOSAVE_DELAY } = window.SUQCD_SHIPMENTS.Config;
        const { getShipmentType } = window.SUQCD_SHIPMENTS.Utils;
        const PalletCard = window.SUQCD_SHIPMENTS.PalletCard;

        React.useEffect(() => {
            if (shipmentId) {
                loadShipmentData();
            }
        }, [shipmentId]);

        const loadShipmentData = async () => {
            setLoading(true);
            try {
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

                const response = await fetchFromAPIWithAuth(`${API_ENDPOINTS.shipments}${shipmentId}/`);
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

        React.useEffect(() => {
            const saveTimeout = setTimeout(() => {
                if (shipmentData.truckNumber || shipmentData.dealer || cards.length > 0) {
                    saveShipmentDraft();
                }
            }, DRAFT_AUTOSAVE_DELAY);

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

            for (let i = 0; i < cards.length; i++) {
                const c = cards[i].initialData || {};
                if (!c.flavour || !c.productionDate || !c.batchNumber || !c.line || !c.productionTime || !c.grade) {
                    showToast(`Pallet #${i + 1} is incomplete. All fields including line must be selected.`, 'warning');
                    return;
                }
            }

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

                const { isNew, isApiShipment, isDraft, originalShipmentId, shouldUpdate } = getShipmentType(shipmentId, currentDraftData);
                let submitted;
                
                if (shouldUpdate) {
                    const targetId = originalShipmentId || parseInt(shipmentId);
                    submitted = await fetchFromAPIWithAuth(`${API_ENDPOINTS.shipments}${targetId}/`, { 
                        method: 'PUT', 
                        body: JSON.stringify(payload) 
                    });
                } else {
                    submitted = await fetchFromAPIWithAuth(API_ENDPOINTS.shipments, { 
                        method: 'POST', 
                        body: JSON.stringify(payload) 
                    });
                }
                
                const action = shouldUpdate ? 'updated' : 'created';
                showToast(`Shipment "${submitted.truck_number}" ${action} successfully!`, 'success');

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
                    await fetchFromAPIWithAuth(`${API_ENDPOINTS.shipments}${numericId}/`, { method: 'DELETE' });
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
            return React.createElement('div', { className: 'flex items-center justify-center min-h-screen' },
                React.createElement('div', { className: 'text-center' },
                    React.createElement('div', { className: 'animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4' }),
                    React.createElement('p', { className: 'text-gray-600 dark:text-gray-400' }, 'Loading shipment...')
                )
            );
        }

        return React.createElement('div', { className: 'min-h-full' },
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
                                `${cards.length} ${cards.length === 1 ? 'pallet' : 'pallets'} created`
                            )
                        )
                    )
                )
            ),

            React.createElement('div', { className: 'max-w-7xl mx-auto px-4 py-6' },
                React.createElement('div', { className: 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 shadow-sm dark:shadow-none mb-6' },
                    React.createElement('h2', { className: 'text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4' }, 'Shipment Details'),
                    
                    React.createElement('div', { className: 'grid grid-cols-2 gap-3 mb-4' },
                        React.createElement('div', { className: 'relative' },
                            React.createElement('label', { className: 'absolute -top-2 left-3 text-sm bg-white dark:bg-gray-800 px-1 text-gray-600 dark:text-gray-300 z-20' }, 'Loading Date'),
                            React.createElement('input', {
                                type: 'date',
                                value: shipmentData.loadingDate,
                                onChange: (e) => handleInputChange('loadingDate', e.target.value),
                                className: 'w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2.5 text-base bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                            })
                        ),
                        React.createElement('div', { className: 'relative' },
                            React.createElement('label', { className: 'absolute -top-2 left-3 text-sm bg-white dark:bg-gray-800 px-1 text-gray-600 dark:text-gray-300 z-20' }, 'Grade'),
                            React.createElement('select', {
                                value: shipmentData.grade,
                                onChange: (e) => handleInputChange('grade', e.target.value),
                                className: 'w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2.5 text-base bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                            },
                                React.createElement('option', { value: '' }, 'Select Grade'),
                                masterData.grades.map(g => 
                                    React.createElement('option', { key: g.id, value: g.id }, `${g.grade} - ${g.name}`)
                                )
                            )
                        )
                    ),

                    React.createElement('div', { className: 'grid grid-cols-5 gap-3 mb-4' },
                        React.createElement('div', { className: 'relative col-span-2' },
                            React.createElement('label', { className: 'absolute -top-2 left-3 text-sm bg-white dark:bg-gray-800 px-1 text-gray-600 dark:text-gray-300 z-20' }, 'Truck Number'),
                            React.createElement('input', {
                                type: 'text',
                                value: shipmentData.truckNumber,
                                onChange: (e) => handleInputChange('truckNumber', e.target.value),
                                className: 'w-full rounded-lg border border-gray-300 dark:border-gray-600 p-3 text-base bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors font-mono',
                                placeholder: 'ABC-123'
                            })
                        ),
                        React.createElement('div', { className: 'relative col-span-2' },
                            React.createElement('label', { className: 'absolute -top-2 left-3 text-sm bg-white dark:bg-gray-800 px-1 text-gray-600 dark:text-gray-300 z-20' }, 'Truck Type'),
                            React.createElement('select', {
                                value: shipmentData.truckType,
                                onChange: (e) => handleInputChange('truckType', e.target.value),
                                className: 'w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2.5 text-base bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                            },
                                React.createElement('option', { value: '' }, 'Select Type'),
                                masterData.truckTypes.map(t => 
                                    React.createElement('option', { key: t.id, value: t.id }, t.type)
                                )
                            )
                        ),
                        React.createElement('div', { className: 'relative col-span-1' },
                            React.createElement('label', { className: 'absolute -top-2 left-3 text-sm bg-white dark:bg-gray-800 px-1 text-gray-600 dark:text-gray-300 z-20' }, 'Qty'),
                            React.createElement('input', {
                                type: 'number',
                                value: shipmentData.palletQuantity,
                                onChange: (e) => handleInputChange('palletQuantity', e.target.value),
                                className: 'w-full rounded-lg border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors text-center',
                                placeholder: '0',
                                min: '1'
                            })
                        )
                    ),

                    React.createElement('div', { className: 'grid grid-cols-3 lg:grid-cols-12 gap-3 mb-4' },
                        React.createElement('div', { className: 'relative col-span-2 lg:col-span-6' },
                            React.createElement('label', { className: 'absolute -top-2 left-3 text-sm bg-white dark:bg-gray-800 px-1 text-gray-600 dark:text-gray-300 z-20' }, 'Dealer'),
                            React.createElement('input', {
                                type: 'text',
                                value: shipmentData.dealer,
                                onChange: (e) => handleInputChange('dealer', e.target.value),
                                className: 'w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2.5 text-base bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors',
                                placeholder: 'Dealer name'
                            })
                        ),
                        React.createElement('div', { className: 'relative col-span-1 lg:col-span-3' },
                            React.createElement('label', { className: 'absolute -top-2 left-3 text-sm bg-white dark:bg-gray-800 px-1 text-gray-600 dark:text-gray-300 z-20' }, 'State'),
                            React.createElement('select', {
                                value: shipmentData.state,
                                onChange: (e) => handleInputChange('state', e.target.value),
                                className: 'w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2.5 text-base bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                            },
                                React.createElement('option', { value: '' }, 'Select State'),
                                masterData.states.map(s => 
                                    React.createElement('option', { key: s.id, value: s.id }, s.state)
                                )
                            )
                        ),
                        React.createElement('div', { className: 'relative col-span-3 lg:col-span-3' },
                            React.createElement('label', { className: 'absolute -top-2 left-3 text-sm bg-white dark:bg-gray-800 px-1 text-gray-600 dark:text-gray-300 z-20' }, 'Address'),
                            React.createElement('input', {
                                type: 'text',
                                value: shipmentData.address,
                                onChange: (e) => handleInputChange('address', e.target.value),
                                className: 'w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2.5 text-base bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors',
                                placeholder: 'Delivery address'
                            })
                        )
                    ),

                    React.createElement('div', { className: 'relative' },
                        React.createElement('label', { className: 'absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500 z-10' }, 'Remarks'),
                        React.createElement('input', {
                            type: 'text',
                            value: shipmentData.remarks,
                            onChange: (e) => handleInputChange('remarks', e.target.value),
                            className: 'w-full rounded-lg border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors',
                            placeholder: 'Brief additional notes...'
                        })
                    )
                ),

                cards.length === 0 ? (
                    React.createElement('div', { className: 'text-center py-16' },
                        React.createElement('div', { className: 'w-20 h-20 mx-auto mb-4 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center' },
                            React.createElement('span', { className: 'text-3xl' }, '📦')
                        ),
                        React.createElement('h2', { className: 'text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2' }, 'No pallets yet'),
                        React.createElement('p', { className: 'text-gray-600 dark:text-gray-400 mb-6' }, 'Add pallets to this shipment'),
                        React.createElement('button', {
                            onClick: () => addCard(),
                            className: 'bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-600 text-white px-6 py-3 rounded-md font-medium transition-colors border border-green-600 dark:border-green-700'
                        }, '+ Add First Pallet')
                    )
                ) : (
                    React.createElement('div', { className: 'grid gap-4 grid-cols-1 lg:grid-cols-2 xl:grid-cols-3' },
                        cards.map((card) => 
                            React.createElement(PalletCard, {
                                key: card.id,
                                ...card,
                                onDelete: deleteCard,
                                onDuplicate: duplicateCard,
                                onUpdate: handleCardUpdate,
                                masterData: masterData
                            })
                        )
                    )
                ),

                React.createElement('div', { className: 'mt-6 pt-4 border-t border-gray-200 dark:border-gray-700' },
                    React.createElement('button', {
                        onClick: () => addCard(),
                        className: 'w-full bg-green-50 hover:bg-green-100 dark:bg-green-900/20 dark:hover:bg-green-800/30 text-green-700 dark:text-green-300 py-3 rounded-lg transition-colors font-medium border border-green-200 dark:border-green-700 border-dashed'
                    }, cards.length > 0 ? '+ Add Another Pallet' : '+ Add First Pallet')
                ),
                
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
                            const { shouldUpdate } = getShipmentType(shipmentId, currentDraftData);
                            return shouldUpdate ? 'Update' : 'Submit';
                        })())
                    )
                )
            )
        );
    };

    // ============================================
    // MODULE: Components - ShipmentList
    // ============================================
    window.SUQCD_SHIPMENTS.ShipmentList = function({ onViewShipment, onEditShipment, onNewShipment, masterData }) {
        const { showToast } = window.SUQCD_SHIPMENTS.useToast();
        const [shipments, setShipments] = React.useState([]);
        const [loading, setLoading] = React.useState(false);
        const [page, setPage] = React.useState(1);
        const [hasMore, setHasMore] = React.useState(false);

        const { API_ENDPOINTS } = window.SUQCD_SHIPMENTS.Config;
        const { formatDateDDMMYYYY, formatDateDDMMMYYYY } = window.SUQCD_SHIPMENTS.Utils;

        React.useEffect(() => {
            loadShipments();
        }, []);

        const loadShipments = async (pageNum = 1) => {
            setLoading(true);
            try {
                const response = await fetchFromAPIWithAuth(`${API_ENDPOINTS.shipments}?page=${pageNum}`);
                
                if (pageNum === 1) {
                    setShipments(response.results || []);
                } else {
                    setShipments(prev => [...prev, ...(response.results || [])]);
                }
                
                setHasMore(!!response.next);
                setPage(pageNum);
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
                await fetchFromAPIWithAuth(`${API_ENDPOINTS.shipments}${shipment.id}/`, { method: 'DELETE' });
                setShipments(prev => prev.filter(s => s.id !== shipment.id));
                showGlobalApiSuccess('Shipment deleted');
            } catch (error) {
                showGlobalApiError('Failed to delete shipment');
            }
        };

        const drafts = JSON.parse(localStorage.getItem('shipmentDrafts') || '[]');

        const ShipmentItem = ({ shipment, type }) => {
            const palletQty = (shipment.pallets?.length ?? shipment.cards?.length) || shipment.pallet_quantity || shipment.palletQuantity || 0;
            
            const gradeDisplay = shipment.grade?.name || shipment.grade?.grade || 
                               masterData.gradesById?.[shipment.grade]?.name || 
                               masterData.gradesById?.[shipment.grade]?.grade || '-';
            const stateDisplay = shipment.state?.state || 
                               masterData.statesById?.[shipment.state]?.state || '-';
            const truckTypeDisplay = (shipment.truck_type?.type || shipment.truckType?.type) || 
                                   masterData.truckTypesById?.[shipment.truck_type || shipment.truckType]?.type || 'Unknown';

            const getTitle = () => {
                const truckNumber = shipment.truck_number || shipment.truckNumber || 'No Truck';
                const dealer = shipment.dealer || 'No Dealer';
                
                if (type === 'draft') {
                    const loadingDate = shipment.loading_date 
                        ? formatDateDDMMYYYY(shipment.loading_date) 
                        : (shipment.loadingDate ? formatDateDDMMYYYY(shipment.loadingDate) : 'No Date');
                    return `${truckNumber} (${loadingDate}) --> ${dealer}`;
                } else {
                    return `${truckNumber} --> ${dealer}`;
                }
            };
            
            return React.createElement('div', {
                className: 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 shadow-sm hover:shadow-md dark:shadow-none dark:hover:shadow-none transition-all duration-200 cursor-pointer',
                onClick: () => onViewShipment(shipment.id)
            },
                React.createElement('div', { className: 'flex flex-col sm:flex-row sm:items-center justify-between gap-4' },
                    React.createElement('div', { className: 'flex-1' },
                        React.createElement('h3', { className: 'text-sm font-semibold text-gray-900 dark:text-gray-100 mb-2' },
                            getTitle()
                        ),
                        React.createElement('div', { className: 'flex flex-wrap gap-2 sm:gap-4 text-sm text-gray-600 dark:text-gray-300' },
                            React.createElement('span', null, `Pallet: ${palletQty}`),
                            React.createElement('span', null, `Grade: ${gradeDisplay}`),
                            React.createElement('span', null, `State: ${stateDisplay}`),
                            React.createElement('span', { className: 'hidden md:inline' }, `Truck Type: ${truckTypeDisplay}`),
                            React.createElement('span', { className: 'hidden md:inline' }, `Address: ${shipment.Address || shipment.address || shipment.destination || '-'}`)
                        )
                    ),
                    React.createElement('div', { className: 'flex flex-row gap-2 sm:ml-4' },
                        React.createElement('button', {
                            onClick: (e) => {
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
                            },
                            className: 'px-3 py-1.5 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-800/30 text-red-700 dark:text-red-300 rounded-md transition-colors text-xs font-medium border border-red-200 dark:border-red-700'
                        }, 'Delete'),
                        React.createElement('button', {
                            onClick: (e) => {
                                e.stopPropagation();
                                onEditShipment(shipment.id);
                            },
                            className: 'px-3 py-1.5 bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/20 dark:hover:bg-blue-800/30 text-blue-700 dark:text-blue-300 rounded-md transition-colors text-xs font-medium border border-blue-200 dark:border-blue-700'
                        }, 'Edit')
                    )
                )
            );
        };

        return React.createElement('div', { className: 'min-h-full' },
            React.createElement('div', { className: 'sticky top-0 bg-white/95 dark:bg-gray-900/95 backdrop-blur-lg border-b border-gray-200 dark:border-gray-700 z-10' },
                React.createElement('div', { className: 'max-w-7xl mx-auto px-4 py-4' },
                    React.createElement('div', { className: 'flex items-center justify-between' },
                        React.createElement('h1', { className: 'text-lg font-bold text-gray-900 dark:text-gray-100' }, 'All Shipments'),
                        React.createElement('button', {
                            onClick: onNewShipment,
                            className: 'bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-600 text-white px-3 py-2 rounded-md text-sm font-medium transition-colors border border-green-600 dark:border-green-700'
                        }, '+ New Shipment')
                    )
                )
            ),

            React.createElement('div', { className: 'max-w-7xl mx-auto px-4 py-6' },
                (drafts.length > 0) && (
                    React.createElement('div', { className: 'mb-8' },
                        React.createElement('h2', { className: 'text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4' }, `Drafts (${drafts.length})`),
                        React.createElement('div', { className: 'space-y-3' },
                            drafts.map(d => React.createElement(ShipmentItem, { key: d.id, shipment: d, type: 'draft' }))
                        )
                    )
                ),

                React.createElement('div', null,
                    React.createElement('h2', { className: 'text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4' }, 'Submitted Shipments'),
                    shipments.length > 0 ? (
                        React.createElement('div', null,
                            (() => {
                                const groupedByDate = {};
                                shipments.forEach(shipment => {
                                    const date = shipment.loading_date || 'No Date';
                                    if (!groupedByDate[date]) {
                                        groupedByDate[date] = [];
                                    }
                                    groupedByDate[date].push(shipment);
                                });

                                const sortedDates = Object.keys(groupedByDate).sort((a, b) => {
                                    if (a === 'No Date') return 1;
                                    if (b === 'No Date') return -1;
                                    return new Date(b) - new Date(a);
                                });

                                return sortedDates.map(date => 
                                    React.createElement('div', { key: date, className: 'mb-6' },
                                        React.createElement('h3', { 
                                            className: 'text-sm font-medium text-gray-700 dark:text-gray-300 mb-3 pb-2 border-b border-gray-200 dark:border-gray-600' 
                                        }, 
                                            date === 'No Date' ? 'No Loading Date' : formatDateDDMMMYYYY(date)
                                        ),
                                        React.createElement('div', { className: 'space-y-3' },
                                            groupedByDate[date].map(s => 
                                                React.createElement(ShipmentItem, { key: s.id, shipment: s, type: 'submitted' })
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
                            React.createElement('span', { className: 'text-6xl mb-3 block' }, '📦'),
                            React.createElement('p', { className: 'text-gray-500 dark:text-gray-400' }, 'No submitted shipments yet')
                        )
                    )
                )
            )
        );
    };

    // ============================================
    // MODULE: Components - ViewShipment
    // ============================================
    window.SUQCD_SHIPMENTS.ViewShipment = function({ shipmentId, onBack, masterData }) {
        const [shipment, setShipment] = React.useState(null);
        const [loading, setLoading] = React.useState(true);

        const { API_ENDPOINTS } = window.SUQCD_SHIPMENTS.Config;
        const { formatDateDDMMYYYY } = window.SUQCD_SHIPMENTS.Utils;
        const DatecodeDisplay = window.SUQCD_SHIPMENTS.DatecodeDisplay;

        React.useEffect(() => {
            const loadShipment = async () => {
                try {
                    const drafts = JSON.parse(localStorage.getItem('shipmentDrafts') || '[]');
                    const localShipment = drafts.find(s => s.id === shipmentId);
                    
                    if (localShipment) {
                        setShipment(localShipment);
                        setLoading(false);
                        return;
                    }

                    const res = await fetchFromAPIWithAuth(`${API_ENDPOINTS.shipments}${shipmentId}/`);
                    setShipment(res);
                    setLoading(false);
                    return;
                } catch (e) {
                }

                setShipment(null);
                setLoading(false);
            };

            loadShipment();
        }, [shipmentId]);

        if (loading) {
            return React.createElement('div', { className: 'flex items-center justify-center min-h-screen' },
                React.createElement('div', { className: 'text-center' },
                    React.createElement('div', { className: 'animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4' }),
                    React.createElement('p', { className: 'text-gray-600 dark:text-gray-400' }, 'Loading shipment...')
                )
            );
        }

        if (!shipment) {
            return React.createElement('div', { className: 'flex items-center justify-center min-h-screen' },
                React.createElement('p', { className: 'text-gray-600' }, 'Shipment not found')
            );
        }

        const pallets = shipment.pallets || shipment.cards || [];

        return React.createElement('div', { className: 'min-h-full' },
            React.createElement('div', { className: 'sticky top-0 bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm border-b border-gray-200/50 dark:border-gray-700/50 z-10' },
                React.createElement('div', { className: 'max-w-7xl mx-auto px-4 py-3' },
                    React.createElement('div', { className: 'flex items-center gap-3' },
                        React.createElement('button', { 
                            onClick: onBack, 
                            className: 'p-2 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 rounded-lg transition-colors' 
                        }, '← Back'),
                        React.createElement('div', null,
                            React.createElement('h1', { className: 'text-lg font-semibold text-gray-900 dark:text-gray-100' }, `${shipment.truck_number || shipment.truckNumber || 'No Truck'} - ${shipment.dealer || 'No Dealer'}`)
                        )
                    )
                )
            ),
            React.createElement('div', { className: 'max-w-7xl mx-auto px-4 py-6' },
                React.createElement('div', { className: 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 shadow-sm dark:shadow-none mb-6' },
                    React.createElement('h2', { className: 'text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4' }, 'Shipment Information'),
                    React.createElement('div', { className: 'grid grid-cols-2 gap-4 mb-4' },
                        React.createElement('div', null,
                            React.createElement('p', { className: 'text-sm text-gray-600 dark:text-gray-300 mb-1' }, 'Loading Date'),
                            React.createElement('p', { className: 'text-sm font-semibold text-gray-900 dark:text-gray-100' }, (shipment.loading_date ? formatDateDDMMYYYY(shipment.loading_date) : (shipment.loadingDate ? formatDateDDMMYYYY(shipment.loadingDate) : '-')))
                        ),
                        React.createElement('div', null,
                            React.createElement('p', { className: 'text-sm text-gray-600 dark:text-gray-300 mb-1' }, 'Grade'),
                            React.createElement('p', { className: 'text-sm font-semibold text-gray-900 dark:text-gray-100' }, 
                                (() => {
                                    const gradeObj = masterData.gradesById?.[shipment.grade];
                                    return gradeObj ? `${gradeObj.grade} - ${gradeObj.name}` : (shipment.grade || '-');
                                })()
                            )
                        )
                    ),
                    
                    React.createElement('div', { className: 'grid grid-cols-5 gap-4 mb-4' },
                        React.createElement('div', { className: 'col-span-2' },
                            React.createElement('p', { className: 'text-sm text-gray-600 dark:text-gray-300 mb-1' }, 'Truck Number'),
                            React.createElement('p', { className: 'text-sm font-semibold text-gray-900 dark:text-gray-100 font-mono' }, shipment.truck_number || shipment.truckNumber || '-')
                        ),
                        React.createElement('div', { className: 'col-span-2' },
                            React.createElement('p', { className: 'text-sm text-gray-600 dark:text-gray-300 mb-1' }, 'Truck Type'),
                            React.createElement('p', { className: 'text-sm font-semibold text-gray-900 dark:text-gray-100' }, masterData.truckTypesById?.[shipment.truck_type || shipment.truckType]?.type || '-')
                        ),
                        React.createElement('div', { className: 'col-span-1' },
                            React.createElement('p', { className: 'text-sm text-gray-600 dark:text-gray-300 mb-1' }, 'Quantity'),
                            React.createElement('p', { className: 'text-sm font-semibold text-gray-900 dark:text-gray-100 text-center' }, shipment.pallet_quantity || shipment.palletQuantity || '-')
                        )
                    ),
                    
                    React.createElement('div', { className: 'grid grid-cols-3 lg:grid-cols-12 gap-4 mb-4' },
                        React.createElement('div', { className: 'col-span-2 lg:col-span-6' },
                            React.createElement('p', { className: 'text-sm text-gray-600 dark:text-gray-300 mb-1' }, 'Dealer'),
                            React.createElement('p', { className: 'text-sm font-semibold text-gray-900 dark:text-gray-100' }, shipment.dealer || '-')
                        ),
                        React.createElement('div', { className: 'col-span-1 lg:col-span-3' },
                            React.createElement('p', { className: 'text-sm text-gray-600 dark:text-gray-300 mb-1' }, 'State'),
                            React.createElement('p', { className: 'text-sm font-semibold text-gray-900 dark:text-gray-100' }, masterData.statesById?.[shipment.state]?.state || '-')
                        ),
                        React.createElement('div', { className: 'col-span-3 lg:col-span-3' },
                            React.createElement('p', { className: 'text-sm text-gray-600 dark:text-gray-300 mb-1' }, 'Address'),
                            React.createElement('p', { className: 'text-sm font-semibold text-gray-900 dark:text-gray-100' }, shipment.Address || shipment.destination || '-')
                        )
                    ),
                    shipment.remarks && React.createElement('div', { className: 'border-t border-gray-200 dark:border-gray-700 pt-4' },
                        React.createElement('p', { className: 'text-sm text-gray-500 dark:text-gray-400 mb-2' }, 'Remarks'),
                        React.createElement('p', { className: 'text-sm text-gray-900 dark:text-gray-100 bg-gray-50 dark:bg-gray-700/50 rounded-md p-3' }, shipment.remarks)
                    )
                ),
                React.createElement('div', { className: 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 shadow-sm dark:shadow-none' },
                    React.createElement('h2', { className: 'text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4' }, `Pallets (${pallets.length})`),
                    pallets.length > 0 ? React.createElement('div', { className: 'grid gap-4 grid-cols-1 lg:grid-cols-2' },
                        pallets.map((p, idx) => React.createElement('div', { key: p.id || idx, className: 'border border-gray-200 dark:border-gray-700 rounded-lg p-4' },
                            React.createElement('div', { className: 'flex items-center justify-between mb-3' },
                                React.createElement('h3', { className: 'text-sm font-semibold text-gray-900 dark:text-gray-100' }, masterData.flavoursById?.[p.flavour || p.initialData?.flavour]?.display_name || 'Unknown Flavour'),
                                React.createElement('span', { className: 'px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs' }, `Grade: ${masterData.gradesById?.[p.grade || p.initialData?.grade]?.grade || p.grade || p.initialData?.grade || '-'}`)
                            ),
                            React.createElement('div', { className: 'mt-3 p-3 rounded-lg bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-600 border border-gray-200 dark:border-gray-600' },
                                React.createElement('h4', { className: 'text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide mb-2 text-center' }, 'Date Code Information'),
                                React.createElement(DatecodeDisplay, {
                                    batchNumber: p.batch_number || p.initialData?.batchNumber,
                                    line: p.line || p.initialData?.line,
                                    productionDate: p.prod_date || p.initialData?.productionDate,
                                    expiryDate: p.bb_date || p.initialData?.expiryDate,
                                    productionTime: (p.prod_time || p.initialData?.productionTime || '').toString().slice(0,5),
                                    masterData: masterData,
                                    className: 'text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-800 p-2 rounded-lg border text-center'
                                })
                            )
                        ))
                    ) : React.createElement('p', { className: 'text-gray-500 dark:text-gray-400 text-center py-8' }, 'No pallets in this shipment')
                ),
                
                React.createElement('div', { className: 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 shadow-sm dark:shadow-none mt-6' },
                    React.createElement('div', { className: 'flex flex-col sm:flex-row gap-3 sm:justify-end' },
                        React.createElement('button', { onClick: async () => {
                            if (!window.confirm('Delete this shipment?')) return;
                            if (typeof shipmentId === 'number') {
                                try { await fetchFromAPIWithAuth(`${API_ENDPOINTS.shipments}${shipmentId}/`, { method: 'DELETE' }); onBack(); }
                                catch(e) {}
                            } else {
                                const drafts = JSON.parse(localStorage.getItem('shipmentDrafts') || '[]');
                                const filtered = drafts.filter(d => d.id !== shipmentId);
                                localStorage.setItem('shipmentDrafts', JSON.stringify(filtered));
                                onBack();
                            }
                        }, className: 'px-4 py-2.5 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-800/30 text-red-700 dark:text-red-300 rounded-lg transition-colors text-sm font-medium border border-red-200 dark:border-red-700 order-1' }, 'Delete'),
                        React.createElement('button', { 
                            onClick: () => window.location.hash = `#edit/${shipment.id || shipmentId}`, 
                            className: 'px-4 py-2.5 bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 text-white rounded-lg transition-colors text-sm font-medium border border-blue-600 dark:border-blue-700 order-2' 
                        }, 'Edit')
                    )
                )
            )
        );
    };

    // ============================================
    // MODULE: Main Application
    // ============================================
    window.SUQCD_SHIPMENTS.ShipmentsApp = function() {
        const { masterData, loading } = window.SUQCD_SHIPMENTS.Hooks.useMasterData();
        const [currentView, setCurrentView] = React.useState('list');
        const [selectedShipmentId, setSelectedShipmentId] = React.useState(null);
        const [stateRestored, setStateRestored] = React.useState(false);
        const [user, setUser] = React.useState(null);
        const [authChecking, setAuthChecking] = React.useState(true);

        const AppState = window.SUQCD_SHIPMENTS.AppState;
        const ShipmentList = window.SUQCD_SHIPMENTS.ShipmentList;
        const ShipmentEditor = window.SUQCD_SHIPMENTS.ShipmentEditor;
        const ViewShipment = window.SUQCD_SHIPMENTS.ViewShipment;
        const ToastProvider = window.SUQCD_SHIPMENTS.ToastProvider;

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

            const handleLogout = () => {
                window.location.href = '/login/';
            };

            window.addEventListener('auth:logout', handleLogout);
            return () => window.removeEventListener('auth:logout', handleLogout);
        }, []);

        React.useEffect(() => {
            if (!stateRestored && !loading) {
                const savedState = AppState.load();
                if (savedState && savedState.url === window.location.hash) {
                    setCurrentView(savedState.currentView);
                    setSelectedShipmentId(savedState.selectedShipmentId);
                    console.log('Restored app state from localStorage:', savedState);
                }
                setStateRestored(true);
            }
        }, [loading, stateRestored]);

        React.useEffect(() => {
            const handleHashChange = () => {
                const hash = window.location.hash.slice(1);
                let newView = 'list';
                let newShipmentId = null;
                
                if (hash === '') {
                    newView = 'list';
                    newShipmentId = null;
                } else if (hash === 'new') {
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
                } else {
                    newView = 'list';
                    newShipmentId = null;
                }
                
                setCurrentView(newView);
                setSelectedShipmentId(newShipmentId);
                
                AppState.save(newView, newShipmentId);
            };

            handleHashChange();
            window.addEventListener('hashchange', handleHashChange);
            return () => window.removeEventListener('hashchange', handleHashChange);
        }, []);

        const handleNewShipment = () => {
            window.location.hash = '#new';
        };

        const handleEditShipment = (id) => {
            window.location.hash = `#edit/${id}`;
        };

        const handleBack = () => {
            window.location.hash = '';
        };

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
                React.createElement(window.SUQCD_NAVBAR.UniversalNavbar, { user, showNavbar: true }),
                
                React.createElement('div', { className: 'pt-4' },
                    currentView === 'list' ? 
                        React.createElement(ShipmentList, {
                            onViewShipment: (id) => { window.location.hash = `#view/${id}`; },
                            onEditShipment: handleEditShipment,
                            onNewShipment: handleNewShipment,
                            masterData
                        }) :
                    currentView === 'editor' ? React.createElement(ShipmentEditor, {
                        shipmentId: selectedShipmentId,
                        onBack: handleBack,
                        masterData
                    }) :
                    React.createElement(ViewShipment, {
                        shipmentId: selectedShipmentId,
                        onBack: handleBack,
                        masterData
                    })
                )
            )
        );
    };

    // ============================================
    // MODULE: Initialization
    // ============================================
    window.SUQCD_SHIPMENTS.init = function() {
        // Clean up old drafts on startup
        window.SUQCD_SHIPMENTS.Utils.cleanupOldDrafts();
        
        // Mount the React application
        const root = ReactDOM.createRoot(document.getElementById('react-root'));
        root.render(React.createElement(window.SUQCD_SHIPMENTS.ShipmentsApp)); return root;
    };

export function mountShipments() {
  const root = window.SUQCD_SHIPMENTS.init();
  return () => root?.unmount?.();
}

