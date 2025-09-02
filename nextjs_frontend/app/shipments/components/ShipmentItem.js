'use client';

function formatDateDDMMYYYY(dateStr) {
  if (!dateStr) return "";
  const [year, month, day] = dateStr.split("-");
  return `${day}/${month}/${year}`;
}

export default function ShipmentItem({ shipment, type, onEdit, onView, onDelete, masterData }) {
  const getTitle = (type) => {
    const truckNumber = shipment.truck_number || shipment.truckNumber || 'No Truck';
    const dealer = shipment.dealer || 'No Dealer';
    
    if (type === 'draft') {
      // For drafts: [truck number] ([loading date]) --> [dealer]
      const loadingDate = shipment.loading_date 
        ? formatDateDDMMYYYY(shipment.loading_date) 
        : (shipment.loadingDate ? formatDateDDMMYYYY(shipment.loadingDate) : 'No Date');
      return `${truckNumber} (${loadingDate}) --> ${dealer}`;
    } else {
      // For submitted: [truck number] --> [dealer]
      return `${truckNumber} --> ${dealer}`;
    }
  };
  
  const handleClick = () => {
    if (type === 'draft') {
      onEdit(shipment.id);
    } else {
      onView(shipment.id);
    }
  };

  const handleEdit = (e) => {
    e.stopPropagation();
    onEdit(shipment.id);
  };

  const handleView = (e) => {
    e.stopPropagation();
    onView(shipment.id);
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
            <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
              {getTitle(type)}
            </h3>
          </div>
          
          {/* Row 1: Loading Date and Grade */}
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">Loading Date</p>
              <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                {shipment.loading_date ? formatDateDDMMYYYY(shipment.loading_date) : 
                 (shipment.loadingDate ? formatDateDDMMYYYY(shipment.loadingDate) : '-')}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">Grade</p>
              <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                {(() => {
                  const gradeObj = masterData.gradesById?.[shipment.grade];
                  return gradeObj ? `${gradeObj.grade} - ${gradeObj.name}` : (shipment.grade || '-');
                })()}
              </p>
            </div>
          </div>

          {/* Row 2: Truck Type and State */}
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">Truck Type</p>
              <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                {(() => {
                  const truckTypeObj = masterData.truckTypesById?.[shipment.truck_type];
                  return truckTypeObj?.truck_type || shipment.truck_type || '-';
                })()}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">State</p>
              <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                {(() => {
                  const stateObj = masterData.statesById?.[shipment.state];
                  return stateObj?.state || shipment.state || '-';
                })()}
              </p>
            </div>
          </div>

          {/* Row 3: Pallet Count */}
          <div className="flex flex-wrap gap-4 text-sm text-gray-600 dark:text-gray-300">
            <span>
              Pallets: {shipment.pallet_quantity || shipment.palletQuantity || 
                       (shipment.pallets ? shipment.pallets.length : 'N/A')}
            </span>
            {shipment.remarks && (
              <span className="text-gray-500 dark:text-gray-400 italic">
                &ldquo;{shipment.remarks}&rdquo;
              </span>
            )}
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex gap-2 flex-shrink-0">
          {onDelete && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                const itemName = type === 'draft' ? 'draft' : 'shipment';
                const identifier = shipment.truck_number || shipment.truckNumber || 'this item';
                if (!window.confirm(`Are you sure you want to delete this ${itemName} (${identifier})?`)) return;
                onDelete();
              }}
              className="px-3 py-1.5 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-800/30 text-red-700 dark:text-red-300 rounded-md transition-colors text-xs font-medium border border-red-200 dark:border-red-700"
            >
              Delete
            </button>
          )}
          {type !== 'draft' && (
            <button
              onClick={handleEdit}
              className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/20 dark:hover:bg-blue-800/30 text-blue-700 dark:text-blue-300 rounded-md transition-colors text-xs font-medium border border-blue-200 dark:border-blue-700"
            >
              Edit
            </button>
          )}
          <button
            onClick={handleView}
            className="px-3 py-2 bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 text-white rounded-lg text-sm font-medium transition-colors"
          >
            {type === 'draft' ? 'Continue' : 'View'}
          </button>
        </div>
      </div>
    </div>
  );
}