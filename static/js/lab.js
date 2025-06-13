(function() {
    // --- API and Configuration ---
    const BASE_API_URL = '';
    const API_ENDPOINTS = {
        flavours: `${BASE_API_URL}/api/trace/flavours/`,
        lines: `${BASE_API_URL}/api/trace/lines/`,
        computeGrade: `${BASE_API_URL}/api/lab/compute-grade/`,
        createLog: `${BASE_API_URL}/api/lab/hourly-analysis/`,
        getLogs: `${BASE_API_URL}/api/lab/logs/`,
        checkExpiry: `${BASE_API_URL}/api/trace/check-expiry/`,
    };

    // --- DOM Elements ---
    const labLogForm = document.getElementById('labLogForm');
    const selFlavour = document.getElementById('selFlavour');
    const inpProdDate = document.getElementById('inpProdDate');
    const inpBatch = document.getElementById('inpBatch');
    const selLine = document.getElementById('selLine');
    const inpTime = document.getElementById('inpTime');
    const inpCo2 = document.getElementById('inpCo2');
    const inpTa = document.getElementById('inpTa');
    const inpBrix = document.getElementById('inpBrix');
    const brixGroup = document.getElementById('brixGroup');
    const gradeCheckResult = document.getElementById('gradeCheckResult');
    const btnSubmitLabLog = document.getElementById('btnSubmitLabLog');

    // Recorded Logs Elements
    const recordedLogsContainer = document.getElementById('recordedLogsContainer');
    const noRecordedLogsMessage = document.getElementById('noRecordedLogsMessage');
    const logsPaginationNav = document.getElementById('logsPagination');
    const logsPrevPageItem = document.getElementById('logsPrevPageItem');
    const logsNextPageItem = document.getElementById('logsNextPageItem');

    // --- State ---
    let masterData = { flavours: [], lines: [] };

    // --- Initialization ---
    async function initializeApp() {
        try {
            const [flavours, lines] = await Promise.all([
                fetchFromAPI(API_ENDPOINTS.flavours),
                fetchFromAPI(API_ENDPOINTS.lines),
            ]);
            masterData = { flavours: flavours.results, lines: lines.results };
            populateSelects(); // This will now work
        } catch (error) {
            showGlobalApiError("Failed to load essential data.");
        }
        setupEventListeners();
    }
    
    /**
     * FIX: Fills the select dropdowns with master data.
     */
    function populateSelects() {
        // Helper to populate a single select element
        const populate = (el, items, valueField, textField) => {
            el.innerHTML = '<option value="" disabled selected>-- Select --</option>'; // Add a default placeholder
            items.forEach(item => {
                const option = document.createElement('option');
                option.value = item[valueField];
                option.textContent = item[textField];
                el.appendChild(option);
            });
        };

        populate(selFlavour, masterData.flavours, 'id', 'display_name');
        populate(selLine, masterData.lines, 'id', 'line');
    }

    function setupEventListeners() {
        selFlavour.addEventListener('change', handleFlavourChange);
        labLogForm.addEventListener('input', debounce(triggerGradeCheck, 500));
        btnSubmitLabLog.addEventListener('click', handleSubmit);
        
        // Listen for when the "Recorded Logs" tab is shown
        document.getElementById('recorded-logs-tab').addEventListener('shown.bs.tab', () => fetchAndRenderRecordedLogs());
        
        // Pagination for recorded logs
        logsPrevPageItem.addEventListener('click', (e) => { e.preventDefault(); const url = e.target.closest('li').dataset.url; if (url) fetchAndRenderRecordedLogs(url); });
        logsNextPageItem.addEventListener('click', (e) => { e.preventDefault(); const url = e.target.closest('li').dataset.url; if (url) fetchAndRenderRecordedLogs(url); });
    }
    
    function handleFlavourChange() {
        const selectedFlavourId = selFlavour.value;
        if (!selectedFlavourId) {
            brixGroup.classList.add('hidden');
            return;
        }
        const flavour = masterData.flavours.find(f => f.id == selectedFlavourId);
        brixGroup.classList.toggle('hidden', !flavour?.sugar);
        triggerGradeCheck();
    }

    async function triggerGradeCheck() {
        const flavourId = selFlavour.value;
        const co2 = inpCo2.value;
        const ta = inpTa.value;
        const brix = inpBrix.value;
        const flavour = masterData.flavours.find(f => f.id == flavourId);

        if (!flavourId || !co2 || !ta || (flavour?.sugar && !brix)) {
            gradeCheckResult.innerHTML = "Fill out all required fields to check grade.";
            gradeCheckResult.className = 'alert alert-secondary';
            btnSubmitLabLog.disabled = true;
            return;
        }

        const payload = {
            flavour: parseInt(flavourId),
            co2: parseInt(co2),
            t_acid: parseInt(ta),
            brix: (flavour?.sugar) ? parseInt(brix) : null,
        };
        
        gradeCheckResult.innerHTML = 'Checking grade... <div class="loading-spinner"></div>';
        gradeCheckResult.className = 'alert alert-info';
        btnSubmitLabLog.disabled = true;

        try {
            const result = await fetchFromAPI(API_ENDPOINTS.computeGrade, {
                method: 'POST',
                body: JSON.stringify(payload)
            });
            const remarks = result.remarks === 'ok' ? 'All tests within spec.' : `Out of spec: ${result.remarks}.`;
            gradeCheckResult.innerHTML = `<strong>Grade: ${result.grade.name} (${result.grade.grade})</strong>. ${remarks}`;
            gradeCheckResult.className = result.remarks === 'ok' ? 'alert alert-success' : 'alert alert-warning';
            btnSubmitLabLog.disabled = false;
        } catch (error) {
            gradeCheckResult.innerHTML = `<strong>Error:</strong> ${error.message}`;
            gradeCheckResult.className = 'alert alert-danger';
        }
    }

    async function handleSubmit() {
        const flavourId = selFlavour.value;
        const prodDate = inpProdDate.value;

        // --- 1. Form Validation ---
        if (!flavourId || !prodDate || !inpBatch.value || !selLine.value || !inpTime.value || !inpCo2.value || !inpTa.value) {
            showGlobalApiError("Please fill all fields before submitting.");
            return;
        }

        btnSubmitLabLog.disabled = true;
        btnSubmitLabLog.innerHTML = 'Submitting... <div class="loading-spinner"></div>';

        try {
            // --- 2. Fetch the Best Before Date First ---
            const expiryResponse = await fetchFromAPI(API_ENDPOINTS.checkExpiry, {
                method: 'POST',
                body: JSON.stringify({ flavour: parseInt(flavourId), prod_date: prodDate })
            });
            const bbDate = expiryResponse.bb_date;
            if (!bbDate) {
                throw new Error("Could not calculate the Best Before date from the server.");
            }

            // --- 3. Construct the Final Payload ---
            const payload = {
                flavour: parseInt(flavourId),
                co2: parseInt(inpCo2.value),
                t_acid: parseInt(inpTa.value),
                brix: inpBrix.value ? parseInt(inpBrix.value) : null,
                datecode: {
                    bb_date: bbDate,
                    batch: inpBatch.value.toUpperCase(),
                    prod_date: prodDate,
                    line: parseInt(selLine.value),
                    prod_time: inpTime.value
                }
            };

            // --- 4. Submit the Lab Log ---
            await fetchFromAPI(API_ENDPOINTS.createLog, {
                method: 'POST',
                body: JSON.stringify(payload)
            });

            showGlobalApiSuccess("Lab log saved successfully!");
            labLogForm.reset();
            handleFlavourChange(); // Hides Brix field if necessary
            gradeCheckResult.className = 'alert alert-secondary';
            gradeCheckResult.innerHTML = 'Fill out the form to check the grade.';

        } catch (error) {
            showGlobalApiError(`Failed to save log: ${error.message}`);
        } finally {
            btnSubmitLabLog.disabled = false;
            btnSubmitLabLog.innerHTML = 'Submit Lab Log';
        }
    }

    async function fetchAndRenderRecordedLogs(url = null) {
        recordedLogsContainer.innerHTML = `<div class="spinner-border text-primary" role="status"><span class="visually-hidden">Loading...</span></div>`;
        const fetchUrl = url || API_ENDPOINTS.getLogs;

        try {
            const data = await fetchFromAPI(fetchUrl);
            recordedLogsContainer.innerHTML = '';

            if (data.results.length === 0) {
                document.getElementById('noRecordedLogsMessage').classList.remove('hidden');
            } else {
                document.getElementById('noRecordedLogsMessage').classList.add('hidden');
                data.results.forEach(log => {
                    const card = document.createElement('div');
                    card.className = 'log-card';
                    card.innerHTML = `
                        <p><strong>Log ID:</strong> ${log.id} | <strong>Recorded by:</strong> ${log.user}</p>
                        <p><strong>Flavour:</strong> ${log.flavour.flavour} | <strong>Grade:</strong> ${log.grade.name}</p>
                        <p><strong>Date Code:</strong> [${log.datecode.prod_date} ${log.datecode.prod_time}, BATCH: ${log.datecode.batch}, LINE: ${log.datecode.line.line}]</p>
                        <p><small class="text-muted">Recorded at: ${new Date(log.created_at).toLocaleString()}</small></p>
                    `;
                    recordedLogsContainer.appendChild(card);
                });
            }
            updatePaginationControls(data.previous, data.next);
        } catch (error) {
            recordedLogsContainer.innerHTML = `<p class="text-danger">Failed to load lab logs.</p>`;
        }
    }

    function updatePaginationControls(prevUrl, nextUrl) {
        logsPaginationNav.classList.toggle('hidden', !prevUrl && !nextUrl);
        logsPrevPageItem.dataset.url = prevUrl || '';
        logsPrevPageItem.classList.toggle('disabled', !prevUrl);
        logsNextPageItem.dataset.url = nextUrl || '';
        logsNextPageItem.classList.toggle('disabled', !nextUrl);
    }
    
    initializeApp();
})();