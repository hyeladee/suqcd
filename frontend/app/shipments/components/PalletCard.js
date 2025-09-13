'use client';

import { useState, useEffect, useRef } from 'react';
import { formatDateDDMMYY, formatDateDDMMYYYY } from '../../utils/format';
// Use global expiry calculation function from window.SUQCD_EXPIRY
// Use global API functions from window.fetchFromAPIWithAuth
import DatecodeDisplay from './DatecodeDisplay';

const API_ENDPOINTS = {
  checkGrade: '/api/trace/check-grade/',
};

export default function PalletCard({ 
  id, 
  serial, 
  onDelete, 
  onDuplicate, 
  focusOnRender, 
  initialData = {}, 
  onUpdate, 
  masterData 
}) {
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
      if (flavourObj) {
        try {
          // Use frontend expiry logic from global SUQCD_EXPIRY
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

  // Auto-calculate grade based on production data using check-grade API
  useEffect(() => {
    if (flavour && productionDate && batchNumber && line && productionTime) {
      const time = productionTime && productionTime.length === 5 ? `${productionTime}:00` : productionTime;
      const params = new URLSearchParams({
        flavour_id: String(parseInt(flavour)),
        batch_number: batchNumber,
        date: productionDate,
        time: time
      });

      window.fetchFromAPIWithAuth(`${API_ENDPOINTS.checkGrade}?${params.toString()}`, {
        suppressGlobalError: true
      }).then(response => {
        if (response && response.grade) {
          setGrade(response.grade.id);
        } else {
          // No grade data found - leave blank for manual selection
          setGrade('');
        }
      }).catch((error) => {
        if (error.status === 404) {
          // 404 means no data found - leave grade blank for manual selection
          setGrade('');
        } else {
          // For other errors, also leave blank
          setGrade('');
        }
      });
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
          <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500 z-10">
            Grade
          </label>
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
            <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500">
              Flavour
            </label>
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
              Batch
            </label>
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
              Line *
            </label>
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
        <h3 className="text-base font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide mb-2 text-center">
          Date Code Information
        </h3>
        <DatecodeDisplay
          batchNumber={batchNumber}
          line={line}
          productionDate={productionDate}
          expiryDate={expiryDate}
          productionTime={productionTime}
          masterData={masterData}
          className="text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-800 p-2 rounded-lg border text-center"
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