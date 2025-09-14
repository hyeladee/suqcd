import React, { useState, useEffect, useRef } from 'react';
import { formatDateDDMMMYYYY } from '@/lib/utils-simple';
import { MasterData } from '@/hooks/useMasterData';

interface HourlyAnalysisCardProps {
  id: string | number;
  serial: number;
  onDelete: (id: string | number) => void;
  onDuplicate: (id: string | number, cardData: any) => void;
  focusOnRender?: boolean;
  initialData?: {
    prod_date?: string;
    prod_time?: string;
    co2?: string;
    t_acid?: string;
    brix?: string;
    line?: string;
    bb_date?: string;
    grade?: string;
  };
  onUpdate?: (id: string | number, cardData: any) => void;
  masterData: MasterData;
  batchFlavour?: any;
  batchRanges?: {
    min_ta: number;
    max_ta: number;
    min_co2: number;
    max_co2: number;
    min_brix?: number;
    max_brix?: number;
  };
  batchNumber?: string;
}

export function HourlyAnalysisCard({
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
}: HourlyAnalysisCardProps) {
  const [prodDate, setProdDate] = useState(initialData.prod_date || "");
  const [prodTime, setProdTime] = useState(initialData.prod_time || "");
  const [co2, setCo2] = useState(initialData.co2 || "");
  const [tAcid, setTAcid] = useState(initialData.t_acid || "");
  const [brix, setBrix] = useState(initialData.brix || "");
  const [line, setLine] = useState(initialData.line || "");
  const [grade, setGrade] = useState(initialData.grade || "");
  const [gradeOverridden, setGradeOverridden] = useState(false);
  const [bbDate, setBbDate] = useState(initialData.bb_date || '');

  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (focusOnRender) {
      cardRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [focusOnRender]);

  // Auto-calculate best before date when production date changes
  useEffect(() => {
    if (prodDate && batchFlavour) {
      try {
        // Use simple 6-month default shelf life calculation
        const prodDateObj = new Date(prodDate);
        const bbDateObj = new Date(prodDateObj);
        bbDateObj.setMonth(bbDateObj.getMonth() + 6); // Default 6 months shelf life
        setBbDate(bbDateObj.toISOString().split("T")[0]);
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
  useEffect(() => {
    if (co2 && tAcid && batchRanges && !gradeOverridden) {
      const co2Val = parseFloat(co2);
      const taVal = parseFloat(tAcid);
      const brixVal = brix ? parseFloat(brix) : null;

      // Check if values are within spec ranges
      const co2InRange = co2Val >= batchRanges.min_co2 && co2Val <= batchRanges.max_co2;
      const taInRange = taVal >= batchRanges.min_ta && taVal <= batchRanges.max_ta;
      let brixInRange = true;

      if (batchFlavour?.sugar && batchRanges.min_brix !== null && batchRanges.max_brix !== null && batchRanges.min_brix !== undefined && batchRanges.max_brix !== undefined) {
        if (brixVal !== null) {
          brixInRange = brixVal >= batchRanges.min_brix && brixVal <= batchRanges.max_brix;
        }
      }

      // Calculate and set grade only if not overridden
      const gradeM = masterData.grades.find(g => g.grade === 'M');
      const gradeO = masterData.grades.find(g => g.grade === 'O');
      const gradeN = masterData.grades.find(g => g.grade === 'N');

      if (co2InRange && taInRange && brixInRange) {
        setGrade(String(gradeM?.id || ''));
      } else if (!isNaN(co2Val) && !isNaN(taVal)) {
        setGrade(String(gradeO?.id || ''));
      } else {
        setGrade(String(gradeN?.id || ''));
      }
    }
  }, [co2, tAcid, brix, batchRanges, masterData.grades, batchFlavour?.sugar, gradeOverridden]);

  // Reset override flag when spec values change to resume auto-calculation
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
  const formatDateDDMMYY = (dateStr: string) => {
    if (!dateStr) return "";
    const [year, month, day] = dateStr.split("-");
    return `${day}${month}${year.slice(-2)}`;
  };

  const bbFormatted = formatDateDDMMYY(bbDate);
  const prodFormatted = formatDateDDMMYY(prodDate);
  const lineCode = masterData.linesById?.[parseInt(line)]?.line || '?';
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
            {masterData.grades.map(g =>
              <option key={g.id} value={g.id}>{`${g.grade} - ${g.name}`}</option>
            )}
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
              {masterData.lines.map(l =>
                <option key={l.id} value={l.id}>{l.line}</option>
              )}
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

      {/* Date Code Information */}
      <div className="mt-4 p-3 rounded-xl bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-600 border border-gray-200 dark:border-gray-600">
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide mb-2 text-center">Date Code Information</h3>
        <p className="text-sm font-mono whitespace-pre-line text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-800 p-2 rounded-lg border text-center">
          {dateCode}
        </p>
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