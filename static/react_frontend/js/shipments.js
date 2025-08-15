// React Shipments Component with API Integration
const { useState, useEffect, useRef, createContext, useContext } = React;
const { createRoot } = ReactDOM;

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

  return React.createElement(ToastContext.Provider, { value: { showToast } },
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
}

// Utility functions
function formatDateDDMMYY(dateStr) {
  if (!dateStr) return "";
  const [year, month, day] = dateStr.split("-");
  return `${day}${month}${year.slice(-2)}`;
}

function formatDateDDMMYYYY(dateStr) {
  if (!dateStr) return "";
  const [year, month, day] = dateStr.split("-");
  return `${day}/${month}/${year}`;
}

// Custom hook for API data
function useAPIData() {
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
        const [gradesRes, linesRes, truckTypesRes, flavoursRes, statesRes] = await Promise.all([
          fetchFromAPI(API_ENDPOINTS.grades),
          fetchFromAPI(API_ENDPOINTS.lines),
          fetchFromAPI(API_ENDPOINTS.truckTypes),
          fetchFromAPI(API_ENDPOINTS.flavours),
          fetchFromAPI(API_ENDPOINTS.states)
        ]);

        const normalize = (data) => Array.isArray(data) ? data : (data && Array.isArray(data.results) ? data.results : []);

        setMasterData({
          grades: normalize(gradesRes),
          lines: normalize(linesRes),
          truckTypes: normalize(truckTypesRes),
          flavours: normalize(flavoursRes),
          states: normalize(statesRes)
        });
      } catch (error) {
        console.error('Failed to load master data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadMasterData();
  }, []);

  return { masterData, loading };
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
  const [checkingGrade, setCheckingGrade] = useState(false);

  const cardRef = useRef(null);

  useEffect(() => {
    if (focusOnRender) {
      cardRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [focusOnRender]);

  // Auto-calculate expiry date when production date or flavour changes
  useEffect(() => {
    if (productionDate && flavour) {
      const flavourObj = masterData.flavours.find(f => f.id === parseInt(flavour));
      if (flavourObj && window.SUQCD_EXPIRY) {
        try {
          const computed = window.SUQCD_EXPIRY.computeBestBeforeDate(flavourObj, productionDate);
          setExpiryDate(computed);
        } catch (error) {
          console.warn('Failed to compute expiry date:', error);
          // Fallback to 6 months
          const date = new Date(productionDate);
          date.setMonth(date.getMonth() + 6);
          setExpiryDate(date.toISOString().split("T")[0]);
        }
      }
    }
  }, [productionDate, flavour, masterData.flavours]);

  // Auto-check grade when all required fields are filled
  useEffect(() => {
    const checkGrade = async () => {
      if (flavour && batchNumber && productionDate && productionTime && !checkingGrade) {
        setCheckingGrade(true);
        try {
          const params = new URLSearchParams({
            flavour_id: flavour,
            batch_number: batchNumber,
            date: productionDate,
            time: productionTime + ':00'
          });
          
          const response = await fetchFromAPI(`${API_ENDPOINTS.checkGrade}?${params}`, {
            suppressGlobalError: true
          });
          
          if (response.grade) {
            setGrade(response.grade.id);
          }
        } catch (error) {
          // Default to 'No Data' grade if check fails (use legacy 'N')
          const noDataGrade = masterData.grades.find(g => g.grade === 'N');
          if (noDataGrade) {
            setGrade(noDataGrade.id);
          }
        } finally {
          setCheckingGrade(false);
        }
      }
    };

    checkGrade();
  }, [flavour, batchNumber, productionDate, productionTime, masterData.grades]);

  useEffect(() => {
    if (onUpdate) {
      onUpdate(id, getCurrentCardData());
    }
  }, [flavour, grade, batchNumber, productionDate, line, productionTime, expiryDate]);

  const handleBatchChange = (e) => {
    let value = e.target.value.toUpperCase().replace(/O/g, "0");
    if (value.length > 5) value = value.slice(0, 5);
    setBatchNumber(value);
  };

  const getCurrentCardData = () => ({
    flavour: parseInt(flavour) || null,
    grade: parseInt(grade) || null,
    expiryDate,
    batchNumber,
    productionDate,
    line: parseInt(line) || null,
    productionTime
  });

  const handleDuplicate = () => {
    onDuplicate(id, getCurrentCardData());
  };

  const expiryFormatted = formatDateDDMMYY(expiryDate);
  const productionFormatted = formatDateDDMMYY(productionDate);
  const lineCode = masterData.lines.find(l => l.id === parseInt(line))?.line || '?';
  const dateCode = `BB${expiryFormatted || "??"}${batchNumber || "??"}\n${productionFormatted || "??"}${lineCode}${productionTime || "??"}`;

  const isComplete = flavour && productionDate && batchNumber && line && productionTime;
  const flavourObj = masterData.flavours.find(f => f.id === parseInt(flavour));
  const gradeObj = masterData.grades.find(g => g.id === parseInt(grade));

  return React.createElement('div', {
    ref: cardRef,
    className: `group relative rounded-2xl bg-white dark:bg-gray-800 p-4 shadow-lg hover:shadow-xl transition-all duration-300 w-full border-l-4 ${
      isComplete ? 'border-l-green-500' : 'border-l-amber-400'
    }`
  },
    React.createElement('div', { className: 'flex items-center justify-between mb-4' },
      React.createElement('h1', { className: 'text-xl font-bold text-gray-900 dark:text-gray-100' },
        `${serial.toString().padStart(2, "0")} - ${flavourObj?.display_name || 'Select Flavour'}`
      ),
      React.createElement('div', { className: 'text-center bg-gray-50 dark:bg-gray-700 rounded-lg px-3 py-2' },
        React.createElement('p', { className: 'text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide' }, 'Grade'),
        React.createElement('span', { 
          className: `text-lg font-bold ${checkingGrade ? 'text-blue-500' : 'text-gray-900 dark:text-gray-100'}`
        }, checkingGrade ? '...' : (gradeObj?.grade || '-'))
      )
    ),

    React.createElement('div', { className: 'space-y-3' },
      // First row: Flavour, Expiry Date, Batch Number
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
            placeholder: 'AB123',
            className: 'w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors font-mono'
          })
        )
      ),

      // Second row: Production Date, Line, Production Time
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
          React.createElement('label', { className: 'absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500' }, 'Line'),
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

    // Date Code Information
    React.createElement('div', { className: 'mt-4 p-3 rounded-xl bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-600 border border-gray-200 dark:border-gray-600' },
      React.createElement('h3', { className: 'text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide mb-2 text-center' }, 'Date Code Information'),
      React.createElement('p', { 
        className: 'text-sm font-mono whitespace-pre-line text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-800 p-2 rounded-lg border text-center'
      }, dateCode)
    ),

    // Action buttons
    React.createElement('div', { className: 'flex gap-3 mt-4 pt-3 border-t border-gray-200 dark:border-gray-600' },
      React.createElement('button', {
        onClick: () => onDelete(id),
        className: 'flex-1 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors duration-200 flex items-center justify-center gap-2'
      },
        React.createElement('span', null, '🗑️'),
        'Delete'
      ),
      React.createElement('button', {
        onClick: handleDuplicate,
        className: 'flex-1 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors duration-200 flex items-center justify-center gap-2'
      },
        React.createElement('span', null, '📦'),
        'Duplicate'
      )
    )
  );
}

