'use client';

function formatDateDDMMYYYY(dateStr) {
  if (!dateStr) return "";
  const [year, month, day] = dateStr.split("-");
  return `${day}/${month}/${year}`;
}

export default function BatchItem({ batch, type, onEdit, onView, masterData }) {
  const flavourDisplay = (() => {
    const flavourObj = masterData.flavoursById?.[batch.flavour];
    return flavourObj ? flavourObj.display_name : (batch.flavour || 'Unknown Flavour');
  })();

  const analysisCount = batch.hourly_analysis ? batch.hourly_analysis.length : 0;

  const getTitle = () => {
    const batchNumber = batch.batch_number || 'No Batch Number';
    const flavour = flavourDisplay;
    
    const startTime = batch.start_datetime 
      ? formatDateDDMMYYYY(batch.start_datetime.split('T')[0]) 
      : 'No Date';
    return `${flavour} - ${batchNumber} (${startTime})`;
  };
  
  const handleClick = () => {
    if (type === 'draft') {
      onEdit(batch.id);
    } else {
      onView(batch.id);
    }
  };

  const handleEdit = (e) => {
    e.stopPropagation();
    onEdit(batch.id);
  };

  const handleView = (e) => {
    e.stopPropagation();
    onView(batch.id);
  };

  return (
    <div
      className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 shadow-sm hover:shadow-md dark:shadow-none dark:hover:shadow-none transition-all duration-200 cursor-pointer"
      onClick={handleClick}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            {type === 'draft' && (
              <span className="px-2 py-1 bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-200 text-xs font-medium rounded-full">
                DRAFT
              </span>
            )}
            <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-2">
              {getTitle()}
            </h3>
          </div>
          
          {/* Batch details */}
          <div className="grid grid-cols-2 gap-6">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Start Time</p>
              <p className="text-sm font-semibold">
                {batch.start_datetime ? new Date(batch.start_datetime).toLocaleString('en-GB', { 
                  day: '2-digit', month: 'short', year: 'numeric', 
                  hour: '2-digit', minute: '2-digit', hour12: false 
                }) : '-'}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Stop Time</p>
              <p className="text-sm font-semibold">
                {batch.stop_datetime ? new Date(batch.stop_datetime).toLocaleString('en-GB', { 
                  day: '2-digit', month: 'short', year: 'numeric', 
                  hour: '2-digit', minute: '2-digit', hour12: false 
                }) : '-'}
              </p>
            </div>
          </div>
          
          {/* Control values */}
          <div className="mt-4">
            <div className="flex flex-wrap gap-2 sm:gap-4 text-sm text-gray-600 dark:text-gray-300">
              <span>{`Lab Logs: ${analysisCount}`}</span>
              <span>{`Control TA: ${batch.control_ta || '-'}`}</span>
              <span>{`Control Brix: ${batch.control_brix || '-'}`}</span>
              <span>{`Control CO₂: ${batch.control_co2 || '-'}`}</span>
            </div>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex gap-2 flex-shrink-0">
          {type !== 'draft' && (
            <button
              onClick={handleEdit}
              className="px-3 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            >
              Edit
            </button>
          )}
          <button
            onClick={handleView}
            className="px-3 py-2 bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-600 text-white rounded-lg text-sm font-medium transition-colors"
          >
            {type === 'draft' ? 'Continue' : 'View'}
          </button>
        </div>
      </div>
    </div>
  );
}