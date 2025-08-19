// React Laboratory Component with API Integration
const { useState, useEffect, useRef, createContext, useContext } = React;
const { createRoot } = ReactDOM;

// API Configuration
const API_ENDPOINTS = {
  batches: '/api/lab/batches/',
  hourlyAnalysis: '/api/lab/hourly-analysis/',
  grades: '/api/trace/grades/',
  lines: '/api/trace/lines/',
  flavours: '/api/trace/flavours/',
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
function formatDateTime(dateTimeStr) {
  if (!dateTimeStr) return "";
  const date = new Date(dateTimeStr);
  return date.toLocaleString();
}

function formatDate(dateStr) {
  if (!dateStr) return "";
  const [year, month, day] = dateStr.split("-");
  return `${day}/${month}/${year}`;
}

// Custom hook for API data
function useAPIData() {
  const [masterData, setMasterData] = useState({
    grades: [],
    lines: [],
    flavours: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadMasterData = async () => {
      try {
        const [gradesRes, linesRes, flavoursRes] = await Promise.all([
          fetchFromAPIWithAuth(API_ENDPOINTS.grades),
          fetchFromAPIWithAuth(API_ENDPOINTS.lines),
          fetchFromAPIWithAuth(API_ENDPOINTS.flavours)
        ]);

        setMasterData({
          grades: gradesRes.results || [],
          lines: linesRes.results || [],
          flavours: flavoursRes.results || []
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

// Hourly Analysis Card Component
function HourlyAnalysisCard({ id, serial, onDelete, onDuplicate, focusOnRender, initialData = {}, onUpdate, masterData, batchData }) {
  const [co2, setCo2] = useState(initialData.co2 || "");
  const [tAcid, setTAcid] = useState(initialData.tAcid || "");
  const [brix, setBrix] = useState(initialData.brix || "");
  const [grade, setGrade] = useState(initialData.grade || "");
  const [bbDate, setBbDate] = useState(initialData.bbDate || "");
  const [prodDate, setProdDate] = useState(initialData.prodDate || "");
  const [line, setLine] = useState(initialData.line || "");
  const [prodTime, setProdTime] = useState(initialData.prodTime || "");
  const [checkingGrade, setCheckingGrade] = useState(false);

  const cardRef = useRef(null);

  useEffect(() => {
    if (focusOnRender) {
      cardRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [focusOnRender]);

  // Auto-check grade based on values and batch spec
  useEffect(() => {
    const checkGrade = () => {
      if (!co2 || !tAcid || !batchData) return;
      
      setCheckingGrade(true);
      
      // Simple grade checking logic based on batch specifications
      const co2Val = parseFloat(co2);
      const taVal = parseFloat(tAcid);
      const brixVal = parseFloat(brix);
      
      let isInSpec = true;
      
      // Check CO2
      if (batchData.min_co2 && co2Val < parseFloat(batchData.min_co2)) isInSpec = false;
      if (batchData.max_co2 && co2Val > parseFloat(batchData.max_co2)) isInSpec = false;
      
      // Check TA
      if (batchData.min_ta && taVal < parseFloat(batchData.min_ta)) isInSpec = false;
      if (batchData.max_ta && taVal > parseFloat(batchData.max_ta)) isInSpec = false;
      
      // Check Brix if applicable
      const flavourObj = masterData.flavours.find(f => f.id === batchData.flavour);
      if (flavourObj?.sugar && brix) {
        if (batchData.min_brix && brixVal < parseFloat(batchData.min_brix)) isInSpec = false;
        if (batchData.max_brix && brixVal > parseFloat(batchData.max_brix)) isInSpec = false;
      }
      
      // Set grade based on spec compliance
      const metroGrade = masterData.grades.find(g => g.grade === 'M');
      const outGrade = masterData.grades.find(g => g.grade === 'O');
      
      if (isInSpec && metroGrade) {
        setGrade(metroGrade.id);
      } else if (!isInSpec && outGrade) {
        setGrade(outGrade.id);
      }
      
      setCheckingGrade(false);
    };

    const timeoutId = setTimeout(checkGrade, 500);
    return () => clearTimeout(timeoutId);
  }, [co2, tAcid, brix, batchData, masterData.grades, masterData.flavours]);

  useEffect(() => {
    if (onUpdate) {
      onUpdate(id, getCurrentCardData());
    }
  }, [co2, tAcid, brix, grade, bbDate, prodDate, line, prodTime]);

  const getCurrentCardData = () => ({
    co2: parseFloat(co2) || null,
    tAcid: parseFloat(tAcid) || null,
    brix: parseFloat(brix) || null,
    grade: parseInt(grade) || null,
    bbDate,
    prodDate,
    line: parseInt(line) || null,
    prodTime
  });

  const handleDuplicate = () => {
    onDuplicate(id, getCurrentCardData());
  };

  const isComplete = co2 && tAcid && grade && prodDate && line && prodTime;
  const flavourObj = masterData.flavours.find(f => f.id === batchData?.flavour);
  const gradeObj = masterData.grades.find(g => g.id === parseInt(grade));
  const lineObj = masterData.lines.find(l => l.id === parseInt(line));

  // Check if values are within spec
  const getValueStatus = (value, min, max) => {
    if (!value || !min || !max) return 'neutral';
    const val = parseFloat(value);
    const minVal = parseFloat(min);
    const maxVal = parseFloat(max);
    if (val < minVal || val > maxVal) return 'out-spec';
    return 'in-spec';
  };

  const co2Status = getValueStatus(co2, batchData?.min_co2, batchData?.max_co2);
  const taStatus = getValueStatus(tAcid, batchData?.min_ta, batchData?.max_ta);
  const brixStatus = getValueStatus(brix, batchData?.min_brix, batchData?.max_brix);

  return React.createElement('div', {
    ref: cardRef,
    className: `group relative rounded-2xl bg-white dark:bg-gray-800 p-4 shadow-lg hover:shadow-xl transition-all duration-300 w-full border-l-4 ${
      isComplete ? 'border-l-green-500' : 'border-l-amber-400'
    }`
  },
    React.createElement('div', { className: 'flex items-center justify-between mb-4' },
      React.createElement('h1', { className: 'text-xl font-bold text-gray-900 dark:text-gray-100' },
        `${serial.toString().padStart(2, "0")} - ${prodDate ? formatDate(prodDate) : 'Set Date'} ${prodTime || ''}`
      ),
      React.createElement('div', { className: 'text-center bg-gray-50 dark:bg-gray-700 rounded-lg px-3 py-2' },
        React.createElement('p', { className: 'text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide' }, 'Grade'),
        React.createElement('span', { 
          className: `text-lg font-bold ${checkingGrade ? 'text-blue-500' : 'text-gray-900 dark:text-gray-100'}`
        }, checkingGrade ? '...' : (gradeObj?.grade || '-'))
      )
    ),

    React.createElement('div', { className: 'space-y-3' },
      // Lab values row
      React.createElement('div', { className: 'grid grid-cols-3 gap-3' },
        React.createElement('div', { className: 'relative' },
          React.createElement('label', { className: 'absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500' }, 'CO₂'),
          React.createElement('input', {
            type: 'number',
            step: '0.01',
            value: co2,
            onChange: (e) => setCo2(e.target.value),
            className: `w-full rounded-xl border p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${
              co2Status === 'in-spec' ? 'border-green-300 dark:border-green-600' :
              co2Status === 'out-spec' ? 'border-red-300 dark:border-red-600' :
              'border-gray-300 dark:border-gray-600'
            }`
          }),
          batchData && React.createElement('div', { className: 'text-xs text-gray-500 mt-1' },
            `Range: ${batchData.min_co2}-${batchData.max_co2}`
          )
        ),
        React.createElement('div', { className: 'relative' },
          React.createElement('label', { className: 'absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500' }, 'T. Acid'),
          React.createElement('input', {
            type: 'number',
            step: '0.01',
            value: tAcid,
            onChange: (e) => setTAcid(e.target.value),
            className: `w-full rounded-xl border p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${
              taStatus === 'in-spec' ? 'border-green-300 dark:border-green-600' :
              taStatus === 'out-spec' ? 'border-red-300 dark:border-red-600' :
              'border-gray-300 dark:border-gray-600'
            }`
          }),
          batchData && React.createElement('div', { className: 'text-xs text-gray-500 mt-1' },
            `Range: ${batchData.min_ta}-${batchData.max_ta}`
          )
        ),
        flavourObj?.sugar && React.createElement('div', { className: 'relative' },
          React.createElement('label', { className: 'absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500' }, 'Brix'),
          React.createElement('input', {
            type: 'number',
            step: '0.01',
            value: brix,
            onChange: (e) => setBrix(e.target.value),
            className: `w-full rounded-xl border p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${
              brixStatus === 'in-spec' ? 'border-green-300 dark:border-green-600' :
              brixStatus === 'out-spec' ? 'border-red-300 dark:border-red-600' :
              'border-gray-300 dark:border-gray-600'
            }`
          }),
          batchData && React.createElement('div', { className: 'text-xs text-gray-500 mt-1' },
            `Range: ${batchData.min_brix || 'N/A'}-${batchData.max_brix || 'N/A'}`
          )
        )
      ),

      // Date and time row
      React.createElement('div', { className: 'grid grid-cols-5 gap-3' },
        React.createElement('div', { className: 'relative col-span-2' },
          React.createElement('label', { className: 'absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500' }, 'Production Date'),
          React.createElement('input', {
            type: 'date',
            value: prodDate,
            onChange: (e) => setProdDate(e.target.value),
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
            value: prodTime,
            onChange: (e) => setProdTime(e.target.value),
            className: 'w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
          })
        )
      ),

      // BB Date row
      React.createElement('div', { className: 'grid grid-cols-1 gap-3' },
        React.createElement('div', { className: 'relative' },
          React.createElement('label', { className: 'absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500' }, 'Best Before Date'),
          React.createElement('input', {
            type: 'date',
            value: bbDate,
            onChange: (e) => setBbDate(e.target.value),
            className: 'w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
          })
        )
      )
    ),

    // Spec status indicator
    batchData && React.createElement('div', { className: 'mt-4 p-3 rounded-xl bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-600 border border-gray-200 dark:border-gray-600' },
      React.createElement('h3', { className: 'text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide mb-2 text-center' }, 'Specification Status'),
      React.createElement('div', { className: 'grid grid-cols-3 gap-2 text-xs' },
        React.createElement('div', { className: `text-center p-2 rounded ${
          co2Status === 'in-spec' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
          co2Status === 'out-spec' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' :
          'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200'
        }` },
          React.createElement('div', { className: 'font-semibold' }, 'CO₂'),
          React.createElement('div', null, co2Status === 'in-spec' ? '✓' : co2Status === 'out-spec' ? '✗' : '-')
        ),
        React.createElement('div', { className: `text-center p-2 rounded ${
          taStatus === 'in-spec' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
          taStatus === 'out-spec' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' :
          'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200'
        }` },
          React.createElement('div', { className: 'font-semibold' }, 'T.Acid'),
          React.createElement('div', null, taStatus === 'in-spec' ? '✓' : taStatus === 'out-spec' ? '✗' : '-')
        ),
        flavourObj?.sugar && React.createElement('div', { className: `text-center p-2 rounded ${
          brixStatus === 'in-spec' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
          brixStatus === 'out-spec' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' :
          'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200'
        }` },
          React.createElement('div', { className: 'font-semibold' }, 'Brix'),
          React.createElement('div', null, brixStatus === 'in-spec' ? '✓' : brixStatus === 'out-spec' ? '✗' : '-')
        )
      )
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
        React.createElement('span', null, '🧪'),
        'Duplicate'
      )
    )
  );
}

// Batch Editor Component
function BatchEditor({ batchId, onBack, masterData }) {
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
              React.createElement('h1', { className: 'text-2xl font-bold text-gray-900 dark:text-gray-100' }, getTitle()),
              React.createElement('p', { className: 'text-gray-600 dark:text-gray-400 mt-1' },
                `${cards.length} ${cards.length === 1 ? 'analysis' : 'analyses'} recorded`
              )
            )
          ),
          React.createElement('button', {
            onClick: () => addCard(),
            className: 'bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-4 py-2 rounded-xl font-medium transition-all duration-200 flex items-center gap-2 shadow-lg hover:shadow-xl'
          },
            React.createElement('span', null, '+'),
            React.createElement('span', { className: 'hidden sm:inline' }, 'Add Analysis')
          )
        )
      )
    ),

    // Content
    React.createElement('div', { className: 'max-w-7xl mx-auto px-4 py-6' },
      // Batch Details Form
      React.createElement('div', { className: 'bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg mb-6' },
        React.createElement('h2', { className: 'text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4' }, 'Batch Information'),
        
        // Basic info row
        React.createElement('div', { className: 'grid grid-cols-1 md:grid-cols-3 gap-4 mb-4' },
          React.createElement('div', { className: 'relative' },
            React.createElement('label', { className: 'absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500' }, 'Batch Number'),
            React.createElement('input', {
              type: 'text',
              value: batchData.batchNumber,
              onChange: handleBatchNumberChange,
              className: 'w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors font-mono',
              placeholder: 'B001'
            })
          ),
          React.createElement('div', { className: 'relative' },
            React.createElement('label', { className: 'absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500' }, 'Flavour'),
            React.createElement('select', {
              value: batchData.flavour,
              onChange: (e) => handleInputChange('flavour', e.target.value),
              className: 'w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
            },
              React.createElement('option', { value: '' }, 'Choose...'),
              masterData.flavours.map(f =>
                React.createElement('option', { key: f.id, value: f.id }, f.display_name)
              )
            )
          ),
          React.createElement('div', { className: 'relative' },
            React.createElement('label', { className: 'absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500' }, 'Start Date & Time'),
            React.createElement('input', {
              type: 'datetime-local',
              value: batchData.startDateTime,
              onChange: (e) => handleInputChange('startDateTime', e.target.value),
              className: 'w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
            })
          )
        ),

        // Control values
        React.createElement('div', { className: 'mb-4' },
          React.createElement('h3', { className: 'text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3' }, 'Control Values'),
          React.createElement('div', { className: 'grid grid-cols-1 md:grid-cols-3 gap-4' },
            React.createElement('div', { className: 'relative' },
              React.createElement('label', { className: 'absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500' }, 'Control CO₂'),
              React.createElement('input', {
                type: 'number',
                step: '0.01',
                value: batchData.controlCo2,
                onChange: (e) => handleInputChange('controlCo2', e.target.value),
                className: 'w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
              })
            ),
            React.createElement('div', { className: 'relative' },
              React.createElement('label', { className: 'absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500' }, 'Control T.Acid'),
              React.createElement('input', {
                type: 'number',
                step: '0.01',
                value: batchData.controlTa,
                onChange: (e) => handleInputChange('controlTa', e.target.value),
                className: 'w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
              })
            ),
            flavourObj?.sugar && React.createElement('div', { className: 'relative' },
              React.createElement('label', { className: 'absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500' }, 'Control Brix'),
              React.createElement('input', {
                type: 'number',
                step: '0.01',
                value: batchData.controlBrix,
                onChange: (e) => handleInputChange('controlBrix', e.target.value),
                className: 'w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
              })
            )
          )
        ),

        // Specification ranges
        React.createElement('div', null,
          React.createElement('h3', { className: 'text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3' }, 'Specification Ranges'),
          React.createElement('div', { className: 'grid grid-cols-1 md:grid-cols-3 gap-4' },
            // CO2 range
            React.createElement('div', { className: 'space-y-2' },
              React.createElement('div', { className: 'text-xs text-gray-500' }, 'CO₂ Range'),
              React.createElement('div', { className: 'grid grid-cols-2 gap-2' },
                React.createElement('div', { className: 'relative' },
                  React.createElement('input', {
                    type: 'number',
                    step: '0.01',
                    placeholder: 'Min',
                    value: batchData.minCo2,
                    onChange: (e) => handleInputChange('minCo2', e.target.value),
                    className: 'w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                  })
                ),
                React.createElement('div', { className: 'relative' },
                  React.createElement('input', {
                    type: 'number',
                    step: '0.01',
                    placeholder: 'Max',
                    value: batchData.maxCo2,
                    onChange: (e) => handleInputChange('maxCo2', e.target.value),
                    className: 'w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                  })
                )
              )
            ),
            // TA range
            React.createElement('div', { className: 'space-y-2' },
              React.createElement('div', { className: 'text-xs text-gray-500' }, 'T.Acid Range'),
              React.createElement('div', { className: 'grid grid-cols-2 gap-2' },
                React.createElement('div', { className: 'relative' },
                  React.createElement('input', {
                    type: 'number',
                    step: '0.01',
                    placeholder: 'Min',
                    value: batchData.minTa,
                    onChange: (e) => handleInputChange('minTa', e.target.value),
                    className: 'w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                  })
                ),
                React.createElement('div', { className: 'relative' },
                  React.createElement('input', {
                    type: 'number',
                    step: '0.01',
                    placeholder: 'Max',
                    value: batchData.maxTa,
                    onChange: (e) => handleInputChange('maxTa', e.target.value),
                    className: 'w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                  })
                )
              )
            ),
            // Brix range (if applicable)
            flavourObj?.sugar && React.createElement('div', { className: 'space-y-2' },
              React.createElement('div', { className: 'text-xs text-gray-500' }, 'Brix Range'),
              React.createElement('div', { className: 'grid grid-cols-2 gap-2' },
                React.createElement('div', { className: 'relative' },
                  React.createElement('input', {
                    type: 'number',
                    step: '0.01',
                    placeholder: 'Min',
                    value: batchData.minBrix,
                    onChange: (e) => handleInputChange('minBrix', e.target.value),
                    className: 'w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                  })
                ),
                React.createElement('div', { className: 'relative' },
                  React.createElement('input', {
                    type: 'number',
                    step: '0.01',
                    placeholder: 'Max',
                    value: batchData.maxBrix,
                    onChange: (e) => handleInputChange('maxBrix', e.target.value),
                    className: 'w-full rounded-lg border border-gray-300 dark:border-gray-600 p-2 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                  })
                )
              )
            )
          )
        )
      ),

      // Hourly Analysis section
      cards.length === 0 ? (
        React.createElement('div', { className: 'text-center py-16' },
          React.createElement('div', { className: 'w-20 h-20 mx-auto mb-4 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center' },
            React.createElement('span', { className: 'text-4xl' }, '🧪')
          ),
          React.createElement('h2', { className: 'text-xl font-bold text-gray-900 dark:text-gray-100 mb-2' }, 'No analyses yet'),
          React.createElement('p', { className: 'text-gray-600 dark:text-gray-400 mb-6' }, 'Add hourly lab analyses to this batch'),
          React.createElement('button', {
            onClick: () => addCard(),
            className: 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-6 py-3 rounded-xl font-medium transition-all duration-200 inline-flex items-center gap-2 shadow-lg hover:shadow-xl'
          },
            React.createElement('span', null, '+'),
            'Add First Analysis'
          )
        )
      ) : (
        React.createElement('div', { className: 'grid gap-4 grid-cols-1 lg:grid-cols-2 xl:grid-cols-3' },
          cards.map((card) =>
            React.createElement(HourlyAnalysisCard, {
              key: card.id,
              ...card,
              onDelete: deleteCard,
              onDuplicate: duplicateCard,
              onUpdate: handleCardUpdate,
              masterData,
              batchData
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
            React.createElement('span', { className: 'hidden sm:inline' }, 'Delete Batch')
          ),
          React.createElement('button', {
            onClick: handleSave,
            disabled: saving,
            className: 'bg-green-500 hover:bg-green-600 disabled:opacity-50 text-white px-6 py-3 rounded-xl font-medium transition-colors duration-200 flex items-center gap-2'
          },
            React.createElement('span', null, saving ? '⏳' : '💾'),
            React.createElement('span', { className: 'hidden sm:inline' }, saving ? 'Saving...' : 'Save Batch')
          )
        )
      )
    )
  );
}

// Batch List Component
function BatchList({ onEditBatch, onNewBatch, masterData }) {
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  useEffect(() => {
    loadBatches();
  }, []);

  const loadBatches = async (pageNum = 1) => {
    try {
      setLoading(true);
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
    } finally {
      setLoading(false);
    }
  };

  const handleLoadMore = () => {
    loadBatches(page + 1);
  };

  const handleDelete = async (batchId) => {
    if (window.confirm("Are you sure you want to delete this batch?")) {
      try {
        await fetchFromAPIWithAuth(`${API_ENDPOINTS.batches}${batchId}/`, { method: 'DELETE' });
        setBatches(prev => prev.filter(b => b.id !== batchId));
        showGlobalApiSuccess('Batch deleted');
      } catch (error) {
        showGlobalApiError('Failed to delete batch');
      }
    }
  };

  const BatchItem = ({ batch }) => {
    const flavourObj = masterData.flavours.find(f => f.id === batch.flavour);
    return React.createElement('div', {
      className: 'bg-white dark:bg-gray-800 rounded-xl p-4 shadow hover:shadow-lg transition-all duration-200 cursor-pointer',
      onClick: () => onEditBatch(batch.id)
    },
      React.createElement('div', { className: 'flex items-center justify-between' },
        React.createElement('div', { className: 'flex-1' },
          React.createElement('h3', { className: 'font-semibold text-gray-900 dark:text-gray-100' },
            `${flavourObj?.display_name || 'Unknown Flavour'} - ${batch.batch_number || 'No Number'}`
          ),
          React.createElement('div', { className: 'flex flex-wrap gap-4 mt-2 text-sm text-gray-600 dark:text-gray-400' },
            React.createElement('span', null, `Started: ${batch.start_datetime ? formatDateTime(batch.start_datetime) : 'Not set'}`),
            React.createElement('span', null, `Analyses: ${batch.hourly_analysis?.length || 0}`),
            React.createElement('span', { className: 'hidden lg:inline' }, `CO₂: ${batch.min_co2}-${batch.max_co2}`),
            React.createElement('span', { className: 'hidden xl:inline' }, `TA: ${batch.min_ta}-${batch.max_ta}`)
          )
        ),
        React.createElement('div', { className: 'flex gap-2 ml-4' },
          React.createElement('button', {
            onClick: (e) => {
              e.stopPropagation();
              onEditBatch(batch.id);
            },
            className: 'p-2 bg-blue-100 hover:bg-blue-200 dark:bg-blue-900 dark:hover:bg-blue-800 rounded-lg transition-colors'
          }, '✏️'),
          React.createElement('button', {
            onClick: (e) => {
              e.stopPropagation();
              handleDelete(batch.id);
            },
            className: 'p-2 bg-red-100 hover:bg-red-200 dark:bg-red-900 dark:hover:bg-red-800 rounded-lg transition-colors'
          }, '🗑️')
        )
      )
    );
  };

  if (loading && batches.length === 0) {
    return React.createElement('div', { className: 'flex items-center justify-center min-h-screen' },
      React.createElement('div', { className: 'text-center' },
        React.createElement('div', { className: 'animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto' }),
        React.createElement('p', { className: 'mt-4 text-gray-600' }, 'Loading batches...')
      )
    );
  }

  return React.createElement('div', { className: 'min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-gray-200 dark:from-gray-900 dark:via-gray-800 dark:to-gray-700' },
    // Header
    React.createElement('div', { className: 'sticky top-16 bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg border-b border-gray-200 dark:border-gray-700 z-10' },
      React.createElement('div', { className: 'max-w-7xl mx-auto px-4 py-4' },
        React.createElement('div', { className: 'flex items-center justify-between' },
          React.createElement('h1', { className: 'text-2xl font-bold text-gray-900 dark:text-gray-100' }, 'Laboratory Batches'),
          React.createElement('button', {
            onClick: onNewBatch,
            className: 'bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-4 py-2 rounded-xl font-medium transition-all duration-200 flex items-center gap-2 shadow-lg hover:shadow-xl'
          },
            React.createElement('span', null, '+'),
            React.createElement('span', { className: 'hidden sm:inline' }, 'New Batch')
          )
        )
      )
    ),

    // Content
    React.createElement('div', { className: 'max-w-7xl mx-auto px-4 py-6' },
      batches.length > 0 ? (
        React.createElement('div', null,
          React.createElement('div', { className: 'space-y-3' },
            batches.map(batch =>
              React.createElement(BatchItem, { key: batch.id, batch })
            )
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
          React.createElement('span', { className: 'text-6xl mb-3 block' }, '🧪'),
          React.createElement('p', { className: 'text-gray-500 dark:text-gray-400' }, 'No batches yet'),
          React.createElement('button', {
            onClick: onNewBatch,
            className: 'mt-4 bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-xl font-medium transition-colors'
          }, 'Create First Batch')
        )
      )
    )
  );
}

// Main App Component
function LaboratoryApp() {
  const [currentView, setCurrentView] = useState('list');
  const [selectedBatchId, setSelectedBatchId] = useState(null);
  const { masterData, loading } = useAPIData();

  // Handle URL hash navigation
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.slice(1);
      if (hash.startsWith('edit/')) {
        const id = hash.split('/')[1];
        setSelectedBatchId(parseInt(id));
        setCurrentView('editor');
      } else if (hash === 'new') {
        setSelectedBatchId(null);
        setCurrentView('editor');
      } else {
        setCurrentView('list');
        setSelectedBatchId(null);
      }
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
    if (!loading) {
      const reactRoot = document.getElementById('react-root');
      const loadingDiv = reactRoot?.querySelector('.flex.items-center.justify-center.min-h-screen');
      if (loadingDiv) {
        loadingDiv.remove();
      }
    }
  }, [loading]);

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
      React.createElement(BatchList, {
        onEditBatch: handleEditBatch,
        onNewBatch: handleNewBatch,
        masterData
      }) :
      React.createElement(BatchEditor, {
        batchId: selectedBatchId,
        onBack: handleBack,
        masterData
      })
  );
}

// Mount the app
const root = createRoot(document.getElementById('react-root'));
root.render(React.createElement(LaboratoryApp));