// Shipment Editor Component
function ShipmentEditor({ shipmentId, onBack, masterData }) {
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
      if (!c.flavour || !c.productionDate || !c.batchNumber || !c.line || !c.productionTime || !c.grade || !c.expiryDate) {
        showToast(`Pallet #${i + 1} has incomplete data. Ensure all fields are filled and grade/BB date are calculated.`, 'warning');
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
          flavour: parseInt(card.initialData.flavour, 10),
          grade: parseInt(card.initialData.grade, 10),
          bb_date: card.initialData.expiryDate,
          batch_number: card.initialData.batchNumber,
          prod_date: card.initialData.productionDate,
          line: parseInt(card.initialData.line, 10),
          prod_time: card.initialData.productionTime ? (card.initialData.productionTime.length === 5 ? `${card.initialData.productionTime}:00` : card.initialData.productionTime) : null
        }))
      };
      const url = shipmentId && typeof shipmentId === 'number' ? `${API_ENDPOINTS.shipments}${shipmentId}/` : API_ENDPOINTS.shipments;
      const method = shipmentId && typeof shipmentId === 'number' ? 'PUT' : 'POST';
      const response = await fetchFromAPI(url, { method, body: JSON.stringify(payload) });
      showToast('Shipment submitted successfully!', 'success');
      // Remove related draft if any
      const drafts = JSON.parse(localStorage.getItem('shipmentDrafts') || '[]');
      const filtered = drafts.filter(d => d.truck_number !== shipmentData.truckNumber || d.loading_date !== shipmentData.loadingDate);
      localStorage.setItem('shipmentDrafts', JSON.stringify(filtered));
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

  return React.createElement('div', { className: 'min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-gray-200 dark:from-gray-900 dark:via-gray-800 dark:to-gray-700' },
    // Header
    React.createElement('div', { className: 'sticky top-16 bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg border-b border-gray-200 dark:border-gray-700 z-10' },
      React.createElement('div', { className: 'max-w-7xl mx-auto px-4 py-4' },
        React.createElement('div', { className: 'flex items-center justify-between' },
          React.createElement('div', { className: 'flex items-center gap-4' },
            React.createElement('button', {
              onClick: onBack,
              className: 'p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors'
            }, '←'),
            React.createElement('div', null,
              React.createElement('h1', { className: 'text-xl font-bold text-gray-900 dark:text-gray-100' }, getTitle())
            )
          ),
          React.createElement('button', {
            onClick: () => addCard(),
            className: 'bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-4 py-2 rounded-xl font-medium transition-all duration-200 flex items-center gap-2 shadow-lg hover:shadow-xl'
          },
            React.createElement('span', null, '+'),
            React.createElement('span', { className: 'hidden sm:inline' }, 'Add Pallet')
          )
        )
      )
    ),

    // Content
    React.createElement('div', { className: 'max-w-7xl mx-auto px-4 py-6' },
      // Shipment Details Form
      React.createElement('div', { className: 'bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg mb-6' },
        React.createElement('h2', { className: 'text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4' }, 'Shipment Details'),
        
        // First row
        React.createElement('div', { className: 'grid grid-cols-1 md:grid-cols-3 gap-4 mb-4' },
          React.createElement('div', { className: 'relative' },
            React.createElement('label', { className: 'absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500' }, 'Truck Number'),
            React.createElement('input', {
              type: 'text',
              value: shipmentData.truckNumber,
              onChange: handleTruckNumberChange,
              className: 'w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors font-mono',
              placeholder: 'ABC-123'
            })
          ),
          React.createElement('div', { className: 'relative' },
            React.createElement('label', { className: 'absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500' }, 'Loading Date'),
            React.createElement('input', {
              type: 'date',
              value: shipmentData.loadingDate,
              onChange: (e) => handleInputChange('loadingDate', e.target.value),
              className: 'w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
            })
          ),
          React.createElement('div', { className: 'relative' },
            React.createElement('label', { className: 'absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500' }, 'Pallet Quantity'),
            React.createElement('input', {
              type: 'number',
              value: shipmentData.palletQuantity,
              onChange: (e) => handleInputChange('palletQuantity', e.target.value),
              className: 'w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors',
              min: '1'
            })
          )
        ),

        // Second row
        React.createElement('div', { className: 'grid grid-cols-1 md:grid-cols-3 gap-4 mb-4' },
          React.createElement('div', { className: 'relative' },
            React.createElement('label', { className: 'absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500' }, 'Grade'),
            React.createElement('select', {
              value: shipmentData.grade,
              onChange: (e) => handleInputChange('grade', e.target.value),
              className: 'w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
            },
              React.createElement('option', { value: '' }, 'Select Grade'),
              masterData.grades.map(g =>
                React.createElement('option', { key: g.id, value: g.id }, g.grade)
              )
            )
          ),
          React.createElement('div', { className: 'relative' },
            React.createElement('label', { className: 'absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500' }, 'Truck Type'),
            React.createElement('select', {
              value: shipmentData.truckType,
              onChange: (e) => handleInputChange('truckType', e.target.value),
              className: 'w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
            },
              React.createElement('option', { value: '' }, 'Select Type'),
              masterData.truckTypes.map(t =>
                React.createElement('option', { key: t.id, value: t.id }, t.type)
              )
            )
          ),
          React.createElement('div', { className: 'relative' },
            React.createElement('label', { className: 'absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500' }, 'Dealer'),
            React.createElement('input', {
              type: 'text',
              value: shipmentData.dealer,
              onChange: (e) => handleInputChange('dealer', e.target.value),
              className: 'w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
            })
          )
        ),

        // Third row
        React.createElement('div', { className: 'grid grid-cols-1 md:grid-cols-2 gap-4 mb-4' },
          React.createElement('div', { className: 'relative' },
            React.createElement('label', { className: 'absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500' }, 'Destination'),
            React.createElement('input', {
              type: 'text',
              value: shipmentData.destination,
              onChange: (e) => handleInputChange('destination', e.target.value),
              className: 'w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
            })
          ),
          React.createElement('div', { className: 'relative' },
            React.createElement('label', { className: 'absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500' }, 'State'),
            React.createElement('select', {
              value: shipmentData.state,
              onChange: (e) => handleInputChange('state', e.target.value),
              className: 'w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
            },
              React.createElement('option', { value: '' }, 'Select State'),
              masterData.states.map(state =>
                React.createElement('option', { key: state.id, value: state.id }, state.state)
              )
            )
          )
        ),

        // Remarks
        React.createElement('div', { className: 'relative' },
          React.createElement('label', { className: 'absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500' }, 'Remarks'),
          React.createElement('textarea', {
            value: shipmentData.remarks,
            onChange: (e) => handleInputChange('remarks', e.target.value),
            rows: 3,
            className: 'w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors resize-none',
            placeholder: 'Additional notes...'
          })
        )
      ),

      // Pallets section
      cards.length === 0 ? (
        React.createElement('div', { className: 'text-center py-16' },
          React.createElement('div', { className: 'w-20 h-20 mx-auto mb-4 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center' },
            React.createElement('span', { className: 'text-4xl' }, '📦')
          ),
          React.createElement('h2', { className: 'text-xl font-bold text-gray-900 dark:text-gray-100 mb-2' }, 'No pallets yet'),
          React.createElement('p', { className: 'text-gray-600 dark:text-gray-400 mb-6' }, 'Add pallets to this shipment'),
          React.createElement('button', {
            onClick: () => addCard(),
            className: 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-6 py-3 rounded-xl font-medium transition-all duration-200 inline-flex items-center gap-2 shadow-lg hover:shadow-xl'
          },
            React.createElement('span', null, '+'),
            'Add First Pallet'
          )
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
              masterData
            })
          )
        )
      ),

      // Action buttons
      React.createElement('div', { className: 'bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg mt-6' },
        React.createElement('div', { className: 'flex flex-wrap gap-4 justify-end' },
          React.createElement('button', {
            onClick: handleDeleteAll,
            className: 'bg-red-500 hover:bg-red-600 text-white px-6 py-3 rounded-xl font-medium transition-colors duration-200 flex items-center gap-2'
          },
            React.createElement('span', null, '🗑️'),
            React.createElement('span', { className: 'hidden sm:inline' }, 'Delete Shipment')
          ),
          React.createElement('button', {
            onClick: handleSave,
            disabled: saving,
            className: 'bg-gray-500 hover:bg-gray-600 disabled:opacity-50 text-white px-6 py-3 rounded-xl font-medium transition-colors duration-200 flex items-center gap-2'
          },
            React.createElement('span', null, saving ? '⏳' : '💾'),
            React.createElement('span', { className: 'hidden sm:inline' }, saving ? 'Saving...' : 'Save')
          ),
          React.createElement('button', {
            onClick: handleSubmit,
            disabled: submitting,
            className: 'bg-green-500 hover:bg-green-600 disabled:opacity-50 text-white px-6 py-3 rounded-xl font-medium transition-colors duration-200 flex items-center gap-2'
          },
            React.createElement('span', null, submitting ? '⏳' : '📤'),
            React.createElement('span', { className: 'hidden sm:inline' }, submitting ? 'Submitting...' : 'Submit')
          )
        )
      )
    )
  );
}

