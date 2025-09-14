import { formatDateDDMMYY } from '@/lib/utils-simple';
import { MasterData } from '@/hooks/useMasterData';

interface DatecodeDisplayProps {
  batchNumber?: string;
  line?: string;
  productionDate?: string;
  expiryDate?: string;
  productionTime?: string;
  masterData: MasterData;
  className?: string;
}

export function DatecodeDisplay({
  batchNumber,
  line,
  productionDate,
  expiryDate,
  productionTime,
  masterData,
  className = ''
}: DatecodeDisplayProps) {
  const expiryFormatted = formatDateDDMMYY(expiryDate || '');
  const productionFormatted = formatDateDDMMYY(productionDate || '');
  const lineDisplay = masterData.linesById?.[parseInt(line || '')]?.line || line || "??";
  const dateCode = `BB${expiryFormatted || "??"}${batchNumber || "??"}\n${productionFormatted || "??"}${lineDisplay}${productionTime || "??"}`;

  return (
    <pre className={`font-mono text-sm whitespace-pre-line ${className}`}>
      {dateCode}
    </pre>
  );
}