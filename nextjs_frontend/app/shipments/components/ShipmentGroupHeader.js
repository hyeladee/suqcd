'use client';

function formatDateDDMMYYYY(dateStr) {
  if (!dateStr || dateStr === 'No Date') return 'No Date';
  const [year, month, day] = dateStr.split("-");
  return `${day}/${month}/${year}`;
}

function formatDateDDMMMYYYY(dateStr) {
  if (!dateStr || dateStr === 'No Date') return 'No Date';
  const date = new Date(dateStr);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const day = date.getDate().toString().padStart(2, '0');
  const month = months[date.getMonth()];
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
}

export default function ShipmentGroupHeader({ date, count, type = 'submitted' }) {
  const formattedDate = formatDateDDMMMYYYY(date);
  
  // Get relative date info
  const getRelativeDate = (dateStr) => {
    if (dateStr === 'No Date') return '';
    
    const today = new Date();
    const shipmentDate = new Date(dateStr);
    const timeDiff = today - shipmentDate;
    const daysDiff = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
    
    if (daysDiff === 0) return ' (Today)';
    if (daysDiff === 1) return ' (Yesterday)';
    if (daysDiff > 1 && daysDiff <= 7) return ` (${daysDiff} days ago)`;
    return '';
  };

  const relativeDate = getRelativeDate(date);
  
  const bgClass = type === 'draft' 
    ? 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800' 
    : 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800';
  
  const textClass = type === 'draft'
    ? 'text-amber-800 dark:text-amber-200'
    : 'text-blue-800 dark:text-blue-200';

  return (
    <div className={`${bgClass} border rounded-lg p-3 mb-3`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${type === 'draft' ? 'bg-amber-500' : 'bg-blue-500'}`}></div>
          <h3 className={`font-semibold ${textClass}`}>
            {formattedDate}
            {relativeDate && (
              <span className="font-normal text-sm ml-1">{relativeDate}</span>
            )}
          </h3>
        </div>
        <span className={`text-sm font-medium ${textClass} bg-white/60 dark:bg-gray-800/60 px-2 py-1 rounded-full`}>
          {count} shipment{count !== 1 ? 's' : ''}
        </span>
      </div>
    </div>
  );
}