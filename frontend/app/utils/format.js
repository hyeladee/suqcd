// Date formatting utilities
export function formatDateDDMMYYYY(dateStr) {
  if (!dateStr) return "";
  const [year, month, day] = dateStr.split("-");
  return `${day}/${month}/${year}`;
}

export function formatDateDDMMYY(dateStr) {
  if (!dateStr) return "";
  const [year, month, day] = dateStr.split("-");
  return `${day}${month}${year.slice(-2)}`;
}

export function formatDateDDMMMYYYY(dateStr) {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const day = date.getDate().toString().padStart(2, '0');
  const month = months[date.getMonth()];
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
}

// User display utility
export function getUserDisplayName(user) {
  if (!user) return '';
  
  let displayName = '';
  if (user.first_name && user.first_name.trim()) {
    displayName = user.first_name.trim();
  } else if (user.username) {
    displayName = user.username;
  }
  
  if (displayName) {
    return displayName.charAt(0).toUpperCase() + displayName.slice(1).toLowerCase();
  }
  
  return '';
}