// Shipment List Component (supports local drafts + API submitted)
function ShipmentList({ onViewShipment, onEditShipment, onNewShipment, masterData }) {
  const [drafts, setDrafts] = useState([]);
  const [shipments, setShipments] = useState([]); // submitted from API
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  useEffect(() => {
    loadLocalDrafts();
    loadShipments();
  }, []);

  const loadLocalDrafts = () => {
    try {
      const localDrafts = JSON.parse(localStorage.getItem('shipmentDrafts') || '[]');
      setDrafts(localDrafts);
    } catch (e) {
      setDrafts([]);
    }
  };

  const loadShipments = async (pageNum = 1) => {
    try {
      setLoading(true);
      const response = await fetchFromAPI(`${API_ENDPOINTS.shipments}?page=${pageNum}`);
      
      if (pageNum === 1) {
        setShipments(response.results || []);
      } else {
        setShipments(prev => [...prev, ...(response.results || [])]);
      }
      
      setHasMore(!!response.next);
      setPage(pageNum);
    } catch (error) {
      console.error('Failed to load shipments from API, falling back to local submitted:', error);
      // if API fails, we still show drafts; submitted remains empty without the card
      setShipments([]);
      setHasMore(false);
    } finally {
      setLoading(false);
    }
  };

  const handleLoadMore = () => {
    loadShipments(page + 1);
  };

  const handleDelete = async (shipment, type) => {
    if (!window.confirm("Are you sure you want to delete this shipment?")) return;
    if (type === 'draft') {
      const updated = drafts.filter(d => d.id !== shipment.id);
      localStorage.setItem('shipmentDrafts', JSON.stringify(updated));
      setDrafts(updated);
      return;
    }
    try {
      // server submitted
      await fetchFromAPI(`${API_ENDPOINTS.shipments}${shipment.id}/`, { method: 'DELETE' });
      setShipments(prev => prev.filter(s => s.id !== shipment.id));
      showGlobalApiSuccess('Shipment deleted');
    } catch (error) {
      showGlobalApiError('Failed to delete shipment');
    }
  };

  const ShipmentItem = ({ shipment, type }) => (
    React.createElement('div', {
      className: 'bg-white dark:bg-gray-800 rounded-xl p-4 shadow hover:shadow-lg transition-all duration-200 cursor-pointer',
      onClick: () => onViewShipment(shipment.id)
    },
      React.createElement('div', { className: 'flex items-center justify-between' },
        React.createElement('div', { className: 'flex-1' },
          React.createElement('h3', { className: 'font-semibold text-gray-900 dark:text-gray-100' },
            `${(shipment.truck_number || shipment.truckNumber || 'No Truck')} - ${(shipment.loading_date ? formatDateDDMMYYYY(shipment.loading_date) : (shipment.loadingDate ? formatDateDDMMYYYY(shipment.loadingDate) : 'No Date'))} - ${(shipment.dealer || '-')}`
          ),
          React.createElement('div', { className: 'flex flex-wrap gap-4 mt-2 text-sm text-gray-600 dark:text-gray-400' },
            React.createElement('span', null, `Destination: ${shipment.destination || '-'}`),
            React.createElement('span', null, `State: ${masterData.states.find(s => s.id === (shipment.state))?.state || shipment.state || '-'}`)
            React.createElement('span', null, `Pallets: ${(shipment.pallets?.length ?? shipment.cards?.length) || 0}`),
            React.createElement('span', { className: 'hidden lg:inline' }, `Grade: ${masterData.grades.find(g => g.id === (shipment.grade))?.grade || '-'}`),
            React.createElement('span', { className: 'hidden xl:inline' }, `Type: ${masterData.truckTypes.find(t => t.id === (shipment.truck_type || shipment.truckType))?.type || '-'}`)
          )
        ),
        React.createElement('div', { className: 'flex gap-2 ml-4' },
          React.createElement('button', {
            onClick: (e) => {
              e.stopPropagation();
              onEditShipment(shipment.id);
            },
            className: 'p-2 bg-blue-100 hover:bg-blue-200 dark:bg-blue-900 dark:hover:bg-blue-800 rounded-lg transition-colors'
          }, '✏️'),
          React.createElement('button', {
            onClick: (e) => {
              e.stopPropagation();
              handleDelete(shipment, type);
            },
            className: 'p-2 bg-red-100 hover:bg-red-200 dark:bg-red-900 dark:hover:bg-red-800 rounded-lg transition-colors'
          }, '🗑️')
        )
      )
    )
  );

  if (loading) {
    return React.createElement('div', { className: 'flex items-center justify-center min-h-screen' },
      React.createElement('div', { className: 'text-center' },
        React.createElement('div', { className: 'animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto' }),
        React.createElement('p', { className: 'mt-4 text-gray-600' }, 'Loading shipments...')
      )
    );
  }

  return React.createElement('div', { className: 'min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-gray-200 dark:from-gray-900 dark:via-gray-800 dark:to-gray-700' },
    // Header
    React.createElement('div', { className: 'sticky top-16 bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg border-b border-gray-200 dark:border-gray-700 z-10' },
      React.createElement('div', { className: 'max-w-7xl mx-auto px-4 py-4' },
        React.createElement('div', { className: 'flex items-center justify-between' },
          React.createElement('h1', { className: 'text-2xl font-bold text-gray-900 dark:text-gray-100' }, 'Shipments'),
          React.createElement('button', {
            onClick: onNewShipment,
            className: 'bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-4 py-2 rounded-xl font-medium transition-all duration-200 flex items-center gap-2 shadow-lg hover:shadow-xl'
          },
            React.createElement('span', null, '+'),
            React.createElement('span', { className: 'hidden sm:inline' }, 'New Shipment')
          )
        )
      )
    ),

    // Content
    React.createElement('div', { className: 'max-w-7xl mx-auto px-4 py-6' },
      // Drafts section
      (drafts.length > 0) && (
        React.createElement('div', { className: 'mb-8' },
          React.createElement('h2', { className: 'text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4' }, `Drafts (${drafts.length})`),
          React.createElement('div', { className: 'space-y-3' },
            drafts.map(d => React.createElement(ShipmentItem, { key: d.id, shipment: d, type: 'draft' }))
          )
        )
      ),

      // Submitted section
      React.createElement('div', null,
        React.createElement('h2', { className: 'text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4' }, `Submitted Shipments (${shipments.length})`),
        shipments.length > 0 ? (
          React.createElement('div', null,
            React.createElement('div', { className: 'space-y-3' },
              shipments.map(s => React.createElement(ShipmentItem, { key: s.id, shipment: s, type: 'submitted' }))
            ),
            hasMore && React.createElement('div', { className: 'text-center mt-6' },
              React.createElement('button', {
                onClick: handleLoadMore,
                disabled: loading,
                className: 'bg-gray-500 hover:bg-gray-600 disabled:opacity-50 text-white px-6 py-2 rounded-xl font-medium transition-colors'
              }, loading ? 'Loading...' : 'Load More')
            )
          )
        ) : (
          React.createElement('div', { className: 'text-center py-12 bg-white dark:bg-gray-800 rounded-xl' },
            React.createElement('span', { className: 'text-6xl mb-3 block' }, '📦'),
            React.createElement('p', { className: 'text-gray-500 dark:text-gray-400' }, 'No submitted shipments yet')
          )
        )
      )
    )
  );
}

