import React, { useState, useEffect, useRef, createContext, useContext } from 'react';
import { Menu, X, Package, Plus, Edit2, Trash2, Eye, Save, Send, ChevronLeft, AlertCircle, Check, Info } from 'lucide-react';

// Toast Context and Component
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
            {toast.type === 'success' && <Check className="w-5 h-5" />}
            {toast.type === 'error' && <AlertCircle className="w-5 h-5" />}
            {toast.type === 'warning' && <AlertCircle className="w-5 h-5" />}
            {toast.type === 'info' && <Info className="w-5 h-5" />}
            <span>{toast.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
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

// Card Component
function Card({ id, serial, onDelete, onDuplicate, focusOnRender, initialData = {}, onUpdate }) {
  const [flavour, setFlavour] = useState(initialData.flavour || "");
  const [grade] = useState(initialData.grade || (Math.random() > 0.5 ? "M" : "O"));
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

  useEffect(() => {
    if (productionDate) {
      const date = new Date(productionDate);
      date.setMonth(date.getMonth() + 6);
      const iso = date.toISOString().split("T")[0];
      setExpiryDate(iso);
    }
  }, [productionDate]);

  useEffect(() => {
    if (onUpdate) {
      onUpdate(id, getCurrentCardData());
    }
  }, [flavour, batchNumber, productionDate, line, productionTime]);

  const handleBatchChange = (e) => {
    let value = e.target.value.toUpperCase().replace(/O/g, "0");
    if (value.length > 5) value = value.slice(0, 5);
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

  const expiryFormatted = formatDateDDMMYY(expiryDate);
  const productionFormatted = formatDateDDMMYY(productionDate);
  const dateCode = `BB${expiryFormatted || "??"}${batchNumber || "??"}\n${productionFormatted || "??"}${line || "??"}${productionTime || "??"}`;

  const isComplete = flavour && productionDate && batchNumber && line && productionTime;

  return (
    <div
      ref={cardRef}
      className={`group relative rounded-2xl bg-white dark:bg-gray-800 p-4 shadow-lg hover:shadow-xl transition-all duration-300 w-full border-l-4 ${
        isComplete ? 'border-l-green-500' : 'border-l-amber-400'
      }`}
    >
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">
          {serial.toString().padStart(2, "0")} - {flavour || "Select Flavour"}
        </h1>
        <div className="text-center bg-gray-50 dark:bg-gray-700 rounded-lg px-3 py-2">
          <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Grade</p>
          <span className="text-lg font-bold text-gray-900 dark:text-gray-100">{grade}</span>
        </div>
      </div>

      <div className="space-y-3">
        <div className="grid grid-cols-10 gap-3">
          <div className="relative col-span-4">
            <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500">
              Flavour
            </label>
            <select
              value={flavour}
              onChange={(e) => setFlavour(e.target.value)}
              className="w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
            >
              <option value="">Choose...</option>
              <option>Vanilla</option>
              <option>Chocolate</option>
              <option>Strawberry</option>
            </select>
          </div>
          <div className="relative col-span-3">
            <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500">
              Expiry Date
            </label>
            <input
              type="text"
              value={formatDateDDMMYYYY(expiryDate)}
              readOnly
              className="w-full rounded-xl border border-gray-200 dark:border-gray-600 p-3 text-sm bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300"
            />
          </div>
          <div className="relative col-span-3">
            <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500">
              Batch Number
            </label>
            <input
              type="text"
              value={batchNumber}
              onChange={handleBatchChange}
              placeholder="AB123"
              className="w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors font-mono"
            />
          </div>
        </div>

        <div className="grid grid-cols-5 gap-3">
          <div className="relative col-span-2">
            <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500">
              Production Date
            </label>
            <input
              type="date"
              value={productionDate}
              onChange={(e) => setProductionDate(e.target.value)}
              className="w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
            />
          </div>
          <div className="relative col-span-1">
            <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500">
              Line
            </label>
            <select
              value={line}
              onChange={(e) => setLine(e.target.value)}
              className="w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
            >
              <option value="">-</option>
              <option>A</option>
              <option>B</option>
              <option>C</option>
              <option>D</option>
            </select>
          </div>
          <div className="relative col-span-2">
            <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500">
              Production Time
            </label>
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
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide mb-2 text-center">
          Date Code Information
        </h3>
        <p className="text-sm font-mono whitespace-pre-line text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-800 p-2 rounded-lg border text-center">
          {dateCode}
        </p>
      </div>

      <div className="flex gap-3 mt-4 pt-3 border-t border-gray-200 dark:border-gray-600">
        <button
          onClick={() => onDelete(id)}
          className="flex-1 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors duration-200 flex items-center justify-center gap-2"
        >
          <Trash2 className="w-4 h-4" />
          Delete
        </button>
        <button
          onClick={handleDuplicate}
          className="flex-1 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors duration-200 flex items-center justify-center gap-2"
        >
          <Package className="w-4 h-4" />
          Duplicate
        </button>
      </div>
    </div>
  );
}

// Editor Component
function ShipmentEditor({ shipmentId, onBack }) {
  const { showToast } = useToast();
  const [cards, setCards] = useState([]);
  const [truckNumber, setTruckNumber] = useState("");
  const [loadingDate, setLoadingDate] = useState("");
  const [palletQuantity, setPalletQuantity] = useState("");
  const [grade, setGrade] = useState("");
  const [truckType, setTruckType] = useState("");
  const [dealer, setDealer] = useState("");
  const [destination, setDestination] = useState("");
  const [state, setState] = useState("");
  const [remarks, setRemarks] = useState("");

  // Load shipment data
  useEffect(() => {
    if (shipmentId) {
      const drafts = JSON.parse(localStorage.getItem('shipmentDrafts') || '[]');
      const submitted = JSON.parse(localStorage.getItem('submittedShipments') || '[]');
      const shipment = [...drafts, ...submitted].find(s => s.id === shipmentId);
      
      if (shipment) {
        setTruckNumber(shipment.truckNumber || "");
        setLoadingDate(shipment.loadingDate || "");
        setPalletQuantity(shipment.palletQuantity || "");
        setGrade(shipment.grade || "");
        setTruckType(shipment.truckType || "");
        setDealer(shipment.dealer || "");
        setDestination(shipment.destination || "");
        setState(shipment.state || "");
        setRemarks(shipment.remarks || "");
        setCards(shipment.cards || []);
      }
    }
  }, [shipmentId]);

  // Auto-save to local storage
  useEffect(() => {
    const saveTimeout = setTimeout(() => {
      if (truckNumber || dealer || cards.length > 0) {
        saveShipment();
      }
    }, 1000);

    return () => clearTimeout(saveTimeout);
  }, [truckNumber, loadingDate, palletQuantity, grade, truckType, dealer, destination, state, remarks, cards]);

  const saveShipment = () => {
    const shipmentData = {
      id: shipmentId || `draft_${Date.now()}`,
      truckNumber,
      loadingDate,
      palletQuantity,
      grade,
      truckType,
      dealer,
      destination,
      state,
      remarks,
      cards,
      lastModified: new Date().toISOString(),
      status: 'draft'
    };

    const drafts = JSON.parse(localStorage.getItem('shipmentDrafts') || '[]');
    const existingIndex = drafts.findIndex(s => s.id === shipmentData.id);
    
    if (existingIndex > -1) {
      drafts[existingIndex] = shipmentData;
    } else {
      drafts.push(shipmentData);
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

  const handleTruckNumberChange = (e) => {
    let value = e.target.value.toUpperCase().replace(/\s+/g, "-");
    setTruckNumber(value);
  };

  const getTitle = () => {
    if (truckNumber && dealer) {
      return `${truckNumber} - ${dealer}`;
    } else if (truckNumber) {
      return truckNumber;
    } else if (dealer) {
      return dealer;
    } else {
      return "New Shipment";
    }
  };

  const handleSave = () => {
    saveShipment();
    showToast('Shipment saved successfully!', 'success');
  };

  const handleSubmit = () => {
    const shipmentData = {
      id: shipmentId || `ship_${Date.now()}`,
      truckNumber,
      loadingDate,
      palletQuantity,
      grade,
      truckType,
      dealer,
      destination,
      state,
      remarks,
      cards,
      submittedAt: new Date().toISOString(),
      status: 'submitted'
    };

    // Remove from drafts
    const drafts = JSON.parse(localStorage.getItem('shipmentDrafts') || '[]');
    const filteredDrafts = drafts.filter(s => s.id !== shipmentData.id);
    localStorage.setItem('shipmentDrafts', JSON.stringify(filteredDrafts));

    // Add to submitted
    const submitted = JSON.parse(localStorage.getItem('submittedShipments') || '[]');
    submitted.unshift(shipmentData);
    localStorage.setItem('submittedShipments', JSON.stringify(submitted));

    showToast('Shipment submitted successfully!', 'success');
    onBack();
  };

  const handleDeleteAll = () => {
    if (window.confirm("Are you sure you want to delete this entire shipment?")) {
      const drafts = JSON.parse(localStorage.getItem('shipmentDrafts') || '[]');
      const filteredDrafts = drafts.filter(s => s.id !== shipmentId);
      localStorage.setItem('shipmentDrafts', JSON.stringify(filteredDrafts));
      
      showToast('Shipment deleted', 'info');
      onBack();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-gray-200 dark:from-gray-900 dark:via-gray-800 dark:to-gray-700">
      <div className="sticky top-0 bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg border-b border-gray-200 dark:border-gray-700 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={onBack}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  {getTitle()}
                </h1>
                <p className="text-gray-600 dark:text-gray-400 mt-1">
                  {cards.length} {cards.length === 1 ? 'pallet' : 'pallets'} created
                </p>
              </div>
            </div>
            <button
              onClick={() => addCard()}
              className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-4 py-2 rounded-xl font-medium transition-all duration-200 flex items-center gap-2 shadow-lg hover:shadow-xl"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Add Pallet</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg mb-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Shipment Details</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div className="relative">
              <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500">
                Truck Number
              </label>
              <input
                type="text"
                value={truckNumber}
                onChange={handleTruckNumberChange}
                className="w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors font-mono"
                placeholder="ABC-123"
              />
            </div>
            <div className="relative">
              <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500">
                Loading Date
              </label>
              <input
                type="date"
                value={loadingDate}
                onChange={(e) => setLoadingDate(e.target.value)}
                className="w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
              />
            </div>
            <div className="relative">
              <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500">
                Pallet Quantity
              </label>
              <input
                type="number"
                value={palletQuantity}
                onChange={(e) => setPalletQuantity(e.target.value)}
                className="w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                min="1"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div className="relative">
              <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500">
                Grade
              </label>
              <select
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                className="w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
              >
                <option value="">Select Grade</option>
                <option>M</option>
                <option>O</option>
                <option>P</option>
              </select>
            </div>
            <div className="relative">
              <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500">
                Truck Type
              </label>
              <select
                value={truckType}
                onChange={(e) => setTruckType(e.target.value)}
                className="w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
              >
                <option value="">Select Type</option>
                <option>Standard</option>
                <option>Refrigerated</option>
                <option>Heavy Duty</option>
                <option>Flatbed</option>
              </select>
            </div>
            <div className="relative">
              <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500">
                Dealer
              </label>
              <input
                type="text"
                value={dealer}
                onChange={(e) => setDealer(e.target.value)}
                className="w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div className="relative">
              <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500">
                Destination
              </label>
              <input
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
              />
            </div>
            <div className="relative">
              <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500">
                State
              </label>
              <select
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
              >
                <option value="">Select State</option>
                <option>Lagos</option>
                <option>Abuja</option>
                <option>Kano</option>
                <option>Rivers</option>
                <option>Oyo</option>
                <option>Kaduna</option>
                <option>Ogun</option>
                <option>Ondo</option>
                <option>Osun</option>
                <option>Kwara</option>
              </select>
            </div>
          </div>

          <div className="relative">
            <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500">
              Remarks
            </label>
            <textarea
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              rows="3"
              className="w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors resize-none"
              placeholder="Additional notes..."
            />
          </div>
        </div>

        {cards.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-20 h-20 mx-auto mb-4 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
              <Package className="w-10 h-10 text-gray-400" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">
              No pallets yet
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Add pallets to this shipment
            </p>
            <button
              onClick={() => addCard()}
              className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-6 py-3 rounded-xl font-medium transition-all duration-200 inline-flex items-center gap-2 shadow-lg hover:shadow-xl"
            >
              <Plus className="w-5 h-5" />
              Add First Pallet
            </button>
          </div>
        ) : (
          <div className="grid gap-4 grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
            {cards.map((card) => (
              <Card
                key={card.id}
                {...card}
                onDelete={deleteCard}
                onDuplicate={duplicateCard}
                onUpdate={handleCardUpdate}
              />
            ))}
          </div>
        )}

        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg mt-6">
          <div className="flex flex-wrap gap-4 justify-end">
            <button
              onClick={handleDeleteAll}
              className="bg-red-500 hover:bg-red-600 text-white px-6 py-3 rounded-xl font-medium transition-colors duration-200 flex items-center gap-2"
            >
              <Trash2 className="w-4 h-4" />
              <span className="hidden sm:inline">Delete Shipment</span>
            </button>
            <button
              onClick={handleSave}
              className="bg-gray-500 hover:bg-gray-600 text-white px-6 py-3 rounded-xl font-medium transition-colors duration-200 flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              <span className="hidden sm:inline">Save</span>
            </button>
            <button
              onClick={handleSubmit}
              className="bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-xl font-medium transition-colors duration-200 flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Submit</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// View Shipment Component
function ViewShipment({ shipmentId, onBack, onEdit }) {
  const { showToast } = useToast();
  const [shipment, setShipment] = useState(null);

  useEffect(() => {
    const drafts = JSON.parse(localStorage.getItem('shipmentDrafts') || '[]');
    const submitted = JSON.parse(localStorage.getItem('submittedShipments') || '[]');
    const found = [...drafts, ...submitted].find(s => s.id === shipmentId);
    setShipment(found);
  }, [shipmentId]);

  const handleDelete = () => {
    if (window.confirm("Are you sure you want to delete this shipment?")) {
      if (shipment.status === 'draft') {
        const drafts = JSON.parse(localStorage.getItem('shipmentDrafts') || '[]');
        const filtered = drafts.filter(s => s.id !== shipmentId);
        localStorage.setItem('shipmentDrafts', JSON.stringify(filtered));
      } else {
        const submitted = JSON.parse(localStorage.getItem('submittedShipments') || '[]');
        const filtered = submitted.filter(s => s.id !== shipmentId);
        localStorage.setItem('submittedShipments', JSON.stringify(filtered));
      }
      showToast('Shipment deleted', 'info');
      onBack();
    }
  };

  if (!shipment) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading shipment...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-gray-200 dark:from-gray-900 dark:via-gray-800 dark:to-gray-700">
      <div className="sticky top-0 bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg border-b border-gray-200 dark:border-gray-700 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={onBack}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  {shipment.truckNumber || 'No Truck Number'} - {shipment.dealer || 'No Dealer'}
                </h1>
                <p className="text-gray-600 dark:text-gray-400">
                  Status: <span className={`font-semibold ${shipment.status === 'draft' ? 'text-amber-600' : 'text-green-600'}`}>
                    {shipment.status === 'draft' ? 'Draft' : 'Submitted'}
                  </span>
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => onEdit(shipmentId)}
                className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-xl font-medium transition-colors flex items-center gap-2"
              >
                <Edit2 className="w-4 h-4" />
                <span className="hidden sm:inline">Edit</span>
              </button>
              <button
                onClick={handleDelete}
                className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-xl font-medium transition-colors flex items-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                <span className="hidden sm:inline">Delete</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Shipment Details Card */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg mb-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Shipment Information</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Truck Number</p>
              <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">{shipment.truckNumber || '-'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Loading Date</p>
              <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                {shipment.loadingDate ? formatDateDDMMYYYY(shipment.loadingDate) : '-'}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Pallet Quantity</p>
              <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">{shipment.palletQuantity || '-'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Grade</p>
              <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">{shipment.grade || '-'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Truck Type</p>
              <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">{shipment.truckType || '-'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Dealer</p>
              <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">{shipment.dealer || '-'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Destination</p>
              <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">{shipment.destination || '-'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">State</p>
              <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">{shipment.state || '-'}</p>
            </div>
            {shipment.status === 'submitted' && (
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Submitted At</p>
                <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                  {new Date(shipment.submittedAt).toLocaleDateString()}
                </p>
              </div>
            )}
          </div>
          
          {shipment.remarks && (
            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Remarks</p>
              <p className="text-gray-900 dark:text-gray-100">{shipment.remarks}</p>
            </div>
          )}
        </div>

        {/* Pallets Section */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
            Pallets ({shipment.cards?.length || 0})
          </h2>
          
          {shipment.cards && shipment.cards.length > 0 ? (
            <div className="grid gap-4 grid-cols-1 lg:grid-cols-2">
              {shipment.cards.map((card, index) => (
                <div key={card.id} className="border border-gray-200 dark:border-gray-700 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                      Pallet #{index + 1} - {card.initialData?.flavour || 'No Flavour'}
                    </h3>
                    <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-sm">
                      Grade: {card.initialData?.grade || '-'}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-gray-500 dark:text-gray-400">Production Date</p>
                      <p className="font-medium">
                        {card.initialData?.productionDate ? formatDateDDMMYYYY(card.initialData.productionDate) : '-'}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-500 dark:text-gray-400">Expiry Date</p>
                      <p className="font-medium">
                        {card.initialData?.expiryDate ? formatDateDDMMYYYY(card.initialData.expiryDate) : '-'}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-500 dark:text-gray-400">Batch Number</p>
                      <p className="font-medium font-mono">{card.initialData?.batchNumber || '-'}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 dark:text-gray-400">Line</p>
                      <p className="font-medium">{card.initialData?.line || '-'}</p>
                    </div>
                  </div>
                  
                  {card.initialData?.productionTime && (
                    <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
                      <p className="text-gray-500 dark:text-gray-400 text-sm">Production Time</p>
                      <p className="font-medium">{card.initialData.productionTime}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 dark:text-gray-400 text-center py-8">No pallets in this shipment</p>
          )}
        </div>
      </div>
    </div>
  );
}

// List Component
function ShipmentList({ onViewShipment, onEditShipment, onNewShipment }) {
  const { showToast } = useToast();
  const [drafts, setDrafts] = useState([]);
  const [submitted, setSubmitted] = useState([]);
  const [page, setPage] = useState(1);
  const itemsPerPage = 20;

  useEffect(() => {
    loadShipments();
  }, []);

  const loadShipments = () => {
    const draftData = JSON.parse(localStorage.getItem('shipmentDrafts') || '[]');
    const submittedData = JSON.parse(localStorage.getItem('submittedShipments') || '[]');
    setDrafts(draftData);
    setSubmitted(submittedData);
  };

  const handleDelete = (id, type) => {
    if (window.confirm("Are you sure you want to delete this shipment?")) {
      if (type === 'draft') {
        const filtered = drafts.filter(s => s.id !== id);
        localStorage.setItem('shipmentDrafts', JSON.stringify(filtered));
        setDrafts(filtered);
      } else {
        const filtered = submitted.filter(s => s.id !== id);
        localStorage.setItem('submittedShipments', JSON.stringify(filtered));
        setSubmitted(filtered);
      }
      showToast('Shipment deleted', 'info');
    }
  };

  const paginatedSubmitted = submitted.slice(0, page * itemsPerPage);
  const hasMore = submitted.length > page * itemsPerPage;

  const ShipmentItem = ({ shipment, type }) => (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow hover:shadow-lg transition-all duration-200 cursor-pointer"
         onClick={() => onViewShipment(shipment.id)}>
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900 dark:text-gray-100">
            {shipment.truckNumber || 'No Truck'} - {shipment.loadingDate ? formatDateDDMMYYYY(shipment.loadingDate) : 'No Date'} - {shipment.dealer || 'No Dealer'}
          </h3>
          <div className="flex flex-wrap gap-4 mt-2 text-sm text-gray-600 dark:text-gray-400">
            <span>Destination: {shipment.destination || '-'}</span>
            <span>State: {shipment.state || '-'}</span>
            <span>Pallets: {shipment.cards?.length || 0}</span>
            <span className="hidden lg:inline">Grade: {shipment.grade || '-'}</span>
            <span className="hidden xl:inline">Type: {shipment.truckType || '-'}</span>
          </div>
        </div>
        <div className="flex gap-2 ml-4" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => onEditShipment(shipment.id)}
            className="p-2 bg-blue-100 hover:bg-blue-200 dark:bg-blue-900 dark:hover:bg-blue-800 rounded-lg transition-colors"
          >
            <Edit2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          </button>
          <button
            onClick={() => handleDelete(shipment.id, type)}
            className="p-2 bg-red-100 hover:bg-red-200 dark:bg-red-900 dark:hover:bg-red-800 rounded-lg transition-colors"
          >
            <Trash2 className="w-4 h-4 text-red-600 dark:text-red-400" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-gray-200 dark:from-gray-900 dark:via-gray-800 dark:to-gray-700">
      <div className="sticky top-0 bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg border-b border-gray-200 dark:border-gray-700 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              All Shipments
            </h1>
            <button
              onClick={onNewShipment}
              className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-4 py-2 rounded-xl font-medium transition-all duration-200 flex items-center gap-2 shadow-lg hover:shadow-xl"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">New Shipment</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Drafts Section */}
        {drafts.length > 0 && (
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2">
              <Package className="w-5 h-5" />
              Drafts ({drafts.length})
            </h2>
            <div className="space-y-3">
              {drafts.map(shipment => (
                <ShipmentItem key={shipment.id} shipment={shipment} type="draft" />
              ))}
            </div>
          </div>
        )}

        {/* Submitted Section */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2">
            <Send className="w-5 h-5" />
            Submitted Shipments ({submitted.length})
          </h2>
          {paginatedSubmitted.length > 0 ? (
            <>
              <div className="space-y-3">
                {paginatedSubmitted.map(shipment => (
                  <ShipmentItem key={shipment.id} shipment={shipment} type="submitted" />
                ))}
              </div>
              {hasMore && (
                <div className="text-center mt-6">
                  <button
                    onClick={() => setPage(page + 1)}
                    className="bg-gray-500 hover:bg-gray-600 text-white px-6 py-2 rounded-xl font-medium transition-colors"
                  >
                    Load More
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl">
              <Package className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-500 dark:text-gray-400">No submitted shipments yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Sidebar Component
function Sidebar({ isOpen, onClose, shipments, onSelectShipment, currentView }) {
  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}
      
      {/* Sidebar */}
      <div className={`fixed top-0 left-0 h-full w-64 bg-white dark:bg-gray-800 shadow-xl z-50 transform transition-transform duration-300 lg:translate-x-0 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Shipments</h2>
            <button
              onClick={onClose}
              className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded lg:hidden"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
        
        <div className="overflow-y-auto h-full pb-20">
          <div className="p-4 space-y-2">
            {shipments.map(shipment => (
              <button
                key={shipment.id}
                onClick={() => {
                  onSelectShipment(shipment.id);
                  onClose();
                }}
                className={`w-full text-left p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors ${
                  currentView === 'editor' && shipment.id === currentView ? 'bg-gray-100 dark:bg-gray-700' : ''
                }`}
              >
                <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                  {shipment.truckNumber || 'No Truck'}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {shipment.loadingDate ? formatDateDDMMYYYY(shipment.loadingDate) : 'No Date'} - {shipment.dealer || 'No Dealer'}
                </div>
                <div className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                  {shipment.cards?.length || 0} pallets • {shipment.status === 'draft' ? 'Draft' : 'Submitted'}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

// Main App Component
function App() {
  const [currentView, setCurrentView] = useState('list');
  const [selectedShipmentId, setSelectedShipmentId] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [allShipments, setAllShipments] = useState([]);

  useEffect(() => {
    loadAllShipments();
  }, [currentView]);

  const loadAllShipments = () => {
    const drafts = JSON.parse(localStorage.getItem('shipmentDrafts') || '[]');
    const submitted = JSON.parse(localStorage.getItem('submittedShipments') || '[]');
    setAllShipments([...drafts, ...submitted]);
  };

  const handleNewShipment = () => {
    setSelectedShipmentId(null);
    setCurrentView('editor');
  };

  const handleEditShipment = (id) => {
    setSelectedShipmentId(id);
    setCurrentView('editor');
  };

  const handleViewShipment = (id) => {
    setSelectedShipmentId(id);
    setCurrentView('view');
  };

  const handleBack = () => {
    setCurrentView('list');
    setSelectedShipmentId(null);
  };

  return (
    <ToastProvider>
      <div className="relative">
        {/* Menu Button */}
        <button
          onClick={() => setSidebarOpen(true)}
          className="fixed top-4 left-4 z-30 p-2 bg-white dark:bg-gray-800 rounded-lg shadow-lg lg:hidden"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Sidebar */}
        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          shipments={allShipments}
          onSelectShipment={handleEditShipment}
          currentView={currentView}
        />

        {/* Main Content */}
        <div className="lg:ml-64">
          {currentView === 'list' && (
            <ShipmentList
              onViewShipment={handleViewShipment}
              onEditShipment={handleEditShipment}
              onNewShipment={handleNewShipment}
            />
          )}
          {currentView === 'editor' && (
            <ShipmentEditor
              shipmentId={selectedShipmentId}
              onBack={handleBack}
            />
          )}
          {currentView === 'view' && (
            <ViewShipment
              shipmentId={selectedShipmentId}
              onBack={handleBack}
              onEdit={handleEditShipment}
            />
          )}
        </div>
      </div>

      <style jsx>{`
        @keyframes slide-in {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        .animate-slide-in {
          animation: slide-in 0.3s ease-out;
        }
      `}</style>
    </ToastProvider>
  );
}

export default App;