(function() {
    // --- API and Local Storage Configuration ---
    const BASE_API_URL = '';
    const API_ENDPOINTS = {
        grades: `${BASE_API_URL}/api/trace/grades/`,
        lines: `${BASE_API_URL}/api/trace/lines/`,
        truckTypes: `${BASE_API_URL}/api/trace/truck-types/`,
        flavours: `${BASE_API_URL}/api/trace/flavours/`,
        shipments: `${BASE_API_URL}/api/trace/shipments/`,
        checkGrade: `${BASE_API_URL}/api/trace/check-grade/`,
        checkExpiry: `${BASE_API_URL}/api/trace/check-expiry/`,
    };
    const DRAFT_STORAGE_KEY = 'suqcd_shipments_v1';

    function toHHMMSS(time) {
        if (!time) return time;
        return time.length === 5 ? `${time}:00` : time;
    }

    // --- Global State ---
    let drafts = [];
    let activeShipment = { id: null, isDraft: true };
    let masterData = { grades: [], lines: [], truckTypes: [], flavours: [] };

    // --- DOM Element References ---
    // Views
    const overviewContainer = document.getElementById('overviewContainer');
    const editorContainer = document.getElementById('editorContainer');
    
    // Drafts View
    const shipmentCardListContainer = document.getElementById('shipmentCardListContainer');
    const noShipmentsMessage = document.getElementById('noShipmentsMessage');
    
    // Recorded View
    const recordedShipmentCardListContainer = document.getElementById('recordedShipmentCardListContainer');
    const noRecordedShipmentsMessage = document.getElementById('noRecordedShipmentsMessage');
    const recordedPagination = document.getElementById('recordedPagination');
    const prevPageItem = document.getElementById('prevPageItem');
    const nextPageItem = document.getElementById('nextPageItem');

    // Offcanvas (vanilla)
    const shipmentOffcanvasList = document.getElementById('shipmentOffcanvasList');
    const offcanvasShipmentsEl = document.getElementById('offcanvasShipments');
    const toggleOffcanvasBtn = document.getElementById('toggleOffcanvasShipments');
    const closeOffcanvasBtn = document.getElementById('closeOffcanvasShipments');
    
    // Buttons
    const btnNewShipmentOverview = document.getElementById('btnNewShipmentOverview');
    const btnNewShipmentOffcanvas = document.getElementById('btnNewShipmentOffcanvas');
    const btnAddPallet = document.getElementById('btnAddPallet');
    const btnSubmitShipment = document.getElementById('btnSubmitShipment');
    const btnDeleteShipment = document.getElementById('btnDeleteShipment');
    const btnReturnToOverview = document.getElementById('btnReturnToOverview');
    const btnGenerateRemarks = document.getElementById('btnGenerateRemarks');
    
    // Editor Form Fields
    const shipmentEditorTitle = document.getElementById('shipmentEditorTitle');
    const inpLoadingDate = document.getElementById('inpLoadingDate');
    const inpDealer = document.getElementById('inpDealer');
    const inpState = document.getElementById('inpState');
    const inpTruck = document.getElementById('inpTruck');
    const inpDest  = document.getElementById('inpDest');
    const selTruckType = document.getElementById('selTruckType');
    const inpPalletQty = document.getElementById('inpPalletQty'); // Corrected ID
    const selShipmentGrade = document.getElementById('selShipmentGrade');
    const inpRemarks = document.getElementById('inpRemarks');
    const remarksApiStatus = document.getElementById('remarksApiStatus');
    const palletContainer = document.getElementById('palletContainer');

    // Templates
    const palletTpl = document.getElementById('palletTpl').content;
    const shipmentCardTpl = document.getElementById('shipmentCardTpl').content;

    // --- Helper functions for Drafts ---
    const loadDrafts = () => JSON.parse(localStorage.getItem(DRAFT_STORAGE_KEY) || '[]');
    const saveDrafts = () => localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(drafts));
    const findActiveDraft = () => drafts.find(s => s.tempId === activeShipment.id);

    // --- UI VIEW and STATE MANAGEMENT ---
    
    function showOverviewView() {
        editorContainer.classList.add('hidden');
        overviewContainer.classList.remove('hidden');
        activeShipment = { id: null, isDraft: true };
        renderDraftsList();
        renderOffcanvasList(); 
        document.documentElement.scrollTop = 0;
    }

    async function showEditorView(shipmentId, isDraft = true) {
        activeShipment = { id: shipmentId, isDraft: isDraft };
        overviewContainer.classList.add('hidden');
        editorContainer.classList.remove('hidden');
        document.documentElement.scrollTop = 0;
        
        let shipmentData;
        try {
            if (isDraft) {
                shipmentData = drafts.find(s => s.tempId === shipmentId);
            } else {
                shipmentData = await fetchFromAPI(`${API_ENDPOINTS.shipments}${shipmentId}/`);
            }
            if (!shipmentData) throw new Error("Shipment data could not be found.");
            
            populateEditor(shipmentData, isDraft);
            renderOffcanvasList(); // Keep offcanvas updated
            
        } catch (err) {
            showGlobalApiError(`Failed to load shipment: ${err.message}`);
            showOverviewView();
        }
    }

    // --- RENDERING FUNCTIONS ---

    function renderDraftsList() {
        shipmentCardListContainer.innerHTML = '';
        noShipmentsMessage.classList.toggle('hidden', drafts.length > 0);
        shipmentCardListContainer.classList.toggle('hidden', drafts.length === 0);

        drafts.forEach(s => {
            const cardNode = createShipmentCard(s, true); // True for isDraft
            shipmentCardListContainer.appendChild(cardNode);
        });
    }

    async function fetchAndRenderRecordedShipments(url = null) {
        const fetchUrl = url || API_ENDPOINTS.shipments;
        recordedShipmentCardListContainer.innerHTML = `<div class="loading-spinner text-primary" role="status" aria-label="Loading"></div>`;
        
        try {
            const data = await fetchFromAPI(fetchUrl);
            recordedShipmentCardListContainer.innerHTML = '';
            
            const records = data.results || [];
            noRecordedShipmentsMessage.classList.toggle('hidden', records.length > 0);
            recordedShipmentCardListContainer.classList.toggle('hidden', records.length === 0);

            records.forEach(record => {
                const cardNode = createShipmentCard(record, false); // False for isDraft
                recordedShipmentCardListContainer.appendChild(cardNode);
            });
            
            // Handle pagination
            recordedPagination.classList.toggle('hidden', !data.previous && !data.next);
            prevPageItem.dataset.url = data.previous || '';
            prevPageItem.classList.toggle('disabled', !data.previous);
            nextPageItem.dataset.url = data.next || '';
            nextPageItem.classList.toggle('disabled', !data.next);

        } catch (error) {
            recordedShipmentCardListContainer.innerHTML = `<p class="text-danger">Failed to load recorded shipments.</p>`;
        }
    }

    function createShipmentCard(shipmentData, isDraft) {
        const card = shipmentCardTpl.cloneNode(true);
        const cardHeader = card.querySelector('.card-header');
        const collapseTarget = card.querySelector('.collapse');
        const btnModify = card.querySelector('.btn-modify');
        const btnDeleteDraft = card.querySelector('.btn-delete-draft');

        // Determine correct data structure (draft vs. API response)
        const id = isDraft ? shipmentData.tempId : shipmentData.id;
        const metadata = isDraft ? shipmentData.metadata : shipmentData;
        const truckNumber = isDraft ? metadata.truckNumber : metadata.truck_number;
        const createdDate = isDraft ? metadata.createdDate : metadata.created_at;
        const destination = metadata.destination || 'N/A';
        const type = isDraft ? masterData.truckTypes.find(t => t.id == metadata.truckTypeId) : metadata.type;
        const grade = isDraft ? masterData.grades.find(g => g.id == metadata.shipmentGradeId) : metadata.grade;
        
        const collapseId = `collapse-${id}`;
        cardHeader.setAttribute('data-bs-target', `#${collapseId}`);
        collapseTarget.id = collapseId;

        card.querySelector('.truck-number').textContent = truckNumber || (isDraft ? '(New Draft)' : 'N/A');
        card.querySelector('.shipment-date').textContent = new Date(createdDate).toLocaleDateString();
        card.querySelector('.dest').textContent = destination;
        card.querySelector('.type').textContent = type ? type.type : 'N/A';
        card.querySelector('.grade-symbol').textContent = grade ? grade.grade : 'N/A';
        card.querySelector('.remarks').textContent = metadata.remarks || 'No remarks.';
        
        btnModify.onclick = (e) => { 
            e.stopPropagation();
            showEditorView(id, isDraft); 
        };

        if (isDraft) {
            btnDeleteDraft.onclick = (e) => {
                e.stopPropagation();
                if (confirm(`Delete draft: ${truckNumber || '(New Draft)'}?`)) {
                    drafts = drafts.filter(ship => ship.tempId !== id);
                    saveDrafts();
                    if (activeShipment.id === id) showOverviewView();
                    else {
                        renderDraftsList();
                        renderOffcanvasList();
                    }
                }
            };
        } else {
            // For recorded shipments, "Delete" button has no function, so we hide it.
            btnDeleteDraft.classList.add('hidden');
        }
        
        return card;
    }

    function renderOffcanvasList() {
        shipmentOffcanvasList.innerHTML = '';
        noShipmentsMessage.classList.toggle('hidden', drafts.length > 0);

        if (drafts.length === 0) {
            const li = document.createElement('li');
            li.className = 'list-group-item text-muted';
            li.textContent = 'No drafts available.';
            shipmentOffcanvasList.appendChild(li);
            return;
        }

        drafts.forEach(s => {
            const li = document.createElement('li');
            li.className = 'list-group-item list-group-item-action';
            li.dataset.id = s.tempId;
            li.innerHTML = `
                <div class="d-flex w-100 justify-content-between">
                    <h6 class="mb-1">${s.metadata.truckNumber || '(New Draft)'}</h6>
                    <small>${new Date(s.metadata.modifiedDate).toLocaleDateString()}</small>
                </div>
                <p class="mb-1 text-muted small">${s.metadata.destination || 'No destination'}</p>
            `;
            if (s.tempId === activeShipment.id && activeShipment.isDraft) {
                li.classList.add('active');
            }
            li.onclick = () => {
                showEditorView(s.tempId, true);
                if (offcanvasShipmentsEl) {
                    offcanvasShipmentsEl.classList.add('-translate-x-full');
                    setTimeout(() => offcanvasShipmentsEl.classList.add('hidden'), 200);
                }
            };
            shipmentOffcanvasList.appendChild(li);
        });
    }

    // --- EDITOR AND PALLET LOGIC ---

    function populateEditor(shipmentData, isDraft) {
        const metadata = isDraft ? shipmentData.metadata : shipmentData;
        const isEditable = isDraft; // Only drafts are editable

        // Set Title
        shipmentEditorTitle.textContent = isEditable 
            ? `Edit Draft: ${metadata.truckNumber || '(Untitled)'}`
            : `View Record: ${metadata.truck_number}`;

        // Populate and set disabled state for form fields
        inpTruck.value = isEditable ? metadata.truckNumber : metadata.truck_number;
        inpTruck.disabled = !isEditable;

        inpDest.value = isEditable ? metadata.destination : metadata.destination;
        inpDest.disabled = !isEditable;

        selTruckType.value = isEditable ? metadata.truckTypeId : (metadata.type?.id || '');
        selTruckType.disabled = !isEditable;

        inpPalletQty.value = isEditable ? metadata.palletQty : metadata.pallet_quantity;
        inpPalletQty.disabled = !isEditable;

        selShipmentGrade.value = isEditable ? metadata.shipmentGradeId : (metadata.grade?.id || '');
        selShipmentGrade.disabled = !isEditable;

        inpRemarks.value = isEditable ? metadata.remarks : metadata.remarks;
        inpRemarks.disabled = !isEditable;
        
        // Control button visibility
        btnAddPallet.classList.toggle('hidden', !isEditable);
        btnSubmitShipment.classList.toggle('hidden', !isEditable);
        btnGenerateRemarks.disabled = !isEditable;
        
        btnDeleteShipment.textContent = isEditable ? 'Delete Draft' : 'Delete Record';
        btnDeleteShipment.onclick = () => handleDeleteShipment(isEditable); // Pass edit state to handler

        // Render pallets
        palletContainer.innerHTML = '';
        const pallets = isEditable ? shipmentData.pallets : (shipmentData.pallets || []); // API might call it `pallets`
        pallets.forEach((pallet, index) => addPalletToDOM(pallet, index, isEditable));
    }
    
    function addPalletToDOM(palletData, index, isEditable) {
        const node = palletTpl.cloneNode(true);
        const card = node.querySelector('.pallet-item-card');
        card.dataset.idx = index;
        node.querySelector('.pallet-number').textContent = `#${index + 1}`;

        // Get references to all form elements in the pallet card
        const selFlavour = node.querySelector('.sel-flavour');
        const inpBatch = node.querySelector('.inp-batch');
        const inpDate  = node.querySelector('.inp-date');
        const selLine  = node.querySelector('.sel-line');
        const inpTime  = node.querySelector('.inp-time');
        const readBBDate = node.querySelector('.readonly-bb');
        const gradeDisplayEl = node.querySelector('.pallet-grade-display');
        const datacodeInfoEl = node.querySelector('.datacode-info');
        const btnDelPallet = node.querySelector('.btn-delete-pallet');
        const btnDupPallet = node.querySelector('.btn-duplicate-pallet');

        populateSelect(selFlavour, masterData.flavours, 'id', 'display_name');
        populateSelect(selLine, masterData.lines, 'id', 'line');

        // Populate with existing data from draft or API response
        selFlavour.value = isEditable ? palletData.flavourId : (palletData.flavour?.id || '');
        inpBatch.value = isEditable ? palletData.batch : (palletData.datecode?.batch || '');
        inpDate.value  = isEditable ? palletData.date : (palletData.datecode?.prod_date || '');
        selLine.value  = isEditable ? palletData.lineId : (palletData.datecode?.line?.id || '');
        inpTime.value  = isEditable ? palletData.time : (palletData.datecode?.prod_time || '');
        readBBDate.value = isEditable ? palletData.bbDate : (palletData.datecode?.bb_date || '');
        gradeDisplayEl.value = isEditable ? palletData.gradeCode : (palletData.grade?.grade || '');

        // Generate and display date code string
        const tempPalletForDisplay = {
            batch: inpBatch.value, date: inpDate.value, lineId: selLine.value, time: inpTime.value
        };
        datacodeInfoEl.textContent = generatePalletDateCodeInfo(tempPalletForDisplay).dateCodeDisplayString;

        // Debounced function to update state and trigger API calls for drafts
        const debouncedUpdate = debounce(async (trigger = {}) => {
            if (!isEditable) return; // Guard against updates for non-drafts
            
            const draft = findActiveDraft();
            if (!draft) return;
            const pData = draft.pallets[index];
            if (!pData) return;

            // Update local draft object
            pData.flavourId = selFlavour.value;
            pData.batch = inpBatch.value.toUpperCase();
            pData.date = inpDate.value;
            pData.lineId = selLine.value;
            pData.time = inpTime.value;

            datacodeInfoEl.textContent = generatePalletDateCodeInfo(pData).dateCodeDisplayString;

            const needsBBDate = trigger.source === 'prodDate' || trigger.source === 'flavourId';
            const needsGrade = ['flavourId', 'batch', 'prodDate', 'lineId', 'prodTime'].includes(trigger.source);

            if (needsBBDate) await fetchAndSetBBDate(pData, card);
            if (needsGrade) await fetchAndSetPalletGrade(pData, card);
            
            saveDrafts(); // Save after every update
        }, 500);

        // Add event listeners ONLY if the pallet is editable (i.e., it's a draft)
        if (isEditable) {
            selFlavour.onchange = () => debouncedUpdate({ source: 'flavourId' });
            inpBatch.oninput = () => debouncedUpdate({ source: 'batch' });
            inpDate.onchange = () => debouncedUpdate({ source: 'prodDate' });
            selLine.onchange = () => debouncedUpdate({ source: 'lineId' });
            inpTime.onchange = () => debouncedUpdate({ source: 'prodTime' });

            btnDelPallet.onclick = () => {
                const draft = findActiveDraft();
                if (draft && confirm('Remove this pallet?')) {
                    draft.pallets.splice(index, 1);
                    saveDrafts();
                    populateEditor(draft, true); // Re-render editor
                }
            };

            btnDupPallet.onclick = () => {
                const draft = findActiveDraft();
                if (draft) {
                    const originalPallet = JSON.parse(JSON.stringify(draft.pallets[index]));
                    originalPallet.bbDate = '';
                    originalPallet.gradeId = null;
                    originalPallet.gradeCode = null;
                    draft.pallets.splice(index + 1, 0, originalPallet);
                    saveDrafts();
                    populateEditor(draft, true); // Re-render editor
                }
            };
            
            (async () => {
                const draft = findActiveDraft();
                if (!draft) return;
                const pData = draft.pallets[index];
                if (pData) {
                    await fetchAndSetBBDate(pData, card);
                    await fetchAndSetPalletGrade(pData, card);
                    saveDrafts();
                }
            })();

        } else {
            // If not editable, disable all controls
            [selFlavour, inpBatch, inpDate, selLine, inpTime, btnDelPallet, btnDupPallet].forEach(el => el.disabled = true);
        }

        palletContainer.appendChild(node);
    }
    
    // --- EVENT HANDLERS & ACTIONS ---
    
    function handleNewShipment() {
        const newId = 'draft_' + Date.now();
        const now = new Date().toISOString();
        const newDraft = {
            tempId: newId,
            serverId: null,
            metadata: {
                createdDate: now, modifiedDate: now, loadingDate: '', dealer: '', state: '', truckNumber: '', palletQty: '', 
                shipmentGradeId: '', destination: '', truckTypeId: '', remarks: ''
            },
            pallets: []
        };
        drafts.push(newDraft);
        saveDrafts();
        showEditorView(newId, true);
        if (offcanvasShipmentsEl) {
            offcanvasShipmentsEl.classList.add('-translate-x-full');
            setTimeout(() => offcanvasShipmentsEl.classList.add('hidden'), 200);
        }
    }
    
    async function handleDeleteShipment(isDraft) {
        if (isDraft) {
            const draft = findActiveDraft();
            if (draft && confirm(`Delete draft for truck "${draft.metadata.truckNumber || '(Untitled)'}"?`)) {
                drafts = drafts.filter(d => d.tempId !== activeShipment.id);
                saveDrafts();
                showGlobalApiSuccess("Draft deleted.");
                showOverviewView();
            }
        } else {
            if (confirm("Permanently delete this shipment from the server? This cannot be undone.")) {
                try {
                    setElementDisabled(btnDeleteShipment, true);
                    await fetchFromAPI(`${API_ENDPOINTS.shipments}${activeShipment.id}/`, { method: 'DELETE' });
                    showGlobalApiSuccess("Shipment deleted from server.");
                    showOverviewView();
                    fetchAndRenderRecordedShipments();
                } catch (error) {
                    // Error is shown by fetchFromAPI
                } finally {
                    setElementDisabled(btnDeleteShipment, false);
                }
            }
        }
    }

    async function handleSubmitShipment() {
        const draft = findActiveDraft();
        if (!draft) {
            showGlobalApiError("No active draft to submit.");
            return;
        }

        const { metadata, pallets } = draft;
        if (!metadata.truckNumber) { showGlobalApiError("Truck Number is required."); inpTruck.focus(); return; }
        
        const pQty = parseInt(metadata.palletQty, 10);
        if (isNaN(pQty) || pQty <= 0) { showGlobalApiError("Pallet Quantity must be a positive number."); inpPalletQty.focus(); return; }
        
        if (pallets.length !== pQty) { showGlobalApiError(`Pallet count (${pallets.length}) mismatches Pallet Qty (${pQty}).`); return; }
        
        for (const [i, p] of pallets.entries()) {
            if (!p.flavourId || !p.batch || !p.date || !p.lineId || !p.time || !p.bbDate || !p.gradeId) {
                showGlobalApiError(`Pallet #${i + 1} has incomplete data. Ensure all fields are filled and grade/BB date are calculated.`);
                return;
            }
        }

        // --- NEWLY IMPLEMENTED: Grade Consistency Check ---
        const shipmentGradeObject = masterData.grades.find(g => g.id == metadata.shipmentGradeId);
        if (shipmentGradeObject && shipmentGradeObject.grade === 'M') {
            for (const [i, p] of pallets.entries()) {
                if (!p.gradeCode || p.gradeCode !== 'M') {
                    showGlobalApiError(`Shipment grade is Metro, but pallet #${i + 1} is not a Metro grade pallet.`);
                    return; // Stop the submission
                }
            }
        }
        
        // --- Construct Payload ---
        const palletsPayload = pallets.map(p => ({
            flavour: parseInt(p.flavourId, 10),
            grade: parseInt(p.gradeId, 10),
            bb_date: p.bbDate,
            batch_number: p.batch,
            prod_date: p.date,
            line: parseInt(p.lineId, 10),
            prod_time: toHHMMSS(p.time)
        }));

        const payload = {
            loading_date: metadata.loadingDate,
            truck_number: metadata.truckNumber,
            dealer: metadata.dealer,
            destination: metadata.destination,
            state: metadata.state,
            truck_type: parseInt(metadata.truckTypeId, 10),
            grade: parseInt(metadata.shipmentGradeId, 10),
            pallet_quantity: pQty,
            remarks: metadata.remarks,
            pallets: palletsPayload
        };
        
        // --- API Call ---
        setElementDisabled(btnSubmitShipment, true);
        remarksApiStatus.innerHTML='Submitting... <div class="loading-spinner"></div>';
        try {
            const submitted = await fetchFromAPI(API_ENDPOINTS.shipments, { method:'POST', body:JSON.stringify(payload) });
            drafts = drafts.filter(d => d.tempId !== activeShipment.id);
            saveDrafts();
            showGlobalApiSuccess(`Shipment "${submitted.truck_number}" submitted!`);
            remarksApiStatus.innerHTML='';
            showOverviewView();
            const recordedTabBtn = document.getElementById('recorded-tab');
            if (recordedTabBtn) recordedTabBtn.click();
        } catch(error) {
            remarksApiStatus.innerHTML=`<span class="text-danger">Submit failed.</span>`;
        } finally {
            setElementDisabled(btnSubmitShipment, false);
        }
    }

    // --- INITIALIZATION ---
    
    function setupEventListeners() {
        btnNewShipmentOverview.onclick = handleNewShipment;
        btnNewShipmentOffcanvas.onclick = handleNewShipment;
        btnReturnToOverview.onclick = showOverviewView;
        btnSubmitShipment.onclick = handleSubmitShipment;

        btnAddPallet.onclick = () => {
            const draft = findActiveDraft();
            if (draft) {
                draft.pallets.push({ flavourId:'', batch:'', date:'', lineId:'', time:'', bbDate:'', gradeId:null, gradeCode:null });
                saveDrafts();
                populateEditor(draft, true); 
            }
        };

        const onMetadataChange = debounce(() => {
            const draft = findActiveDraft();
            if (draft) {
                draft.metadata.loadingDate = inpLoadingDate.value;
                draft.metadata.dealer = inpDealer.value;
                draft.metadata.state = inpState.value;
                draft.metadata.truckNumber = inpTruck.value.toUpperCase();
                draft.metadata.destination = inpDest.value;
                draft.metadata.truckTypeId = selTruckType.value;
                draft.metadata.palletQty = inpPalletQty.value;
                draft.metadata.shipmentGradeId = selShipmentGrade.value;
                draft.metadata.remarks = inpRemarks.value;
                draft.metadata.modifiedDate = new Date().toISOString();
                saveDrafts();
                renderOffcanvasList(); 
                if (draft.metadata.truckNumber) {
                    shipmentEditorTitle.textContent = `Edit Draft: ${draft.metadata.truckNumber}`;
                }
            }
        }, 300);
        
        [inpLoadingDate, inpDealer, inpState, inpTruck, inpDest, selTruckType, inpPalletQty, selShipmentGrade, inpRemarks].forEach(el => {
            el.addEventListener('input', onMetadataChange);
        });

        // Tabs (vanilla)
        const draftsTabBtn = document.getElementById('drafts-tab');
        const recordedTabBtn = document.getElementById('recorded-tab');
        const draftsContent = document.getElementById('drafts-content');
        const recordedContent = document.getElementById('recorded-content');
        const showDrafts = () => { draftsContent.classList.remove('hidden'); recordedContent.classList.add('hidden'); };
        const showRecorded = () => { draftsContent.classList.add('hidden'); recordedContent.classList.remove('hidden'); fetchAndRenderRecordedShipments(); };
        if (draftsTabBtn) draftsTabBtn.addEventListener('click', showDrafts);
        if (recordedTabBtn) recordedTabBtn.addEventListener('click', showRecorded);

        // Offcanvas toggles
        function toggleOffcanvas() {
            if (!offcanvasShipmentsEl) return;
            const isHidden = offcanvasShipmentsEl.classList.contains('hidden');
            offcanvasShipmentsEl.classList.toggle('hidden');
            offcanvasShipmentsEl.classList.toggle('-translate-x-full', !isHidden);
        }
        if (toggleOffcanvasBtn) toggleOffcanvasBtn.addEventListener('click', toggleOffcanvas);
        if (closeOffcanvasBtn) closeOffcanvasBtn.addEventListener('click', toggleOffcanvas);
        
        prevPageItem.addEventListener('click', (e) => { e.preventDefault(); if (!e.currentTarget.classList.contains('disabled')) fetchAndRenderRecordedShipments(e.currentTarget.dataset.url); });
        nextPageItem.addEventListener('click', (e) => { e.preventDefault(); if (!e.currentTarget.classList.contains('disabled')) fetchAndRenderRecordedShipments(e.currentTarget.dataset.url); });

        btnGenerateRemarks.onclick = async () => { /* ...existing logic... */ };
    }

    async function initializeApp() {
        drafts = loadDrafts();
        try {
            setElementDisabled(btnNewShipmentOffcanvas, true);
            setElementDisabled(btnNewShipmentOverview, true);
            const [grades, lines, truckTypes, flavours] = await Promise.all([
                fetchFromAPI(API_ENDPOINTS.grades), fetchFromAPI(API_ENDPOINTS.lines),
                fetchFromAPI(API_ENDPOINTS.truckTypes), fetchFromAPI(API_ENDPOINTS.flavours)
            ]);
            masterData = { 
                grades: grades.results || grades, 
                lines: lines.results || lines, 
                truckTypes: truckTypes.results || truckTypes, 
                flavours: flavours.results || flavours 
            };
            populateSelect(selTruckType, masterData.truckTypes, 'id', 'type');
            populateSelect(selShipmentGrade, masterData.grades, 'id', 'grade');
        } catch (error) {
            showGlobalApiError("Master data load failed. App may be limited.");
        } finally {
            setElementDisabled(btnNewShipmentOffcanvas, false);
            setElementDisabled(btnNewShipmentOverview, false);
        }
        setupEventListeners();
        showOverviewView(); 
    }
    
    // --- UTILITY AND HELPER FUNCTIONS ---

    function generatePalletDateCodeInfo(p) {
        const batch_no = (p.batch || "").toUpperCase();
        const prod_date = p.date || "";
        const lineId = p.lineId || "";
        const lineCode = (lineId && masterData.lines.length > 0 ? masterData.lines.find(l => l.id == lineId)?.line : '').toUpperCase();
        const prod_time = p.time || "";
        const flavourId = p.flavourId || "";
        const isCompleteForApiCheck = !!(prod_date && lineId && prod_time && flavourId && batch_no);
        return {
            datecodeObject: { bb_date: p.bbDate || null, batch: batch_no, prod_date: prod_date, line: lineId, prod_time: prod_time },
            dateCodeDisplayString: `[${formatDateForDateCode(prod_date)},${batch_no},${formatDateForDateCode(prod_date)},${lineCode},${formatTimeForDateCode(prod_time)}]`,
            isCompleteForApiCheck: isCompleteForApiCheck
        };
    }
    function formatDateForDateCode(d) { return d ? (d.split('-')[2] + d.split('-')[1] + d.split('-')[0].substring(2)) : ""; }
    function formatTimeForDateCode(t) { return t ? t.replace(/:/g, "") : ""; }

    async function fetchAndSetBBDate(palletData, palletCardNode) {
        const el = palletCardNode.querySelector('.readonly-bb');
        if (!palletData.flavourId || !palletData.date) { el.value = ''; return; }
        try {
            const flavour = masterData.flavours.find(f => f.id == palletData.flavourId);
            const bb = window.SUQCD_EXPIRY.computeBestBeforeDate(flavour, palletData.date);
            palletData.bbDate = bb;
            el.value = bb || 'N/A';
        } catch (error) { palletData.bbDate = ''; el.value = 'Error'; }
    }

    async function fetchAndSetPalletGrade(palletData, palletCardNode) {
        const el = palletCardNode.querySelector('.pallet-grade-display');
        const { datecodeObject, isCompleteForApiCheck } = generatePalletDateCodeInfo(palletData);
        palletData.gradeId = null; palletData.gradeCode = null;
        el.value = ''; el.placeholder = '—';
        if (!isCompleteForApiCheck) return;
        el.placeholder = "Checking...";
        try {
            const hhmm = datecodeObject.prod_time || '';
            const time = hhmm && hhmm.length === 5 ? `${hhmm}:00` : hhmm; // ensure HH:MM:SS
            const params = new URLSearchParams({
                flavour_id: String(parseInt(palletData.flavourId)),
                batch_number: datecodeObject.batch,
                date: datecodeObject.prod_date,
                time: time
            });
            const res = await fetchFromAPI(`${API_ENDPOINTS.checkGrade}?${params.toString()}`, { suppressGlobalError: true });
            const gradeObj = res && res.grade ? res.grade : null;
            if (gradeObj) {
                palletData.gradeId = gradeObj.id;
                palletData.gradeCode = gradeObj.grade;
                el.value = gradeObj.grade;
            } else { el.value = 'N/A'; }
        } catch (error) {
            if (error.status === 404) {
                // Set to No Data grade
                palletData.gradeId = 3;
                palletData.gradeCode = 'N';
                el.value = 'N';
                el.placeholder = 'No Data';
            } else {
                el.value = 'Error'; el.placeholder = 'Error';
            }
        }
    }

    function populateSelect(el, items, valueField = 'id', textField = 'name') {
        el.innerHTML = '<option value="" disabled selected>-- Select --</option>';
        if (!items) return; 
    
        items.forEach(i => {
            const opt = document.createElement('option');
            opt.value = i[valueField];
            opt.textContent = i[textField]; 
            el.appendChild(opt);
        });
    }
    function setElementDisabled(el, disabled) {
        if (el) { el.disabled = disabled; el.classList.toggle('opacity-50', disabled); }
    }
    
    // Assuming debounce and other global utilities are defined elsewhere, e.g., in a utils.js file
    function debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    };


    document.addEventListener('DOMContentLoaded', initializeApp);
})();
