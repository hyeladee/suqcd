// Date formatting utilities

function formatDateDDMMYYYY(dateStr) {
    if (!dateStr) return "";
    const [year, month, day] = dateStr.split("-");
    return `${day}/${month}/${year}`;
}

function formatDateDDMMYY(dateStr) {
    if (!dateStr) return "";
    const [year, month, day] = dateStr.split("-");
    return `${day}${month}${year.slice(-2)}`;
}

function formatDateDDMMMYYYY(dateStr) {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const day = date.getDate().toString().padStart(2, '0');
    const month = months[date.getMonth()];
    const year = date.getFullYear();
    return `${day} ${month} ${year}`;
}

// Expiry date calculation utilities
function computeBestBeforeDate(flavourObj, prodDateISO) {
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

function getContainerCodeFromFlavour(flavourObj) {
    if (flavourObj.container_code && typeof flavourObj.container_code === 'string') {
        return flavourObj.container_code.toUpperCase();
    }
    if (flavourObj.container && typeof flavourObj.container === 'object' && flavourObj.container.container) {
        return String(flavourObj.container.container).toUpperCase();
    }
    const display = String(flavourObj.display_name || '').trim();
    if (display) {
        const lastToken = display.split(/\s+/).pop().toUpperCase();
        if (lastToken === 'PET' || lastToken === 'RGB') return lastToken;
    }
    return undefined;
}

function parseISODate(iso) {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d);
}

function formatISODate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

function addMonths(date, months) {
    const d = new Date(date.getTime());
    const targetMonth = d.getMonth() + months;
    const y = d.getFullYear() + Math.floor(targetMonth / 12);
    const m = ((targetMonth % 12) + 12) % 12;
    const day = Math.min(d.getDate(), daysInMonth(y, m));
    return new Date(y, m, day);
}

function addDays(date, days) {
    const d = new Date(date.getTime());
    d.setDate(d.getDate() + days);
    return d;
}

function endOfMonth(date) {
    const y = date.getFullYear();
    const m = date.getMonth();
    return new Date(y, m + 1, 0);
}

function daysInMonth(year, monthZeroIndexed) {
    return new Date(year, monthZeroIndexed + 1, 0).getDate();
}

// User display utility
function getUserDisplayName(user) {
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

// Expose globally
window.SUQCD_FORMAT = {
    formatDateDDMMYYYY,
    formatDateDDMMYY,
    formatDateDDMMMYYYY,
    computeBestBeforeDate,
    getUserDisplayName
};