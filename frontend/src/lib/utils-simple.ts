import { User } from './api';

// Date formatting functions
export function formatDateDDMMYYYY(dateStr: string): string {
  if (!dateStr) return "";
  const [year, month, day] = dateStr.split("-");
  return `${day}/${month}/${year}`;
}

export function formatDateDDMMYY(dateStr: string): string {
  if (!dateStr) return "";
  const [year, month, day] = dateStr.split("-");
  return `${day}${month}${year.slice(-2)}`;
}

export function formatDateDDMMMYYYY(dateStr: string): string {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const day = date.getDate().toString().padStart(2, '0');
  const month = months[date.getMonth()];
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
}

// User display utility
export function getUserDisplayName(user: User | null): string {
  if (!user) return '';

  let displayName = '';
  if (user.first_name && user.first_name.trim()) {
    displayName = user.first_name.trim();
  } else if (user.username) {
    displayName = user.username;
  }

  // Capitalize first letter
  if (displayName) {
    return displayName.charAt(0).toUpperCase() + displayName.slice(1).toLowerCase();
  }

  return '';
}

// Shipment type detection
export function getShipmentType(shipmentId: string | number | null, draftData: any = null) {
  if (!shipmentId) return { isNew: true, isApiShipment: false, isDraft: false, originalShipmentId: null };

  const isApiShipment = !isNaN(parseInt(shipmentId.toString())) && !shipmentId.toString().startsWith('draft_');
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
}

// Batch type detection
export function getBatchType(batchId: string | number | null, draftData: any = null) {
  if (!batchId) return { isNew: true, isApiBatch: false, isDraft: false, originalBatchId: null };

  const isApiBatch = !isNaN(parseInt(batchId.toString())) && !batchId.toString().startsWith('draft_');
  const isDraft = batchId.toString().startsWith('draft_');

  let originalBatchId = null;
  if (isDraft && draftData) {
    originalBatchId = draftData.originalBatchId || null;
  }

  return {
    isNew: false,
    isApiBatch,
    isDraft,
    originalBatchId,
    shouldUpdate: isApiBatch || (isDraft && originalBatchId)
  };
}

// Clean up old drafts
export function cleanupOldDrafts(storageKey: string, days: number = 7): void {
  if (typeof window === 'undefined') return;

  try {
    const drafts = JSON.parse(localStorage.getItem(storageKey) || '[]');
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    const cleaned = drafts.filter((draft: any) => {
      const lastModified = new Date(draft.lastModified || draft.updated_at || 0);
      return lastModified > cutoffDate;
    });

    if (cleaned.length !== drafts.length) {
      localStorage.setItem(storageKey, JSON.stringify(cleaned));
      console.log(`Cleaned up ${drafts.length - cleaned.length} old drafts`);
    }
  } catch (error) {
    console.error('Error cleaning up drafts:', error);
  }
}

// Expiry date calculation (Frontend implementation of backend logic)
export interface FlavourObj {
  flavour?: string;
  container_code?: string;
  container?: {
    container?: string;
  };
  display_name?: string;
  sugar?: boolean;
}

export function computeBestBeforeDate(flavourObj: FlavourObj, prodDateISO: string): string {
  if (!flavourObj || !prodDateISO) throw new Error('Invalid args to computeBestBeforeDate');

  const containerCode = getContainerCodeFromFlavour(flavourObj);
  const isMD = String(flavourObj.flavour || '').toUpperCase() === 'MD';
  const isAQF = String(flavourObj.flavour || '').toUpperCase() === 'AQF';
  const prodDate = parseISODate(prodDateISO);

  if (containerCode === 'PET') {
    if (isAQF) {
      // AQF exception: PET container but 1 year instead of 6 months
      const oneYearLater = addMonths(prodDate, 12);
      const minusOneDay = addDays(oneYearLater, -1);
      return formatISODate(minusOneDay);
    } else {
      // Regular PET: 6 months - 1 day
      const sixMonthsLater = addMonths(prodDate, 6);
      const minusOneDay = addDays(sixMonthsLater, -1);
      return formatISODate(minusOneDay);
    }
  }

  if (isMD) {
    const plusTwelve = addMonths(prodDate, 12);
    const eom = endOfMonth(plusTwelve);
    return formatISODate(eom);
  }

  if (containerCode === 'RGB') {
    const plusNine = addMonths(prodDate, 9);
    const eom = endOfMonth(plusNine);
    return formatISODate(eom);
  }

  // Fallback: treat as PET-like (6 months)
  const sixMonthsLater = addMonths(prodDate, 6);
  const minusOneDay = addDays(sixMonthsLater, -1);
  return formatISODate(minusOneDay);
}

function getContainerCodeFromFlavour(flavourObj: FlavourObj): string | undefined {
  if (flavourObj.container_code && typeof flavourObj.container_code === 'string') {
    return flavourObj.container_code.toUpperCase();
  }
  if (flavourObj.container && typeof flavourObj.container === 'object' && flavourObj.container.container) {
    return String(flavourObj.container.container).toUpperCase();
  }
  const display = String(flavourObj.display_name || '').trim();
  if (display) {
    const lastToken = display.split(/\s+/).pop()?.toUpperCase();
    if (lastToken === 'PET' || lastToken === 'RGB') return lastToken;
  }
  return undefined;
}

function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function formatISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addMonths(date: Date, months: number): Date {
  const d = new Date(date.getTime());
  const targetMonth = d.getMonth() + months;
  const y = d.getFullYear() + Math.floor(targetMonth / 12);
  const m = ((targetMonth % 12) + 12) % 12;
  const day = Math.min(d.getDate(), daysInMonth(y, m));
  return new Date(y, m, day);
}

function addDays(date: Date, days: number): Date {
  const d = new Date(date.getTime());
  d.setDate(d.getDate() + days);
  return d;
}

function endOfMonth(date: Date): Date {
  const y = date.getFullYear();
  const m = date.getMonth();
  return new Date(y, m + 1, 0);
}

function daysInMonth(year: number, monthZeroIndexed: number): number {
  return new Date(year, monthZeroIndexed + 1, 0).getDate();
}