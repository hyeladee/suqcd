'use client';

import { useState, useEffect, useRef } from 'react';
import { formatDate } from '../../lib/utils';

export default function HourlyAnalysisCard({ 
  id, 
  serial, 
  onDelete, 
  onDuplicate, 
  focusOnRender, 
  initialData = {}, 
  onUpdate, 
  masterData, 
  batchData 
}) {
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

  return (
    <div
      ref={cardRef}
      className={`group relative rounded-2xl bg-white dark:bg-gray-800 p-4 shadow-lg hover:shadow-xl transition-all duration-300 w-full border-l-4 ${
        isComplete ? 'border-l-green-500' : 'border-l-amber-400'
      }`}
    >
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">
          {`${serial.toString().padStart(2, "0")} - ${prodDate ? formatDate(prodDate) : 'Set Date'} ${prodTime || ''}`}
        </h1>
        <div className="text-center bg-gray-50 dark:bg-gray-700 rounded-lg px-3 py-2">
          <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Grade</p>
          <span className={`text-lg font-bold ${checkingGrade ? 'text-blue-500' : 'text-gray-900 dark:text-gray-100'}`}>
            {checkingGrade ? '...' : (gradeObj?.grade || '-')}
          </span>
        </div>
      </div>

      <div className="space-y-3">
        {/* Lab values row */}
        <div className="grid grid-cols-3 gap-3">
          <div className="relative">
            <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500">CO₂</label>
            <input
              type="number"
              step="0.01"
              value={co2}
              onChange={(e) => setCo2(e.target.value)}
              className={`w-full rounded-xl border p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${
                co2Status === 'in-spec' ? 'border-green-300 dark:border-green-600' :
                co2Status === 'out-spec' ? 'border-red-300 dark:border-red-600' :
                'border-gray-300 dark:border-gray-600'
              }`}
            />
            {batchData && (
              <div className="text-xs text-gray-500 mt-1">
                Range: {batchData.min_co2}-{batchData.max_co2}
              </div>
            )}
          </div>
          <div className="relative">
            <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500">T. Acid</label>
            <input
              type="number"
              step="0.01"
              value={tAcid}
              onChange={(e) => setTAcid(e.target.value)}
              className={`w-full rounded-xl border p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${
                taStatus === 'in-spec' ? 'border-green-300 dark:border-green-600' :
                taStatus === 'out-spec' ? 'border-red-300 dark:border-red-600' :
                'border-gray-300 dark:border-gray-600'
              }`}
            />
            {batchData && (
              <div className="text-xs text-gray-500 mt-1">
                Range: {batchData.min_ta}-{batchData.max_ta}
              </div>
            )}
          </div>
          {flavourObj?.sugar && (
            <div className="relative">
              <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500">Brix</label>
              <input
                type="number"
                step="0.01"
                value={brix}
                onChange={(e) => setBrix(e.target.value)}
                className={`w-full rounded-xl border p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${
                  brixStatus === 'in-spec' ? 'border-green-300 dark:border-green-600' :
                  brixStatus === 'out-spec' ? 'border-red-300 dark:border-red-600' :
                  'border-gray-300 dark:border-gray-600'
                }`}
              />
              {batchData && (
                <div className="text-xs text-gray-500 mt-1">
                  Range: {batchData.min_brix || 'N/A'}-{batchData.max_brix || 'N/A'}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Date and time row */}
        <div className="grid grid-cols-5 gap-3">
          <div className="relative col-span-2">
            <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500">Production Date</label>
            <input
              type="date"
              value={prodDate}
              onChange={(e) => setProdDate(e.target.value)}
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
              value={prodTime}
              onChange={(e) => setProdTime(e.target.value)}
              className="w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
            />
          </div>
        </div>

        {/* BB Date row */}
        <div className="grid grid-cols-1 gap-3">
          <div className="relative">
            <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500">Best Before Date</label>
            <input
              type="date"
              value={bbDate}
              onChange={(e) => setBbDate(e.target.value)}
              className="w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
            />
          </div>
        </div>
      </div>

      {/* Spec status indicator */}
      {batchData && (
        <div className="mt-4 p-3 rounded-xl bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-600 border border-gray-200 dark:border-gray-600">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide mb-2 text-center">Specification Status</h3>
          <div className="grid grid-cols-3 gap-2 text-xs">
            <div className={`text-center p-2 rounded ${
              co2Status === 'in-spec' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
              co2Status === 'out-spec' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' :
              'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200'
            }`}>
              <div className="font-semibold">CO₂</div>
              <div>{co2Status === 'in-spec' ? '✓' : co2Status === 'out-spec' ? '✗' : '-'}</div>
            </div>
            <div className={`text-center p-2 rounded ${
              taStatus === 'in-spec' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
              taStatus === 'out-spec' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' :
              'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200'
            }`}>
              <div className="font-semibold">T.Acid</div>
              <div>{taStatus === 'in-spec' ? '✓' : taStatus === 'out-spec' ? '✗' : '-'}</div>
            </div>
            {flavourObj?.sugar && (
              <div className={`text-center p-2 rounded ${
                brixStatus === 'in-spec' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                brixStatus === 'out-spec' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' :
                'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200'
              }`}>
                <div className="font-semibold">Brix</div>
                <div>{brixStatus === 'in-spec' ? '✓' : brixStatus === 'out-spec' ? '✗' : '-'}</div>
              </div>
            )}
          </div>
        </div>
      )}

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
          <span>🧪</span>
          Duplicate
        </button>
      </div>
    </div>
  );
}