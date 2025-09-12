'use client';

function formatDateDDMMMYYYY(dateStr) {
  if (!dateStr || dateStr === 'No Date') return 'No Date';
  const date = new Date(dateStr);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const day = date.getDate().toString().padStart(2, '0');
  const month = months[date.getMonth()];
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
}

export default function BatchGroupHeader({ date, count, type = 'submitted' }) {
  const formattedDate = formatDateDDMMMYYYY(date);
  
  // Get relative date info
  const getRelativeDate = (dateStr) => {
    if (dateStr === 'No Date') return '';
    
    const today = new Date();
    const batchDate = new Date(dateStr);
    const timeDiff = today - batchDate;
    const daysDiff = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
    
    if (daysDiff === 0) return ' (Today)';
    if (daysDiff === 1) return ' (Yesterday)';
    if (daysDiff > 1 && daysDiff <= 7) return ` (${daysDiff} days ago)`;
    return '';
  };

  const relativeDate = getRelativeDate(date);
  
  const bgClass = type === 'draft' 
    ? 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800' 
    : 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800';
  
  const textClass = type === 'draft'
    ? 'text-amber-800 dark:text-amber-200'
    : 'text-green-800 dark:text-green-200';

  return (
    <div className={`${bgClass} border rounded-lg p-3 mb-3`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${type === 'draft' ? 'bg-amber-500' : 'bg-green-500'}`}></div>
          <h3 className={`font-semibold ${textClass}`}>
            {formattedDate}
            {relativeDate && (
              <span className="font-normal text-sm ml-1">{relativeDate}</span>
            )}
          </h3>
        </div>
        <span className={`text-sm font-medium ${textClass} bg-white/60 dark:bg-gray-800/60 px-2 py-1 rounded-full`}>
          {count} batch{count !== 1 ? 'es' : ''}
        </span>
      </div>
    </div>
  );
}