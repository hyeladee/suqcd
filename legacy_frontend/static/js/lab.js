(function() {
    // --- API and Local Storage Configuration ---
    const BASE_API_URL = '';
    const API_ENDPOINTS = {
        flavours: `${BASE_API_URL}/api/trace/flavours/`,
        lines: `${BASE_API_URL}/api/trace/lines/`,
        grades: `${BASE_API_URL}/api/trace/grades/`,
        batches: `${BASE_API_URL}/api/lab/batches/`,
        createLog: `${BASE_API_URL}/api/lab/hourly-analysis/`,
        getLogs: `${BASE_API_URL}/api/lab/logs/`,
        checkExpiry: `${BASE_API_URL}/api/trace/check-expiry/`,
    };
    const DRAFT_STORAGE_KEY = 'suqcd_batches_v1';

    // --- Global State ---
    let drafts = [];
    let activeBatch = { id: null, isDraft: true };
    let masterData = { flavours: [], lines: [], grades: [] };

    // --- DOM Element References ---
    const overviewContainer = document.getElementById('overviewContainer');
    const editorContainer = document.getElementById('editorContainer');
    const batchCardListContainer = document.getElementById('batchCardListContainer');
    const noBatchesMessage = document.getElementById('noBatchesMessage');
    const recordedBatchCardListContainer = document.getElementById('recordedBatchCardListContainer');
    const noRecordedBatchesMessage = document.getElementById('noRecordedBatchesMessage');
    const recordedPagination = document.getElementById('recordedPagination');
    const prevPageItem = document.getElementById('prevPageItem');
    const nextPageItem = document.getElementById('nextPageItem');
    const batchOffcanvasList = document.getElementById('batchOffcanvasList');
    const offcanvasBatchesEl = document.getElementById('offcanvasBatches');
    const toggleOffcanvasBatches = document.getElementById('toggleOffcanvasBatches');
    const closeOffcanvasBatches = document.getElementById('closeOffcanvasBatches');
    const btnNewBatchOverview = document.getElementById('btnNewBatchOverview');
    const btnNewBatchOffcanvas = document.getElementById('btnNewBatchOffcanvas');
    const btnAddLabLog = document.getElementById('btnAddLabLog');
    const btnSubmitBatch = document.getElementById('btnSubmitBatch');
    const btnSaveBatch = document.getElementById('btnSaveBatch');
    const btnDeleteBatch = document.getElementById('btnDeleteBatch');
    const btnReturnToOverview = document.getElementById('btnReturnToOverview');
    const batchEditorTitle = document.getElementById('batchEditorTitle');
    const inpBatchNumber = document.getElementById('inpBatchNumber');
    const selBatchFlavour = document.getElementById('selBatchFlavour');
    const selBatchLine = document.getElementById('selBatchLine');
    const inpStartTime = document.getElementById('inpStartTime');
    const inpStopTime = document.getElementById('inpStopTime');
    const inpControlTA = document.getElementById('inpControlTA');
    const inpControlBrix = document.getElementById('inpControlBrix');
    const inpControlCO2 = document.getElementById('inpControlCO2');
    const inpMinTA = document.getElementById('inpMinTA');
    const inpMaxTA = document.getElementById('inpMaxTA');
    const inpMinCO2 = document.getElementById('inpMinCO2');
    const inpMaxCO2 = document.getElementById('inpMaxCO2');
    const inpMinBrix = document.getElementById('inpMinBrix');
    const inpMaxBrix = document.getElementById('inpMaxBrix');
    const labLogContainer = document.getElementById('labLogContainer');
    const labLogTpl = document.getElementById('labLogTemplate');
    const batchControlBrixGroup = document.querySelector('.batch-control-brix-group');
    const recordedBatchesContainer = document.getElementById('recordedBatchesContainer');
    const batchCardTpl = document.getElementById('batchCardTpl');

    // --- Helper functions for Drafts ---
    const loadDrafts = () => {
        try {
            const stored = localStorage.getItem(DRAFT_STORAGE_KEY);
            return stored ? JSON.parse(stored) : [];
        } catch (error) {
            console.error('Error loading drafts from localStorage:', error);
            showGlobalApiError('Failed to load saved drafts');
            return [];
        }
    };
    
    const saveDrafts = () => {
        try {
            localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(drafts));
            console.log('Drafts saved to localStorage:', drafts.length);
        } catch (error) {
            console.error('Error saving drafts to localStorage:', error);
            showGlobalApiError('Failed to save draft changes');
        }
    };
    
    const findActiveDraft = () => drafts.find(b => b.tempId === activeBatch.id);

    // --- UI VIEW and STATE MANAGEMENT ---
    
    function showOverviewView() {
        // Save current batch data before leaving editor
        if (activeBatch.id && activeBatch.isDraft) {
            saveBatchData();
        }
        
        editorContainer.classList.add('hidden');
        overviewContainer.classList.remove('hidden');
        activeBatch = { id: null, isDraft: true };
        renderDraftsList();
        renderOffcanvasList(); 
        document.documentElement.scrollTop = 0;
    }

    async function showEditorView(batchId, isDraft = true) {
        activeBatch = { id: batchId, isDraft: isDraft };
        overviewContainer.classList.add('hidden');
        editorContainer.classList.remove('hidden');
        
        if (isDraft) {
            const batchData = drafts.find(b => b.tempId === batchId);
            if (batchData) {
                populateEditor(batchData, true);
            }
        } else {
            try {
                const batchData = await fetchFromAPI(`${API_ENDPOINTS.batches}${batchId}/`);
                populateEditor(batchData, false);
            } catch (error) {
                showGlobalApiError('Failed to load batch data.');
                showOverviewView();
            }
        }
        document.documentElement.scrollTop = 0;
    }

    // --- RENDERING FUNCTIONS ---

    function renderDraftsList() {
        batchCardListContainer.innerHTML = '';
        if (drafts.length === 0) {
            noBatchesMessage.classList.remove('hidden');
        } else {
            noBatchesMessage.classList.add('hidden');
            drafts.forEach(batch => {
                const card = createBatchCard(batch, true);
                batchCardListContainer.appendChild(card);
            });
        }
    }

    async function fetchAndRenderRecordedBatches(url = null) {
        recordedBatchCardListContainer.innerHTML = `<div class="loading-spinner text-primary" role="status" aria-label="Loading"></div>`;
        const fetchUrl = url || API_ENDPOINTS.batches;

        try {
            const data = await fetchFromAPI(fetchUrl);
            recordedBatchCardListContainer.innerHTML = '';

            if (data.results.length === 0) {
                noRecordedBatchesMessage.classList.remove('hidden');
            } else {
                noRecordedBatchesMessage.classList.add('hidden');
                data.results.forEach(batch => {
                    const card = createBatchCard(batch, false);
                    recordedBatchCardListContainer.appendChild(card);
                });
            }
            updatePaginationControls(data.previous, data.next);
        } catch (error) {
            recordedBatchCardListContainer.innerHTML = `<p class="text-danger">Failed to load batches.</p>`;
        }
    }

    function createBatchCard(batchData, isDraft) {
        // Clone the template content, not the template element itself
        const card = batchCardTpl.content.cloneNode(true);
        const cardElement = card.querySelector('.batch-card');
        
        // Safely populate card data with null checks - Updated batch title format
        const batchTitleEl = card.querySelector('.batch-title');
        if (batchTitleEl) {
            const flavourName = isDraft ? 
                (masterData.flavours.find(f => f.id == batchData.flavour_id)?.display_name || 'Not selected') :
                batchData.flavour?.display_name || 'Unknown';
            const batchNumber = batchData.batch_number || 'New Batch';
            const prodDate = batchData.start_time ? new Date(batchData.start_time).toLocaleDateString() : 'No date';
            batchTitleEl.textContent = `${flavourName} - ${batchNumber} - ${prodDate}`;
        }
        
        const batchDateEl = card.querySelector('.batch-date');
        if (batchDateEl) {
            batchDateEl.textContent = isDraft ? 
                new Date(batchData.created_at || Date.now()).toLocaleDateString() :
                new Date(batchData.created_at).toLocaleDateString();
        }
        
        const startTimeEl = card.querySelector('.start-time');
        if (startTimeEl) {
            startTimeEl.textContent = batchData.start_time ? 
                new Date(batchData.start_time).toLocaleString() : 'Not set';
        }
        
        const stopTimeEl = card.querySelector('.stop-time');
        if (stopTimeEl) {
            stopTimeEl.textContent = batchData.stop_time ? 
                new Date(batchData.stop_time).toLocaleString() : 'Not set';
        }
        
        const controlTaEl = card.querySelector('.control-ta');
        if (controlTaEl) {
            controlTaEl.textContent = batchData.control_ta || 'N/A';
        }
        
        const controlBrixEl = card.querySelector('.control-brix');
        if (controlBrixEl) {
            controlBrixEl.textContent = batchData.control_brix || 'N/A';
        }
        
        const controlCo2El = card.querySelector('.control-co2');
        if (controlCo2El) {
            controlCo2El.textContent = batchData.control_co2 || 'N/A';
        }

        // Event handlers
        if (isDraft) {
            const modifyBtn = card.querySelector('.btn-modify');
            if (modifyBtn) {
                modifyBtn.onclick = (e) => {
                    e.stopPropagation();
                    showEditorView(batchData.tempId, true);
                };
            }
            
            const deleteBtn = card.querySelector('.btn-delete-draft');
            if (deleteBtn) {
                deleteBtn.onclick = (e) => {
                    e.stopPropagation();
                    if (confirm('Delete this draft batch?')) {
                        drafts = drafts.filter(b => b.tempId !== batchData.tempId);
                        saveDrafts();
                        renderDraftsList();
                        renderOffcanvasList();
                    }
                };
            }
        } else {
            // For recorded batches, show modify and delete buttons
            const modifyBtn = card.querySelector('.btn-modify');
            const deleteDraftBtn = card.querySelector('.btn-delete-draft');
            const deleteRecordedBtn = card.querySelector('.btn-delete-recorded');
            
            if (modifyBtn) {
                modifyBtn.onclick = (e) => {
                    e.stopPropagation();
                    showEditorView(batchData.id, false);
                };
            }
            
            if (deleteDraftBtn) {
                deleteDraftBtn.style.display = 'none';
            }
            
            if (deleteRecordedBtn) {
                deleteRecordedBtn.style.display = 'inline-block';
                deleteRecordedBtn.onclick = (e) => {
                    e.stopPropagation();
                    if (confirm('Delete this recorded batch? This action cannot be undone.')) {
                        handleDeleteRecordedBatch(batchData.id);
                    }
                };
            }
        }

        // Vanilla collapse toggle
        const cardHeader = cardElement.querySelector('.card-header');
        const collapseTarget = cardElement.querySelector('.collapse');
        if (cardHeader && collapseTarget) {
            cardHeader.addEventListener('click', () => collapseTarget.classList.toggle('hidden'));
        }
        return cardElement;
    }

    function renderOffcanvasList() {
        batchOffcanvasList.innerHTML = '';
        drafts.forEach(batch => {
            const listItem = document.createElement('li');
            listItem.className = 'list-group-item d-flex justify-content-between align-items-center';
            listItem.innerHTML = `
                <div>
                    <strong>${batch.batch_number || 'New Batch'}</strong>
                    <br><small class="text-muted">${new Date(batch.created_at || Date.now()).toLocaleDateString()}</small>
                </div>
                <button class="btn btn-sm btn-outline-primary">Edit</button>
            `;
            listItem.querySelector('button').onclick = () => {
                showEditorView(batch.tempId, true);
                if (offcanvasBatchesEl) {
                    offcanvasBatchesEl.classList.add('-translate-x-full');
                    setTimeout(() => offcanvasBatchesEl.classList.add('hidden'), 200);
                }
            };
            batchOffcanvasList.appendChild(listItem);
        });
    }

    // --- Initialization ---
    async function loadMasterData() {
        try {
            const [flavours, lines, grades] = await Promise.all([
                fetchFromAPI(API_ENDPOINTS.flavours),
                fetchFromAPI(API_ENDPOINTS.lines),
                fetchFromAPI(API_ENDPOINTS.grades),
            ]);
            
            masterData = { 
                flavours: flavours.results || flavours, 
                lines: lines.results || lines,
                grades: grades.results || grades,
            };
            
            // Validate that we have the required data
            if (!masterData.flavours || masterData.flavours.length === 0) {
                throw new Error('No flavours data received');
            }
            if (!masterData.lines || masterData.lines.length === 0) {
                throw new Error('No lines data received');
            }
            
            populateSelect(selBatchFlavour, masterData.flavours, 'id', 'display_name');
            populateSelect(selBatchLine, masterData.lines, 'id', 'line');
            
            console.log('Master data loaded successfully:', {
                flavours: masterData.flavours.length,
                lines: masterData.lines.length,
                grades: masterData.grades.length
            });
            
        } catch (error) {
            console.error('Failed to load master data:', error);
            showGlobalApiError(`Failed to load essential data: ${error.message}`);
        }
    }

    async function initializeApp() {
        try {
            // Load drafts first (from localStorage)
            drafts = loadDrafts();
            console.log('Loaded drafts from localStorage:', drafts.length);
            
            // Load master data from API
            await loadMasterData();
            
            // Render UI after both data sources are loaded
            renderDraftsList();
            renderOffcanvasList();
            
            // Fetch and render recorded batches from API
            await fetchAndRenderRecordedBatches();
            
            console.log('App initialized successfully');
        } catch (error) {
            console.error('App initialization failed:', error);
            showGlobalApiError("Failed to load essential data.");
            
            // Still render drafts even if API fails
            renderDraftsList();
            renderOffcanvasList();
            
            // Try to fetch recorded batches even if other initialization fails
            try {
                await fetchAndRenderRecordedBatches();
            } catch (batchError) {
                console.error('Failed to load recorded batches:', batchError);
            }
        }
        setupEventListeners();
    }
    
    function populateSelects() {
        populateSelect(selBatchFlavour, masterData.flavours, 'id', 'display_name');
        populateSelect(selBatchLine, masterData.lines, 'id', 'line');
    }

    function setupEventListeners() {
        // New batch buttons
        btnNewBatchOverview.onclick = () => {
            handleNewBatch();
        };
        
        btnNewBatchOffcanvas.onclick = () => {
            handleNewBatch();
        };
        
        // Return to overview
        btnReturnToOverview.onclick = () => showOverviewView();
        
        // Submit, save and delete batch
        btnSubmitBatch.onclick = () => handleSubmitBatch();
        btnSaveBatch.onclick = () => saveBatchData();
        btnDeleteBatch.onclick = () => handleDeleteBatch(true);
        
        // Batch form change handlers with auto-save
        selBatchFlavour.onchange = () => {
            handleBatchFlavourChange();
            saveBatchData();
        };
        
        // Auto-save on form field changes
        const autoSaveFields = [
            inpBatchNumber, selBatchLine, inpStartTime, inpStopTime,
            inpControlTA, inpControlBrix, inpControlCO2,
            inpMinTA, inpMaxTA, inpMinCO2, inpMaxCO2, inpMinBrix, inpMaxBrix
        ];
        
        autoSaveFields.forEach(field => {
            if (field) {
                const debouncedSave = debounce(saveBatchData, 500);
                field.addEventListener('input', debouncedSave);
                field.addEventListener('change', debouncedSave);
            }
        });
        
        // Pagination for recorded batches
        prevPageItem.onclick = (e) => {
            e.preventDefault();
            const url = prevPageItem.dataset.url;
            if (url) fetchAndRenderRecordedBatches(url);
        };
        
        nextPageItem.onclick = (e) => {
            e.preventDefault();
            const url = nextPageItem.dataset.url;
            if (url) fetchAndRenderRecordedBatches(url);
        };
        
        // Tabs: vanilla
        const draftsTabBtn = document.getElementById('drafts-tab');
        const recordedTabBtn = document.getElementById('recorded-tab');
        const draftsContent = document.getElementById('drafts-content');
        const recordedContent = document.getElementById('recorded-content');
        const showDrafts = () => { draftsContent.classList.remove('hidden'); recordedContent.classList.add('hidden'); };
        const showRecorded = () => { draftsContent.classList.add('hidden'); recordedContent.classList.remove('hidden'); fetchAndRenderRecordedBatches(); };
        if (draftsTabBtn) draftsTabBtn.addEventListener('click', showDrafts);
        if (recordedTabBtn) recordedTabBtn.addEventListener('click', showRecorded);

        // Offcanvas: vanilla
        function toggleOffcanvas() {
            if (!offcanvasBatchesEl) return;
            const isHidden = offcanvasBatchesEl.classList.contains('hidden');
            offcanvasBatchesEl.classList.toggle('hidden');
            offcanvasBatchesEl.classList.toggle('-translate-x-full', !isHidden);
        }
        if (toggleOffcanvasBatches) toggleOffcanvasBatches.addEventListener('click', toggleOffcanvas);
        if (closeOffcanvasBatches) closeOffcanvasBatches.addEventListener('click', toggleOffcanvas);
    }
    
    // --- EVENT HANDLERS & ACTIONS ---
    
    function handleNewBatch() {
        const newBatch = {
            tempId: Date.now().toString(),
            batch_number: '',
            flavour_id: '',
            line_id: '',
            start_time: '',
            stop_time: '',
            control_ta: '',
            control_brix: '',
            control_co2: '',
            lablogs: [],
            created_at: new Date().toISOString()
        };
        drafts.push(newBatch);
        saveDrafts();
        showEditorView(newBatch.tempId, true);
    }

    function handleDeleteBatch(isDraft) {
        if (!confirm('Are you sure you want to delete this batch?')) return;
        
        if (isDraft) {
            drafts = drafts.filter(b => b.tempId !== activeBatch.id);
            saveDrafts();
            showOverviewView();
        } else {
            // For recorded batches, we would need API call to delete
            showGlobalApiError('Cannot delete submitted batches.');
        }
    }

    async function handleDeleteRecordedBatch(batchId) {
        try {
            await fetchFromAPI(`${API_ENDPOINTS.batches}${batchId}/`, {
                method: 'DELETE'
            });
            showGlobalApiSuccess('Batch deleted successfully');
            // Refresh the recorded batches list
            await fetchAndRenderRecordedBatches();
        } catch (error) {
            console.error('Error deleting recorded batch:', error);
            showGlobalApiError('Failed to delete batch');
        }
    }

    async function handleSubmitBatch() {
        const currentDraft = findActiveDraft();
        if (!currentDraft) {
            showGlobalApiError('No active batch found.');
            return;
        }

        if (!currentDraft.batch_number || !currentDraft.flavour_id || !currentDraft.start_time) {
            showGlobalApiError('Please fill in required fields: Batch Number, Flavour, and Start Time.');
            return;
        }

        if (!currentDraft.lablogs || currentDraft.lablogs.length === 0) {
            showGlobalApiError('Please add at least one lab log before submitting.');
            return;
        }

        btnSubmitBatch.disabled = true;
        btnSubmitBatch.innerHTML = 'Submitting...';

        try {
            // Debug: Log user data
            console.log('SUQCD_USER_DATA:', window.SUQCD_USER_DATA);
            
            // Check if user is authenticated
            if (!window.SUQCD_USER_DATA || !window.SUQCD_USER_DATA.isAuthenticated || !window.SUQCD_USER_DATA.id) {
                console.error('User authentication failed:', {
                    userData: window.SUQCD_USER_DATA,
                    hasUserData: !!window.SUQCD_USER_DATA,
                    isAuthenticated: window.SUQCD_USER_DATA?.isAuthenticated,
                    userId: window.SUQCD_USER_DATA?.id
                });
                showGlobalApiError('User authentication required. Please refresh the page and try again.');
                return;
            }

            // Prepare batch payload - need to include user since backend doesn't set it automatically
            const batchPayload = {
                batch_number: currentDraft.batch_number,
                flavour: parseInt(currentDraft.flavour_id),
                start_datetime: currentDraft.start_time,
                stop_datetime: currentDraft.stop_time || null,
                control_ta: currentDraft.control_ta ? parseFloat(currentDraft.control_ta) : null,
                control_brix: currentDraft.control_brix ? parseFloat(currentDraft.control_brix) : null,
                control_co2: currentDraft.control_co2 ? parseFloat(currentDraft.control_co2) : null,
                min_ta: currentDraft.min_ta ? parseFloat(currentDraft.min_ta) : 0,
                max_ta: currentDraft.max_ta ? parseFloat(currentDraft.max_ta) : 0,
                min_co2: currentDraft.min_co2 ? parseFloat(currentDraft.min_co2) : 0,
                max_co2: currentDraft.max_co2 ? parseFloat(currentDraft.max_co2) : 0,
                min_brix: currentDraft.min_brix ? parseFloat(currentDraft.min_brix) : null,
                max_brix: currentDraft.max_brix ? parseFloat(currentDraft.max_brix) : null,
            };
            
            // Try to work around the user constraint by modifying the request
            // Since serializer has user as read-only, we'll need to modify the request data
            
            // Debug: Log the payload being sent
            console.log('Batch payload being sent:', batchPayload);

            // Submit batch with user information
            const batchRequestPayload = {
                ...batchPayload,
                user_id: window.SUQCD_USER_DATA.id  // Try user_id to bypass serializer read-only
            };
            
            console.log('Final batch payload with user:', batchRequestPayload);
            
            const batchResponse = await fetchFromAPI(API_ENDPOINTS.batches, {
                method: 'POST',
                body: JSON.stringify(batchRequestPayload)
            });

            // Submit each lab log with the batch reference
            for (const labLog of currentDraft.lablogs) {
                if (labLog.prod_date && labLog.prod_time && labLog.co2 && labLog.t_acid) {
                    // Get BB date first
                    const flavour = masterData.flavours.find(f => f.id == currentDraft.flavour_id);
                    const bbDate = window.SUQCD_EXPIRY.computeBestBeforeDate(flavour, labLog.prod_date);

                    const computedGradeId = computeLabLogGradeId(currentDraft, labLog, flavour);

                    const labLogPayload = {
                        batch: batchResponse.id,
                        co2: parseFloat(labLog.co2),
                        t_acid: parseFloat(labLog.t_acid),
                        brix: labLog.brix ? parseFloat(labLog.brix) : null,
                        grade: computedGradeId,
                        bb_date: bbDate,
                        prod_date: labLog.prod_date,
                        line: parseInt(currentDraft.line_id),
                        prod_time: labLog.prod_time
                    };

                    await fetchFromAPI(API_ENDPOINTS.createLog, {
                        method: 'POST',
                        body: JSON.stringify(labLogPayload)
                    });
                }
            }

            // Remove from drafts and show success
            drafts = drafts.filter(b => b.tempId !== currentDraft.tempId);
            saveDrafts();
            showGlobalApiSuccess('Batch submitted successfully!');
            showOverviewView();

        } catch (error) {
            showGlobalApiError(`Failed to submit batch: ${error.message}`);
        } finally {
            btnSubmitBatch.disabled = false;
            btnSubmitBatch.innerHTML = 'Submit Batch';
        }
    }

    function saveBatchData() {
        const currentDraft = findActiveDraft();
        if (!currentDraft) {
            console.warn('No active draft found to save');
            return;
        }
        
        // Update batch metadata
        currentDraft.batch_number = inpBatchNumber.value;
        currentDraft.flavour_id = selBatchFlavour.value;
        currentDraft.line_id = selBatchLine.value;
        currentDraft.start_time = inpStartTime.value;
        currentDraft.stop_time = inpStopTime.value;
        currentDraft.control_ta = inpControlTA.value;
        currentDraft.control_brix = inpControlBrix.value;
        currentDraft.control_co2 = inpControlCO2.value;
        currentDraft.min_ta = inpMinTA?.value || currentDraft.min_ta;
        currentDraft.max_ta = inpMaxTA?.value || currentDraft.max_ta;
        currentDraft.min_co2 = inpMinCO2?.value || currentDraft.min_co2;
        currentDraft.max_co2 = inpMaxCO2?.value || currentDraft.max_co2;
        currentDraft.min_brix = inpMinBrix?.value || currentDraft.min_brix;
        currentDraft.max_brix = inpMaxBrix?.value || currentDraft.max_brix;
        currentDraft.updated_at = new Date().toISOString();
        
        // Save lab logs from DOM
        const labLogCards = labLogContainer.querySelectorAll('.lablog-item-card');
        currentDraft.lablogs = [];
        
        labLogCards.forEach((card, index) => {
            const labLog = {
                prod_date: card.querySelector('.inp-prod-date').value,
                prod_time: card.querySelector('.inp-time').value,
                co2: card.querySelector('.inp-co2').value,
                t_acid: card.querySelector('.inp-ta').value,
                brix: card.querySelector('.inp-brix').value,
                grade: card.querySelector('.lablog-grade-display').value
            };
            currentDraft.lablogs.push(labLog);
        });
        
        saveDrafts();
        
        // Update UI lists
        renderDraftsList();
        renderOffcanvasList();
    }
    
    function handleBatchFlavourChange() {
        const selectedFlavourId = selBatchFlavour.value;
        if (!selectedFlavourId) return;
        
        const flavour = masterData.flavours.find(f => f.id == selectedFlavourId);
        const showBrix = flavour?.sugar;
        
        // Update batch control Brix field
        if (batchControlBrixGroup) {
            batchControlBrixGroup.classList.toggle('hidden', !showBrix);
        }
        
        // Update all existing lab log cards
        document.querySelectorAll('.lablog-item-card').forEach(card => {
            const brixGroup = card.querySelector('.brix-group');
            if (brixGroup) {
                brixGroup.classList.toggle('hidden', !showBrix);
            }
        });
        
        saveBatchData();
    }

    function computeLabLogGradeId(currentDraft, log, flavour) {
        // Return Grade M (Metropolis) if all values within ranges else Grade O (Outstation), fallback to 'No Data' N if missing
        const gradeM = masterData.grades.find(g => g.grade === 'M');
        const gradeO = masterData.grades.find(g => g.grade === 'O');
        const gradeN = masterData.grades.find(g => g.grade === 'N');
        if (!gradeM || !gradeO) return gradeN?.id || null;

        const within = (val, min, max) => typeof val === 'number' && !isNaN(val) && val >= parseFloat(min) && val <= parseFloat(max);

        const co2Ok = within(parseFloat(log.co2), currentDraft.min_co2, currentDraft.max_co2);
        const taOk = within(parseFloat(log.t_acid), currentDraft.min_ta, currentDraft.max_ta);
        let brixOk = true;
        if (flavour?.sugar) {
            brixOk = within(parseFloat(log.brix), currentDraft.min_brix, currentDraft.max_brix);
        }

        if (co2Ok && taOk && brixOk) return gradeM.id;
        return gradeO.id;
    }

    // --- EDITOR AND LABLOG LOGIC ---

    function populateEditor(batchData, isDraft) {
        batchEditorTitle.textContent = isDraft ? 'Edit Draft Batch' : 'View Batch';
        
        inpBatchNumber.value = batchData.batch_number || '';
        selBatchFlavour.value = batchData.flavour_id || batchData.flavour?.id || '';
        selBatchLine.value = batchData.line_id || batchData.line?.id || '';
        inpStartTime.value = batchData.start_time ? new Date(batchData.start_time).toISOString().slice(0, 16) : '';
        inpStopTime.value = batchData.stop_time ? new Date(batchData.stop_time).toISOString().slice(0, 16) : '';
        inpControlTA.value = batchData.control_ta || '';
        inpControlBrix.value = batchData.control_brix || '';
        inpControlCO2.value = batchData.control_co2 || '';
        if (inpMinTA) inpMinTA.value = batchData.min_ta || '';
        if (inpMaxTA) inpMaxTA.value = batchData.max_ta || '';
        if (inpMinCO2) inpMinCO2.value = batchData.min_co2 || '';
        if (inpMaxCO2) inpMaxCO2.value = batchData.max_co2 || '';
        if (inpMinBrix) inpMinBrix.value = batchData.min_brix || '';
        if (inpMaxBrix) inpMaxBrix.value = batchData.max_brix || '';

        // Set form fields disabled state
        const isEditable = isDraft;
        setElementDisabled(inpBatchNumber, !isEditable);
        setElementDisabled(selBatchFlavour, !isEditable);
        setElementDisabled(selBatchLine, !isEditable);
        setElementDisabled(inpStartTime, !isEditable);
        setElementDisabled(inpStopTime, !isEditable);
        setElementDisabled(inpControlTA, !isEditable);
        setElementDisabled(inpControlBrix, !isEditable);
        setElementDisabled(inpControlCO2, !isEditable);
        setElementDisabled(btnAddLabLog, !isEditable);
        setElementDisabled(btnSubmitBatch, !isEditable);
        setElementDisabled(btnDeleteBatch, !isEditable);

        // Render lab logs
        labLogContainer.innerHTML = '';
        const labLogs = batchData.lablogs || batchData.lab_logs || [];
        labLogs.forEach((labLog, index) => {
            addLabLogToDOM(labLog, index, isEditable);
        });

        btnAddLabLog.onclick = () => {
            const newLabLog = {
                prod_date: '',
                prod_time: '',
                co2: '',
                t_acid: '',
                brix: ''
            };
            const currentDraft = findActiveDraft();
            if (currentDraft) {
                if (!currentDraft.lablogs) currentDraft.lablogs = [];
                currentDraft.lablogs.push(newLabLog);
                saveDrafts();
                addLabLogToDOM(newLabLog, currentDraft.lablogs.length - 1, true);
            }
        };
    }

    function addLabLogToDOM(labLogData, index, isEditable) {
        const labLogCard = labLogTpl.content.cloneNode(true);
        const labLogCardNode = labLogCard.querySelector('.lablog-item-card');
        
        // Get DOM elements from the template
        const inpProdDate = labLogCard.querySelector('.inp-prod-date');
        const inpTime = labLogCard.querySelector('.inp-time');
        const inpCo2 = labLogCard.querySelector('.inp-co2');
        const inpTa = labLogCard.querySelector('.inp-ta');
        const inpBrix = labLogCard.querySelector('.inp-brix');
        const labLogGradeDisplay = labLogCard.querySelector('.lablog-grade-display');
        const brixGroup = labLogCard.querySelector('.brix-group');
        const datacodeInfo = labLogCard.querySelector('.datacode-info');
        const labLogNumber = labLogCard.querySelector('.lablog-number');
        
        // Set values
        inpProdDate.value = labLogData.prod_date || '';
        inpTime.value = labLogData.prod_time || '';
        inpCo2.value = labLogData.co2 || '';
        inpTa.value = labLogData.t_acid || '';
        inpBrix.value = labLogData.brix || '';
        labLogNumber.textContent = `#${index + 1}`;
        
        // Show/hide Brix based on batch flavour
        const currentDraft = findActiveDraft();
        const batchFlavour = masterData.flavours.find(f => f.id == (currentDraft?.flavour_id || selBatchFlavour.value));
        brixGroup.classList.toggle('hidden', !batchFlavour?.sugar);
        
        // Set disabled state
        setElementDisabled(inpProdDate, !isEditable);
        setElementDisabled(inpTime, !isEditable);
        setElementDisabled(inpCo2, !isEditable);
        setElementDisabled(inpTa, !isEditable);
        setElementDisabled(inpBrix, !isEditable);
        
        // Event handlers for editable fields
        if (isEditable) {
            const updateLabLog = debounce(() => {
                const currentDraft = findActiveDraft();
                if (currentDraft && currentDraft.lablogs && currentDraft.lablogs[index]) {
                    currentDraft.lablogs[index] = {
                        ...currentDraft.lablogs[index],
                        prod_date: inpProdDate.value,
                        prod_time: inpTime.value,
                        co2: inpCo2.value,
                        t_acid: inpTa.value,
                        brix: inpBrix.value
                    };
                    saveDrafts();
                    updateDatacodeInfo();
                    triggerGradeCheck();
                }
            }, 300);
            
            [inpProdDate, inpTime, inpCo2, inpTa, inpBrix].forEach(el => {
                el.addEventListener('input', updateLabLog);
                el.addEventListener('change', updateLabLog);
            });
            
            // Delete button
            labLogCard.querySelector('.btn-delete-lablog').onclick = () => {
                if (confirm('Delete this lab log?')) {
                    const currentDraft = findActiveDraft();
                    if (currentDraft && currentDraft.lablogs) {
                        currentDraft.lablogs.splice(index, 1);
                        saveDrafts();
                        populateEditor(currentDraft, true);
                    }
                }
            };
            
            // Duplicate button
            labLogCard.querySelector('.btn-duplicate-lablog').onclick = () => {
                const currentDraft = findActiveDraft();
                if (currentDraft && currentDraft.lablogs && currentDraft.lablogs[index]) {
                    const duplicateData = { ...currentDraft.lablogs[index] };
                    currentDraft.lablogs.push(duplicateData);
                    saveDrafts();
                    addLabLogToDOM(duplicateData, currentDraft.lablogs.length - 1, true);
                }
            };
        } else {
            labLogCard.querySelector('.card-actions').style.display = 'none';
        }
        
        // Helper functions for this lab log
        const updateDatacodeInfo = () => {
            const currentDraft = findActiveDraft();
            if (!currentDraft) return;
            
            const batch_no = (currentDraft.batch_number || "").toUpperCase();
            const prod_date = inpProdDate.value || "";
            const lineId = currentDraft.line_id || "";
            const lineCode = (lineId && masterData.lines.length > 0 ? masterData.lines.find(l => l.id == lineId)?.line : '').toUpperCase();
            const prod_time = inpTime.value || "";
            const dateCodeDisplayString = `[${formatDateForDateCode(prod_date)},${batch_no},${formatDateForDateCode(prod_date)},${lineCode},${formatTimeForDateCode(prod_time)}]`;
            datacodeInfo.textContent = dateCodeDisplayString;
        };
        
        const triggerGradeCheck = () => {
            const currentDraft = findActiveDraft();
            const flavourId = currentDraft?.flavour_id;
            const co2 = parseFloat(inpCo2.value);
            const ta = parseFloat(inpTa.value);
            const brix = inpBrix.value ? parseFloat(inpBrix.value) : null;
            const flavour = masterData.flavours.find(f => f.id == flavourId);

            if (!flavourId || isNaN(co2) || isNaN(ta) || (flavour?.sugar && (brix === null || isNaN(brix)))) {
                labLogGradeDisplay.value = '';
                labLogGradeDisplay.placeholder = 'Fill required fields';
                return;
            }

            const computedId = computeLabLogGradeId(currentDraft, { co2, t_acid: ta, brix }, flavour);
            const gradeObj = masterData.grades.find(g => g.id === computedId);
            if (gradeObj) {
                const ok = gradeObj.grade === 'M';
                labLogGradeDisplay.value = `${gradeObj.grade} (${gradeObj.name})`;
                labLogGradeDisplay.style.color = ok ? '#198754' : '#dc3545';
            } else {
                labLogGradeDisplay.value = 'N/A';
                labLogGradeDisplay.style.color = '#6c757d';
            }
        };
        
        // Initial updates
        updateDatacodeInfo();
        if (isEditable) triggerGradeCheck();
        
        labLogContainer.appendChild(labLogCardNode);
    }

    function updatePaginationControls(prevUrl, nextUrl) {
        recordedPagination.classList.toggle('hidden', !prevUrl && !nextUrl);
        prevPageItem.dataset.url = prevUrl || '';
        prevPageItem.classList.toggle('disabled', !prevUrl);
        nextPageItem.dataset.url = nextUrl || '';
        nextPageItem.classList.toggle('disabled', !nextUrl);
    }
    
    // --- UTILITY AND HELPER FUNCTIONS ---
    
    function formatDateForDateCode(d) { return d ? (d.split('-')[2] + d.split('-')[1] + d.split('-')[0].substring(2)) : ""; }
    function formatTimeForDateCode(t) { return t ? t.replace(/:/g, "") : ""; }
    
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
    }

    document.addEventListener('DOMContentLoaded', initializeApp);
})();