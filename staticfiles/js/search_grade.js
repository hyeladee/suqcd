(function() {
    // --- API Endpoints ---
    const API_ENDPOINTS = {
        flavours: `/api/trace/flavours/`,
        lines: `/api/trace/lines/`,
        grades: `/api/trace/grades/`,
        checkExpiry: `/api/trace/check-expiry/`,
        checkGrade: `/api/trace/check-grade/`,
    };

    // --- DOM Elements ---
    const selFlavourExpiry = document.getElementById('selFlavourExpiry');
    const inpProdDateExpiry = document.getElementById('inpProdDateExpiry');
    const expiryResult = document.getElementById('expiryResult');

    const selFlavourGrade = document.getElementById('selFlavourGrade');
    const inpProdDateGrade = document.getElementById('inpProdDateGrade');
    const inpBatchGrade = document.getElementById('inpBatchGrade');
    const selLineGrade = document.getElementById('selLineGrade');
    const inpTimeGrade = document.getElementById('inpTimeGrade');
    const gradeResult = document.getElementById('gradeResult');

    // --- State ---
    let masterData = { flavours: [], lines: [], grades: [] };
    let isCheckingExpiry = false;
    let isCheckingGrade = false;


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

    async function fetchFromAPI(url, options = {}) {
        const headers = {
            'Content-Type': 'application/json',
            'X-CSRFToken': getCookie('csrftoken'),
            ...options.headers,
        };
        const response = await fetch(url, { ...options, headers });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({ detail: 'An unknown server error occurred.' }));
            const errorMessage = errorData.detail || Object.values(errorData).flat().join(' ');
            throw new Error(errorMessage);
        }
        return response.status === 204 ? null : response.json();
    }


    // --- INITIALIZATION LOGIC ---
    async function initializeApp() {
        try {
            const [flavours, lines, grades] = await Promise.all([
                fetchFromAPI(API_ENDPOINTS.flavours),
                fetchFromAPI(API_ENDPOINTS.lines),
                fetchFromAPI(API_ENDPOINTS.grades),
            ]);
            masterData = {
                flavours: flavours.results || [],
                lines: lines.results || [],
                grades: grades.results || []
            };
            populateSelects();
            setupEventListeners();

            // --- NEW CODE: Activate Tom Select on the flavour dropdowns ---
            // This turns the standard dropdowns into searchable ones.
            new TomSelect('#selFlavourGrade', { create: false, sortField: { field: "text", direction: "asc" } });
            new TomSelect('#selFlavourExpiry', { create: false, sortField: { field: "text", direction: "asc" } });
            // --- END OF NEW CODE ---

        } catch (error) {
            const mainContent = document.getElementById('mainContent');
            if (mainContent) {
                mainContent.innerHTML = `<div class="alert alert-danger">Could not load required page data. Please refresh the page. Error: ${error.message}</div>`;
            }
        }

        // Vanilla tabs
        const tabs = {
            gradeBtn: document.getElementById('check-grade-tab'),
            expiryBtn: document.getElementById('check-expiry-tab'),
            gradePane: document.getElementById('check-grade-content'),
            expiryPane: document.getElementById('check-expiry-content')
        };
        if (tabs.gradeBtn && tabs.expiryBtn && tabs.gradePane && tabs.expiryPane) {
            tabs.gradeBtn.addEventListener('click', () => {
                tabs.gradePane.classList.remove('hidden');
                tabs.expiryPane.classList.add('hidden');
            });
            tabs.expiryBtn.addEventListener('click', () => {
                tabs.gradePane.classList.add('hidden');
                tabs.expiryPane.classList.remove('hidden');
            });
        }
    }

    // (The rest of the file remains the same)

    /**
     * Fills the select dropdowns with a blank, disabled default option.
     */
    function populateSelects() {
        const populate = (el, items, valueField, textField) => {
            el.innerHTML = '<option value="" disabled selected></option>';
            items.forEach(item => {
                const option = document.createElement('option');
                option.value = item[valueField];
                option.textContent = item[textField];
                el.appendChild(option);
            });
        };
        populate(selFlavourExpiry, masterData.flavours, 'id', 'display_name');
        populate(selFlavourGrade, masterData.flavours, 'id', 'display_name');
        populate(selLineGrade, masterData.lines, 'id', 'line');
    }

    /**
     * Attaches input event listeners to all form fields to trigger checks automatically.
     */
    function setupEventListeners() {
        const expiryInputs = [selFlavourExpiry, inpProdDateExpiry];
        const gradeInputs = [selFlavourGrade, inpProdDateGrade, inpBatchGrade, selLineGrade, inpTimeGrade];

        const createHandler = (inputs, checkFunction) => () => {
            const allFilled = inputs.every(input => input.value.trim() !== '');
            if (allFilled) {
                checkFunction();
            }
        };

        expiryInputs.forEach(input => {
            // Note: Tom Select requires listening to its 'change' event.
            const tomselect = input.tomselect;
            if (tomselect) {
                tomselect.on('change', createHandler(expiryInputs, handleCheckExpiry));
            } else {
                 input.addEventListener('input', createHandler(expiryInputs, handleCheckExpiry));
            }
        });

        gradeInputs.forEach(input => {
            const tomselect = input.tomselect;
            if (tomselect) {
                tomselect.on('change', createHandler(gradeInputs, handleCheckGrade));
            } else {
                 input.addEventListener('input', createHandler(gradeInputs, handleCheckGrade));
            }
        });
    }


    // --- EVENT HANDLERS ---
    async function handleCheckExpiry() {
        if (isCheckingExpiry) return;

        const flavourId = selFlavourExpiry.value;
        const prodDate = inpProdDateExpiry.value;

        expiryResult.className = 'alert alert-info';
        expiryResult.innerHTML = 'Calculating...';
        isCheckingExpiry = true;

        try {
            const flavour = masterData.flavours.find(f => f.id == flavourId);
            const bb = window.SUQCD_EXPIRY.computeBestBeforeDate(flavour, prodDate);
            expiryResult.className = 'alert alert-success';
            expiryResult.innerHTML = `<strong>Best Before Date:</strong> ${bb}`;
        } catch (error) {
            expiryResult.className = 'alert alert-danger';
            expiryResult.innerHTML = `<strong>Error:</strong> ${error.message}`;
        } finally {
            isCheckingExpiry = false;
        }
    }

    async function handleCheckGrade() {
        if (isCheckingGrade) return;

        gradeResult.className = 'alert alert-info';
        gradeResult.innerHTML = 'Searching...';
        isCheckingGrade = true;

        try {
            const rawTime = inpTimeGrade.value;
            const timeWithSeconds = rawTime && rawTime.length === 5 ? `${rawTime}:00` : rawTime;
            const params = new URLSearchParams({
                flavour_id: String(parseInt(selFlavourGrade.value)),
                batch_number: inpBatchGrade.value.toUpperCase(),
                date: inpProdDateGrade.value,
                time: timeWithSeconds,
            });
            const result = await fetchFromAPI(`${API_ENDPOINTS.checkGrade}?${params.toString()}`);

            const gradeObj = result && result.grade ? result.grade : null;
            gradeResult.className = 'alert alert-success';
            if (gradeObj) {
                gradeResult.innerHTML = `<strong>Production Grade:</strong> ${gradeObj.name} (${gradeObj.grade})`;
            } else {
                gradeResult.innerHTML = `<strong>No grade found</strong>`;
            }
        } catch (error) {
            gradeResult.className = 'alert alert-danger';
            gradeResult.innerHTML = `<strong>Error:</strong> ${error.message}`;
        } finally {
            isCheckingGrade = false;
        }
    }

    initializeApp();

})();