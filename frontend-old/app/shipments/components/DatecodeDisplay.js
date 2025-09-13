'use client';

import { formatDateDDMMYY } from '../../utils/format';

export default function DatecodeDisplay({ 
  batchNumber, 
  line, 
  productionDate, 
  expiryDate, 
  productionTime, 
  masterData, 
  className = '' 
}) {
  const expiryFormatted = formatDateDDMMYY(expiryDate);
  const productionFormatted = formatDateDDMMYY(productionDate);
  const lineDisplay = masterData.linesById?.[line]?.line || line || "??";
  const dateCode = `BB${expiryFormatted || "??"}${batchNumber || "??"}\n${productionFormatted || "??"}${lineDisplay}${productionTime || "??"}`;
  
  return (
    <pre className={`font-mono text-sm whitespace-pre-line ${className}`}>
      {dateCode}
    </pre>
  );
}