// View Shipment Component (local storage + API fallback)
function ViewShipment({ shipmentId, onBack, masterData }) {
  const [shipment, setShipment] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      // Try API first when id is numeric
      if (typeof shipmentId === 'number') {
        try {
          const res = await fetchFromAPI(`${API_ENDPOINTS.shipments}${shipmentId}/`);
          setShipment(res);
          setLoading(false);
          return;
        } catch (e) {
          // fall back to local
        }
      }
      try {
        const drafts = JSON.parse(localStorage.getItem('shipmentDrafts') || '[]');
        const submitted = JSON.parse(localStorage.getItem('submittedShipments') || '[]');
        const found = [...drafts, ...submitted].find(s => s.id === shipmentId);
        setShipment(found || null);
      } catch (e) {
        setShipment(null);
      }
      setLoading(false);
    };
    load();
  }, [shipmentId]);

  if (loading) {
    return React.createElement('div', { className: 'flex items-center justify-center min-h-screen' },
      React.createElement('div', { className: 'text-center' },
        React.createElement('div', { className: 'animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto' }),
        React.createElement('p', { className: 'mt-4 text-gray-600' }, 'Loading shipment...')
      )
    );
  }

  if (!shipment) {
    return React.createElement('div', { className: 'flex items-center justify-center min-h-screen' },
      React.createElement('p', { className: 'text-gray-600' }, 'Shipment not found')
    );
  }

  const pallets = shipment.pallets || shipment.cards || [];

  return React.createElement('div', { className: 'min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-gray-200 dark:from-gray-900 dark:via-gray-800 dark:to-gray-700' },
    React.createElement('div', { className: 'sticky top-16 bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg border-b border-gray-200 dark:border-gray-700 z-10' },
      React.createElement('div', { className: 'max-w-7xl mx-auto px-4 py-3' },
        React.createElement('div', { className: 'flex items-start justify-between flex-wrap gap-4' },
          React.createElement('div', { className: 'flex items-center gap-4' },
            React.createElement('button', { onClick: onBack, className: 'p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors' }, '←'),
            React.createElement('div', null,
              React.createElement('h1', { className: 'text-lg font-bold text-gray-900 dark:text-gray-100' }, `${shipment.truck_number || shipment.truckNumber || 'No Truck'} - ${shipment.dealer || 'No Dealer'}`),
              React.createElement('p', { className: 'text-sm text-gray-500 dark:text-gray-400' }, 
                `Loading: ${(shipment.loading_date ? formatDateDDMMYYYY(shipment.loading_date) : (shipment.loadingDate ? formatDateDDMMYYYY(shipment.loadingDate) : 'N/A'))} • Destination: ${shipment.destination || 'N/A'} • Grade: ${masterData.grades.find(g => g.id === (shipment.grade))?.grade || shipment.grade || 'N/A'}`
              )
            )
          )
        )
      )
    ),
    React.createElement('div', { className: 'max-w-7xl mx-auto px-4 py-6' },
      React.createElement('div', { className: 'bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg mb-6' },
        React.createElement('div', { className: 'flex items-center justify-between mb-4' },
          React.createElement('h2', { className: 'text-lg font-semibold text-gray-900 dark:text-gray-100' }, 'Shipment Information'),
          React.createElement('div', { className: 'flex gap-2' },
            React.createElement('button', { onClick: () => window.location.hash = `#edit/${shipment.id || shipmentId}`, className: 'px-3 py-1 rounded-lg bg-blue-500 hover:bg-blue-600 text-white text-sm' }, 'Update'),
            React.createElement('button', { onClick: async () => {
              if (!window.confirm('Delete this shipment?')) return;
              if (typeof shipmentId === 'number') {
                try { await fetchFromAPI(`${API_ENDPOINTS.shipments}${shipmentId}/`, { method: 'DELETE' }); onBack(); }
                catch(e) {}
              } else {
                const drafts = JSON.parse(localStorage.getItem('shipmentDrafts') || '[]');
                const filtered = drafts.filter(d => d.id !== shipmentId);
                localStorage.setItem('shipmentDrafts', JSON.stringify(filtered));
                onBack();
              }
            }, className: 'px-3 py-1 rounded-lg bg-red-500 hover:bg-red-600 text-white text-sm' }, 'Delete')
          )
        ),
        React.createElement('div', { className: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4' },
          React.createElement('div', null,
            React.createElement('p', { className: 'text-sm text-gray-500 dark:text-gray-400' }, 'Truck Number'),
            React.createElement('p', { className: 'text-lg font-semibold' }, shipment.truck_number || shipment.truckNumber || '-')
          ),
          React.createElement('div', null,
            React.createElement('p', { className: 'text-sm text-gray-500 dark:text-gray-400' }, 'Loading Date'),
            React.createElement('p', { className: 'text-lg font-semibold' }, (shipment.loading_date ? formatDateDDMMYYYY(shipment.loading_date) : (shipment.loadingDate ? formatDateDDMMYYYY(shipment.loadingDate) : '-')))
          ),
          React.createElement('div', null,
            React.createElement('p', { className: 'text-sm text-gray-500 dark:text-gray-400' }, 'Pallet Quantity'),
            React.createElement('p', { className: 'text-lg font-semibold' }, shipment.pallet_quantity || shipment.palletQuantity || '-')
          ),
          React.createElement('div', null,
            React.createElement('p', { className: 'text-sm text-gray-500 dark:text-gray-400' }, 'Grade'),
            React.createElement('p', { className: 'text-lg font-semibold' }, masterData.grades.find(g => g.id === (shipment.grade))?.grade || shipment.grade || '-')
          ),
          React.createElement('div', null,
            React.createElement('p', { className: 'text-sm text-gray-500 dark:text-gray-400' }, 'Truck Type'),
            React.createElement('p', { className: 'text-lg font-semibold' }, masterData.truckTypes.find(t => t.id === (shipment.truck_type || shipment.truckType))?.type || shipment.truckType || '-')
          ),
          React.createElement('div', null,
            React.createElement('p', { className: 'text-sm text-gray-500 dark:text-gray-400' }, 'Dealer'),
            React.createElement('p', { className: 'text-lg font-semibold' }, shipment.dealer || '-')
          ),
          React.createElement('div', null,
            React.createElement('p', { className: 'text-sm text-gray-500 dark:text-gray-400' }, 'Destination'),
            React.createElement('p', { className: 'text-lg font-semibold' }, shipment.destination || '-')
          ),
          React.createElement('div', null,
            React.createElement('p', { className: 'text-sm text-gray-500 dark:text-gray-400' }, 'State'),
            React.createElement('p', { className: 'text-lg font-semibold' }, masterData.states.find(s => s.id === (shipment.state))?.state || shipment.state || '-')
          )
        )
      ),
      React.createElement('div', { className: 'bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg' },
        React.createElement('h2', { className: 'text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4' }, `Pallets (${pallets.length})`),
        pallets.length > 0 ? React.createElement('div', { className: 'grid gap-4 grid-cols-1 lg:grid-cols-2 xl:grid-cols-3' },
          pallets.map((p, idx) => {
            const flavourObj = masterData.flavours.find(f => f.id === (p.flavour || p.initialData?.flavour));
            const gradeObj = masterData.grades.find(g => g.id === (p.grade || p.initialData?.grade));
            const lineObj = masterData.lines.find(l => l.id === (p.line || p.initialData?.line));
            const prodDate = p.prod_date || p.initialData?.productionDate;
            const prodTime = (p.prod_time || p.initialData?.productionTime || '').toString().slice(0,5);
            const batchNum = p.batch_number || p.initialData?.batchNumber;
            const expiryFormatted = formatDateDDMMYY(p.bb_date || p.initialData?.expiryDate);
            const productionFormatted = formatDateDDMMYY(prodDate);
            const lineCode = lineObj?.line || '?';
            const dateCode = `BB${expiryFormatted || '??'}${batchNum || '??'}\n${productionFormatted || '??'}${lineCode}${prodTime || '??'}`;
            
            return React.createElement('div', { key: p.id || idx, className: 'border border-gray-200 dark:border-gray-700 rounded-xl p-4' },
              React.createElement('div', { className: 'flex items-center justify-between mb-3' },
                React.createElement('h3', { className: 'font-semibold text-gray-900 dark:text-gray-100' }, flavourObj?.display_name || 'Unknown Flavour'),
                React.createElement('span', { className: 'px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-sm' }, `Grade: ${gradeObj?.grade || '-'}`)
              ),
              React.createElement('div', { className: 'mt-3 p-3 rounded-xl bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-600 border border-gray-200 dark:border-gray-600' },
                React.createElement('h4', { className: 'text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide mb-2 text-center' }, 'Date Code Information'),
                React.createElement('p', { className: 'text-xs font-mono whitespace-pre-line text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-800 p-2 rounded-lg border text-center' }, dateCode)
              ),
              React.createElement('div', { className: 'grid grid-cols-2 gap-2 mt-3 text-xs' },
                React.createElement('div', null,
                  React.createElement('p', { className: 'text-gray-500 dark:text-gray-400' }, 'Prod Date'),
                  React.createElement('p', { className: 'font-medium' }, prodDate ? formatDateDDMMYYYY(prodDate) : '-')
                ),
                React.createElement('div', null,
                  React.createElement('p', { className: 'text-gray-500 dark:text-gray-400' }, 'Expiry Date'),
                  React.createElement('p', { className: 'font-medium' }, p.bb_date ? formatDateDDMMYYYY(p.bb_date) : (p.initialData?.expiryDate ? formatDateDDMMYYYY(p.initialData.expiryDate) : '-'))
                ),
                React.createElement('div', null,
                  React.createElement('p', { className: 'text-gray-500 dark:text-gray-400' }, 'Batch'),
                  React.createElement('p', { className: 'font-medium font-mono' }, batchNum || '-')
                ),
                React.createElement('div', null,
                  React.createElement('p', { className: 'text-gray-500 dark:text-gray-400' }, 'Line'),
                  React.createElement('p', { className: 'font-medium' }, lineCode || '-')
                )
              ),
              prodTime && React.createElement('div', { className: 'mt-2 pt-2 border-t border-gray-100 dark:border-gray-700' },
                React.createElement('p', { className: 'text-gray-500 dark:text-gray-400 text-xs' }, 'Production Time'),
                React.createElement('p', { className: 'font-medium text-xs' }, prodTime)
              )
            )
          })
        ) : React.createElement('p', { className: 'text-gray-500 dark:text-gray-400 text-center py-8' }, 'No pallets in this shipment')
      )
    )
  );
}

