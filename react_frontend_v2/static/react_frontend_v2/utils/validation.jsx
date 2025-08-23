// Common validation utilities

function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function validateUsername(username) {
    // Username should be 3-150 characters, alphanumeric + underscore
    const usernameRegex = /^[a-zA-Z0-9_]{3,150}$/;
    return usernameRegex.test(username);
}

function validatePassword(password) {
    // At least 8 characters
    return password && password.length >= 8;
}

function validateBatchNumber(batchNumber) {
    // Batch number validation - should be 5 characters max, alphanumeric
    return batchNumber && batchNumber.length <= 5 && /^[A-Z0-9]+$/.test(batchNumber);
}

function validateTruckNumber(truckNumber) {
    // Truck number validation - should contain letters and numbers with optional dashes
    return truckNumber && /^[A-Z0-9-]+$/.test(truckNumber);
}

function validateRequired(value) {
    return value !== null && value !== undefined && value !== '';
}

function validateDate(dateStr) {
    if (!dateStr) return false;
    const date = new Date(dateStr);
    return date instanceof Date && !isNaN(date);
}

function validateTime(timeStr) {
    if (!timeStr) return false;
    const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
    return timeRegex.test(timeStr);
}

function validatePositiveInteger(value) {
    const num = parseInt(value);
    return !isNaN(num) && num > 0;
}

// Form validation helper
function validateForm(data, rules) {
    const errors = {};
    
    for (const [field, fieldRules] of Object.entries(rules)) {
        const value = data[field];
        
        for (const rule of fieldRules) {
            if (rule.type === 'required' && !validateRequired(value)) {
                errors[field] = rule.message || `${field} is required`;
                break;
            }
            
            if (rule.type === 'email' && value && !validateEmail(value)) {
                errors[field] = rule.message || 'Invalid email format';
                break;
            }
            
            if (rule.type === 'username' && value && !validateUsername(value)) {
                errors[field] = rule.message || 'Username must be 3-150 characters, alphanumeric and underscore only';
                break;
            }
            
            if (rule.type === 'password' && value && !validatePassword(value)) {
                errors[field] = rule.message || 'Password must be at least 8 characters';
                break;
            }
            
            if (rule.type === 'batchNumber' && value && !validateBatchNumber(value)) {
                errors[field] = rule.message || 'Invalid batch number format';
                break;
            }
            
            if (rule.type === 'truckNumber' && value && !validateTruckNumber(value)) {
                errors[field] = rule.message || 'Invalid truck number format';
                break;
            }
            
            if (rule.type === 'date' && value && !validateDate(value)) {
                errors[field] = rule.message || 'Invalid date';
                break;
            }
            
            if (rule.type === 'time' && value && !validateTime(value)) {
                errors[field] = rule.message || 'Invalid time format';
                break;
            }
            
            if (rule.type === 'positiveInteger' && value && !validatePositiveInteger(value)) {
                errors[field] = rule.message || 'Must be a positive number';
                break;
            }
            
            if (rule.type === 'minLength' && value && value.length < rule.value) {
                errors[field] = rule.message || `Must be at least ${rule.value} characters`;
                break;
            }
            
            if (rule.type === 'maxLength' && value && value.length > rule.value) {
                errors[field] = rule.message || `Must be no more than ${rule.value} characters`;
                break;
            }
            
            if (rule.type === 'custom' && rule.validator && !rule.validator(value, data)) {
                errors[field] = rule.message || 'Invalid value';
                break;
            }
        }
    }
    
    return {
        isValid: Object.keys(errors).length === 0,
        errors
    };
}

// Batch number formatting helper
function formatBatchNumber(value) {
    return value.toUpperCase().replace(/O/g, "0").slice(0, 5);
}

// Truck number formatting helper
function formatTruckNumber(value) {
    return value.toUpperCase().replace(/\s+/g, "-");
}

// Expose globally
window.SUQCD_VALIDATION = {
    validateEmail,
    validateUsername,
    validatePassword,
    validateBatchNumber,
    validateTruckNumber,
    validateRequired,
    validateDate,
    validateTime,
    validatePositiveInteger,
    validateForm,
    formatBatchNumber,
    formatTruckNumber
};