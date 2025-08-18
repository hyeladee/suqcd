(function() {
    // --- API Endpoints ---
    // NOTE: You will need to create these new endpoints in your Django backend.
    const API_ENDPOINTS = {
        searchShipments: `/api/trace/shipments/`,
        searchLogs: `/api/lab/logs/`,
        // searchShipments: `/api/admin/search/shipments/`,
        // searchLogs: `/api/admin/search/logs/`,
    };

    // --- DOM Elements ---
    const shipmentSearchForm = document.getElementById('shipmentSearchForm');
    const logSearchForm = document.getElementById('logSearchForm');
    const shipmentResultsContainer = document.getElementById('shipmentResultsContainer');
    const logResultsContainer = document.getElementById('logResultsContainer');

    // --- Templates ---
    const shipmentCardTpl = document.getElementById('shipmentCardTpl').content;
    const palletItemTpl = document.getElementById('palletItemTpl').content;
    const logCardTpl = document.getElementById('logCardTpl').content;

    // --- RENDER FUNCTIONS ---

    function renderShipmentResults(shipments) {
        shipmentResultsContainer.innerHTML = '';
        if (!shipments || shipments.length === 0) {
            shipmentResultsContainer.innerHTML = `<div class="alert alert-warning">No shipments found matching your criteria.</div>`;
            return;
        }

        shipments.forEach(shipment => {
            const cardNode = shipmentCardTpl.cloneNode(true);
            const collapseId = `shipment-collapse-${shipment.id}`;
            cardNode.querySelector('.card-header').setAttribute('data-bs-target', `#${collapseId}`);
            cardNode.querySelector('.collapse').id = collapseId;

            cardNode.querySelector('.truck-number').textContent = shipment.truck_number;
            cardNode.querySelector('.created-date').textContent = new Date(shipment.created_at).toLocaleDateString();
            cardNode.querySelector('.destination').textContent = shipment.destination || 'N/A';
            cardNode.querySelector('.remarks').textContent = shipment.remarks || 'None';

            const palletsContainer = cardNode.querySelector('.pallets-container');
            (shipment.pallets || []).forEach(pallet => {
                const palletNode = palletItemTpl.cloneNode(true);
                palletNode.querySelector('.flavour-name').textContent = pallet.flavour.display_name;
                palletNode.querySelector('.batch-no').textContent = pallet.datecode.batch;
                palletsContainer.appendChild(palletNode);
            });

            shipmentResultsContainer.appendChild(cardNode);
        });
    }

    function renderLogResults(logs) {
        logResultsContainer.innerHTML = '';
        if (!logs || logs.length === 0) {
            logResultsContainer.innerHTML = `<div class="alert alert-warning">No lab logs found matching your criteria.</div>`;
            return;
        }

        logs.forEach(log => {
            const cardNode = logCardTpl.cloneNode(true);
            cardNode.querySelector('.log-flavour').textContent = log.flavour.flavour;
            cardNode.querySelector('.log-grade').textContent = log.grade.name;
            cardNode.querySelector('.log-batch').textContent = log.datecode.batch;
            cardNode.querySelector('.log-line').textContent = log.datecode.line.line;
            cardNode.querySelector('.log-date').textContent = new Date(log.created_at).toLocaleString();
            cardNode.querySelector('.log-user').textContent = log.user;
            logResultsContainer.appendChild(cardNode);
        });
    }

    // --- EVENT HANDLERS ---

    async function handleShipmentSearch(event) {
        event.preventDefault();
        const btn = event.submitter;
        btn.disabled = true;
        btn.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Searching...';
        
        const params = new URLSearchParams();
        const batch = document.getElementById('shipmentBatch').value;
        const startDate = document.getElementById('shipmentStartDate').value;
        const endDate = document.getElementById('shipmentEndDate').value;

        if (batch) params.append('batch', batch);
        if (startDate) params.append('start_date', startDate);
        if (endDate) params.append('end_date', endDate);

        try {
            const results = await fetchFromAPI(`${API_ENDPOINTS.searchShipments}?${params.toString()}`);
            renderShipmentResults(results.results || results);
        } catch (error) {
            shipmentResultsContainer.innerHTML = `<div class="alert alert-danger">An error occurred during search.</div>`;
        } finally {
            btn.disabled = false;
            btn.innerHTML = 'Search';
        }
    }

    async function handleLogSearch(event) {
        event.preventDefault();
        const btn = event.submitter;
        btn.disabled = true;
        btn.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Searching...';

        const params = new URLSearchParams();
        const batch = document.getElementById('logBatch').value;
        const startDate = document.getElementById('logStartDate').value;
        const endDate = document.getElementById('logEndDate').value;

        if (batch) params.append('batch', batch);
        if (startDate) params.append('start_date', startDate);
        if (endDate) params.append('end_date', endDate);

        try {
            const results = await fetchFromAPI(`${API_ENDPOINTS.searchLogs}?${params.toString()}`);
            renderLogResults(results.results || results);
        } catch (error) {
            logResultsContainer.innerHTML = `<div class="alert alert-danger">An error occurred during search.</div>`;
        } finally {
            btn.disabled = false;
            btn.innerHTML = 'Search';
        }
    }

    // --- INITIALIZATION ---
    shipmentSearchForm.addEventListener('submit', handleShipmentSearch);
    logSearchForm.addEventListener('submit', handleLogSearch);

})();