// Main App Component
function ShipmentsApp() {
  const [currentView, setCurrentView] = useState('list');
  const [selectedShipmentId, setSelectedShipmentId] = useState(null);
  const { masterData, loading } = useAPIData();

  // Handle URL hash navigation
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.slice(1);
      if (hash.startsWith('edit/')) {
        const id = hash.split('/')[1];
        const numericId = parseInt(id);
        setSelectedShipmentId(isNaN(numericId) ? id : numericId);
        setCurrentView('editor');
      } else if (hash.startsWith('view/')) {
        const id = hash.split('/')[1];
        setSelectedShipmentId(isNaN(parseInt(id)) ? id : parseInt(id));
        setCurrentView('view');
      } else if (hash === 'new') {
        setSelectedShipmentId(null);
        setCurrentView('editor');
      } else {
        setCurrentView('list');
        setSelectedShipmentId(null);
      }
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

  if (loading) {
    return React.createElement('div', { className: 'flex items-center justify-center min-h-screen' },
      React.createElement('div', { className: 'text-center' },
        React.createElement('div', { className: 'animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4' }),
        React.createElement('p', { className: 'text-gray-600 dark:text-gray-400' }, 'Loading master data...')
      )
    );
  }

  return React.createElement(ToastProvider, null,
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
  );
}

// Mount the app
const root = createRoot(document.getElementById('react-root'));
root.render(React.createElement(ShipmentsApp));