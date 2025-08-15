(function() {
    // --- CONFIGURATION ---
    const API_ENDPOINT = '/api/trace/check-batch/';

    // --- DOM ELEMENT REFERENCES ---
    const searchForm = document.getElementById('searchShipmentForm');
    const inpBatch = document.getElementById('inpBatch');
    const inpMonth = document.getElementById('inpMonth');
    const statusContainer = document.getElementById('statusContainer');
    const resultsContainer = document.getElementById('resultsContainer');
    const shipmentCardTpl = document.getElementById('shipmentCardTpl');
    const palletItemTpl = document.getElementById('palletItemTpl');

    // --- STATE ---
    let isSearching = false;

    // --- UTILITY FUNCTIONS ---
    function getCookie(name) {
        let cookieValue = null;
        if (document.cookie && document.cookie !== '') {
            const cookies = document.cookie.split(';');
            for (let i = 0; i < cookies.length; i++) {
                const cookie = cookies[i].trim();
                if (cookie.substring(0, name.length + 1) === (name + '=')) {
                    cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                    break;
                }
            }
        }
        return cookieValue;
    }

    /**
     * UPDATED to automatically include CSRF token for POST requests
     */
    async function fetchAPI(url, options = {}) {
        const headers = { 'Content-Type': 'application/json', ...options.headers };
        
        // Add CSRF token for methods that require it
        if (!['GET', 'HEAD', 'OPTIONS', 'TRACE'].includes(options.method?.toUpperCase())) {
            headers['X-CSRFToken'] = getCookie('csrftoken');
        }

        const response = await fetch(url, { ...options, headers });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({ detail: 'An unknown server error occurred.' }));
            const errorMessage = errorData.detail || Object.values(errorData).flat().join(' ');
            throw new Error(errorMessage);
        }
        return response.status === 204 ? null : response.json();
    }

    // --- RENDERING FUNCTIONS (no changes here) ---
    function showStatus(message, type = 'info') {
        const spinner = type === 'info' ? '<span class="spinner-border spinner-border-sm ms-2" role="status" aria-hidden="true"></span>' : '';
        statusContainer.innerHTML = `
            <div class="alert alert-${type}" role="alert">
                ${message} ${spinner}
            </div>`;
    }
    
    function renderResults(shipments) {
        resultsContainer.innerHTML = '';
        statusContainer.innerHTML = '';
        if (!shipments || shipments.length === 0) {
            showStatus('No shipments found matching the specified criteria.', 'warning');
            return;
        }
        shipments.forEach((shipment, index) => {
            const shipmentNode = shipmentCardTpl.content.cloneNode(true);
            const collapseId = `shipment-collapse-${shipment.id}-${index}`;
            const header = shipmentNode.querySelector('.card-header');
            const body = shipmentNode.querySelector('.collapse');
            header.setAttribute('data-bs-target', `#${collapseId}`);
            body.setAttribute('id', collapseId);
            shipmentNode.querySelector('.truck-number').textContent = shipment.truck_number;
            shipmentNode.querySelector('.created-date').textContent = new Date(shipment.created_at).toLocaleDateString();
            shipmentNode.querySelector('.destination').textContent = shipment.destination;
            shipmentNode.querySelector('.truck-type').textContent = shipment.type.type;
            shipmentNode.querySelector('.shipment-grade').textContent = shipment.grade.grade;
            shipmentNode.querySelector('.pallet-qty').textContent = shipment.pallet_quantity;
            shipmentNode.querySelector('.remarks').textContent = shipment.remarks || 'N/A';
            const palletsContainer = shipmentNode.querySelector('.pallets-container');
            (shipment.pallets || []).forEach(pallet => {
                const palletNode = palletItemTpl.content.cloneNode(true);
                palletNode.querySelector('.flavour-name').textContent = pallet.flavour.display_name;
                palletNode.querySelector('.pallet-grade').textContent = pallet.grade.grade;
                if (pallet.datecode) {
                    palletNode.querySelector('.batch-no').textContent = pallet.datecode.batch;
                    palletNode.querySelector('.prod-date').textContent = pallet.datecode.prod_date;
                    palletNode.querySelector('.bb-date').textContent = pallet.datecode.bb_date;
                }
                palletsContainer.appendChild(palletNode);
            });
            resultsContainer.appendChild(shipmentNode);
        });
    }

    // --- EVENT HANDLER ---
    /**
     * UPDATED to use POST request
     */
    async function handleSearch(event) {
        event.preventDefault();
        if (isSearching) return;

        const batch = inpBatch.value.trim();
        const monthValue = inpMonth.value;

        if (!batch || !monthValue) {
            showStatus('Please provide both a batch number and a production month.', 'danger');
            return;
        }
        
        resultsContainer.innerHTML = '';
        showStatus('Searching...', 'info');
        isSearching = true;

        try {
            const [year, month] = monthValue.split('-');
            
            // Create the payload for the POST request body
            const payload = {
                batch: batch,
                year: parseInt(year),
                month: parseInt(month)
            };
            
            // Call the API using the POST method
            const results = await fetchAPI(API_ENDPOINT, {
                method: 'POST',
                body: JSON.stringify(payload)
            });

            renderResults(results);

        } catch (error) {
            console.error('Search failed:', error);
            showStatus(`<strong>Error:</strong> ${error.message}`, 'danger');
        } finally {
            isSearching = false;
        }
    }

    // --- INITIALIZATION ---
    searchForm.addEventListener('submit', handleSearch);

})();
