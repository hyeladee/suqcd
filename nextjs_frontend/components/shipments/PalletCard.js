'use client';

import { useState, useEffect, useRef } from 'react';
import { fetchFromAPI } from '../../lib/api';
import { formatDateDDMMYY, formatDateDDMMYYYY, computeBestBeforeDate } from '../../lib/utils';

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
      if (flavourObj) {
        try {
          const computed = computeBestBeforeDate(flavourObj, productionDate);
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

  return (
    <div
      ref={cardRef}
      className={`group relative rounded-2xl bg-white dark:bg-gray-800 p-4 shadow-lg hover:shadow-xl transition-all duration-300 w-full border-l-4 ${
        isComplete ? 'border-l-green-500' : 'border-l-amber-400'
      }`}
    >
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">
          {`${serial.toString().padStart(2, "0")} - ${flavourObj?.display_name || 'Select Flavour'}`}
        </h1>
        <div className="text-center bg-gray-50 dark:bg-gray-700 rounded-lg px-3 py-2">
          <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Grade</p>
          <span className={`text-lg font-bold ${checkingGrade ? 'text-blue-500' : 'text-gray-900 dark:text-gray-100'}`}>
            {checkingGrade ? '...' : (gradeObj?.grade || '-')}
          </span>
        </div>
      </div>

      <div className="space-y-3">
        {/* First row: Flavour, Expiry Date, Batch Number */}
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
              className="w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors font-mono"
            />
          </div>
        </div>

        {/* Second row: Production Date, Line, Production Time */}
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
            <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500">Line</label>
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

      {/* Date Code Information */}
      <div className="mt-4 p-3 rounded-xl bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-600 border border-gray-200 dark:border-gray-600">
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide mb-2 text-center">Date Code Information</h3>
        <p className="text-sm font-mono whitespace-pre-line text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-800 p-2 rounded-lg border text-center">
          {dateCode}
        </p>
      </div>

      {/* Action buttons */}
      <div className="flex gap-3 mt-4 pt-3 border-t border-gray-200 dark:border-gray-600">
        <button
          onClick={() => onDelete(id)}
          className="flex-1 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors duration-200 flex items-center justify-center gap-2"
        >
          <span>🗑️</span>
          Delete
        </button>
        <button
          onClick={handleDuplicate}
          className="flex-1 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors duration-200 flex items-center justify-center gap-2"
        >
          <span>📦</span>
          Duplicate
        </button>
      </div>
    </div>
  );
}