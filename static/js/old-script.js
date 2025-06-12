
    (function() {
      const BASE_API_URL = '';
      const API_ENDPOINTS = {
        grades: `${BASE_API_URL}/api/trace/grades/`,
        lines: `${BASE_API_URL}/api/trace/lines/`,
        truckTypes: `${BASE_API_URL}/api/trace/truck-types/`,
        flavours: `${BASE_API_URL}/api/trace/flavours/`,
        shipments: `${BASE_API_URL}/api/trace/shipments/`,
        checkGrade: `${BASE_API_URL}/api/trace/check-grade/`, // CHANGE 4: Added check-grade endpoint
        checkExpiry: `${BASE_API_URL}/api/trace/check-expiry/` // CHANGE 3: Added check-expiry endpoint
      };
      const STORAGE_KEY = 'suqcd_shipments_v1';
      function loadShipments() { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); }
      function saveShipments() { localStorage.setItem(STORAGE_KEY, JSON.stringify(shipments)); }

      let shipments = loadShipments();
      let activeShipmentId = null;
      let isCreatingNewShipment = false;
      let masterData = { grades: [], lines: [], truckTypes: [], flavours: [] };

      const overviewContainer = document.getElementById('overviewContainer');
      const editorContainer = document.getElementById('editorContainer');
      const shipmentCardListContainer = document.getElementById('shipmentCardListContainer');
      const noShipmentsMessage = document.getElementById('noShipmentsMessage');
      const shipmentOffcanvasList = document.getElementById('shipmentOffcanvasList');
      const offcanvasShipmentsInstance = new bootstrap.Offcanvas(document.getElementById('offcanvasShipments'));
      const btnNewShipmentOverview = document.getElementById('btnNewShipmentOverview');
      const shipmentEditorTitle = document.getElementById('shipmentEditorTitle');
      const inpTruck = document.getElementById('inpTruck');
      const inpDest  = document.getElementById('inpDest');
      const selTruckType  = document.getElementById('selTruckType');
      const inpPallet = document.getElementById('inpPallet');
      const selShipmentGrade = document.getElementById('selShipmentGrade');
      const inpRemarks = document.getElementById('inpRemarks');
      const btnGenerateRemarks = document.getElementById('btnGenerateRemarks');
      const remarksApiStatus = document.getElementById('remarksApiStatus');
      const palletContainer = document.getElementById('palletContainer');
      const btnAddPallet   = document.getElementById('btnAddPallet');
      const palletTpl      = document.getElementById('palletTpl').content;
      const btnSubmitShipment = document.getElementById('btnSubmitShipment');
      const btnDeleteShipment = document.getElementById('btnDeleteShipment');
      const btnReturnToOverview = document.getElementById('btnReturnToOverview');
      const btnNewShipmentOffcanvas = document.getElementById('btnNewShipmentOffcanvas');
      const shipmentCardTpl = document.getElementById('shipmentCardTpl').content;
      const globalApiStatusToastEl = document.getElementById('globalApiStatus');
      const globalApiStatusText = document.getElementById('globalApiStatusText');
      const globalApiStatusToast = new bootstrap.Toast(globalApiStatusToastEl, { delay: 5000 });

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

      async function fetchFromAPI(endpoint, options = {}) {
        const csrftoken = getCookie('csrftoken');
        const defaultHeaders = { 'Content-Type': 'application/json', };
        if (csrftoken && ['POST', 'PUT', 'DELETE', 'PATCH'].includes(options.method?.toUpperCase())) {
            defaultHeaders['X-CSRFToken'] = csrftoken;
        }
        options.headers = { ...defaultHeaders, ...options.headers };
        options.credentials = 'include';
        try {
          const response = await fetch(endpoint, options);
          if (!response.ok) {
            let errorData; try { errorData = await response.json(); } catch (e) { errorData = { message: response.statusText }; }
            console.error("API Response Error Data:", errorData);
            let detail = 'Unknown API error';
            if (typeof errorData === 'string') detail = errorData;
            else if (errorData.detail) detail = errorData.detail;
            else if (Array.isArray(errorData) && errorData.length > 0 && typeof errorData[0] === 'string') detail = errorData[0];
            else if (typeof errorData === 'object' && errorData !== null) {
                const fieldErrorKey = Object.keys(errorData)[0];
                if (fieldErrorKey && Array.isArray(errorData[fieldErrorKey]) && errorData[fieldErrorKey].length > 0) detail = `${fieldErrorKey}: ${errorData[fieldErrorKey][0]}`;
                else if (fieldErrorKey) detail = `${fieldErrorKey}: ${errorData[fieldErrorKey]}`;
            } else if (errorData.message) detail = errorData.message;
            throw new Error(`API Error (${response.status}): ${detail}`);
          }
          if (response.status === 204) return null;
          return response.json();
        } catch (error) {
          console.error(`Fetch error from ${endpoint}:`, error);
          showGlobalApiError(error.message);
          throw error;
        }
      }
      function showGlobalApiError(message) {
        globalApiStatusText.textContent = message;
        globalApiStatusToastEl.classList.remove('bg-success'); globalApiStatusToastEl.classList.add('bg-danger');
        globalApiStatusToast.show();
      }
      function showGlobalApiSuccess(message) {
        globalApiStatusText.textContent = message;
        globalApiStatusToastEl.classList.remove('bg-danger'); globalApiStatusToastEl.classList.add('bg-success');
        globalApiStatusToast.show();
      }

      // CHANGE 2: `generatePalletDateCodeInfo` now returns an object for `datecode` payload
      function generatePalletDateCodeInfo(p) {
        const batch_no = (p.batch || "").toUpperCase();
        const prod_date = p.date || "";
        const lineId = p.lineId || "";
        const lineCode = (lineId && masterData.lines.length > 0 ? masterData.lines.find(l => l.id == lineId)?.line : '').toUpperCase();
        const prod_time = p.time || "";
        const flavourId = p.flavourId || "";

        const isCompleteForApiCheck = !!(prod_date && lineId && prod_time && flavourId && batch_no);

        return {
            datecodeObject: {
                // bb_date will be fetched from API and stored in palletData.bbDate
                bb_date: p.bbDate || null, // Include existing bbDate if available
                batch: batch_no,
                prod_date: prod_date,
                line: lineId, // Send the ID, not the code for the API
                prod_time: prod_time,
            },
            dateCodeDisplayString: `[${formatDateForDateCode(prod_date)},${batch_no},${formatDateForDateCode(prod_date)},${lineCode},${formatTimeForDateCode(prod_time)}]`,
            isCompleteForApiCheck: isCompleteForApiCheck
        };
      }
      // Helper for display string only
      function formatDateForDateCode(dateStr) {
        if (!dateStr) return ""; const parts = dateStr.split('-');
        if (parts.length !== 3) return ""; return parts[2] + parts[1] + parts[0].substring(2);
      }
      function formatTimeForDateCode(timeStr) {
          if (!timeStr) return ""; return timeStr.replace(/:/g, "");
      }

      // CHANGE 3: New function to fetch BB Date
      async function fetchAndSetBBDate(palletData, palletCardNode) {
          const readonlyBbEl = palletCardNode.querySelector('.readonly-bb');
          const flavourId = palletData.flavourId;
          const prodDate = palletData.date;

          if (!flavourId || !prodDate) {
              palletData.bbDate = '';
              readonlyBbEl.value = '';
              return;
          }

          readonlyBbEl.value = 'Fetching...';
          try {
              const response = await fetchFromAPI(API_ENDPOINTS.checkExpiry, {
                  method: 'POST',
                  body: JSON.stringify({
                      flavour: parseInt(flavourId, 10),
                      prod_date: prodDate
                  })
              });
              if (response && response.bb_date) {
                  palletData.bbDate = response.bb_date;
                  readonlyBbEl.value = response.bb_date;
              } else {
                  palletData.bbDate = '';
                  readonlyBbEl.value = 'N/A';
                  console.warn('check-expiry API did not return bb_date:', response);
              }
          } catch (error) {
              palletData.bbDate = '';
              readonlyBbEl.value = 'Error';
              console.error('Failed to fetch BB Date:', error);
          }
      }

      // CHANGE 4: Updated function to fetch Pallet Grade
      async function fetchAndSetPalletGrade(palletData, palletCardNode) {
        const gradeDisplayEl = palletCardNode.querySelector('.pallet-grade-display');
        const { datecodeObject, isCompleteForApiCheck } = generatePalletDateCodeInfo(palletData);

        palletCardNode.querySelector('.datacode-info').textContent = generatePalletDateCodeInfo(palletData).dateCodeDisplayString;

        palletData.gradeId = null;
        palletData.gradeCode = null; // Store grade symbol too for easier comparison with shipment grade
        gradeDisplayEl.value = '';
        gradeDisplayEl.placeholder = '—';

        if (isCompleteForApiCheck) {
            gradeDisplayEl.placeholder = "Checking...";
            try {
                // CHANGE 4: Send the datecode object to check-grade API
                const payload = {
                    flavour: parseInt(palletData.flavourId, 10),
                    prod_date: datecodeObject.prod_date,
                    prod_time: datecodeObject.prod_time,
                    line: parseInt(datecodeObject.line, 10), // Ensure line is sent as ID
                    batch: datecodeObject.batch
                };
                const response = await fetchFromAPI(API_ENDPOINTS.checkGrade, {
                    method: 'POST',
                    body: JSON.stringify(payload)
                });
                if (response && response.grade) { // Assuming response is { grade: grade_id }
                    const gradeObj = masterData.grades.find(g => g.id === response.grade);
                    if (gradeObj) {
                        palletData.gradeId = gradeObj.id;
                        palletData.gradeCode = gradeObj.grade; // e.g., "M" or "O"
                        gradeDisplayEl.value = gradeObj.grade;
                    } else {
                        gradeDisplayEl.value = 'N/A';
                        console.warn("Grade ID from API not found in masterData:", response.grade);
                    }
                } else {
                    gradeDisplayEl.value = 'N/A';
                    console.warn('check-grade API did not return a grade:', response);
                }
            } catch (error) {
                gradeDisplayEl.value = 'Error'; gradeDisplayEl.placeholder = 'Error';
                console.error("Failed to fetch pallet grade:", error);
            }
        }
        // saveShipments(); // Save is handled by the calling function (updatePalletStateAndSave)
      }

      // CHANGE 6: Removed placeholder logic from populateSelect
      function populateSelect(el, items, valueField = 'id', textField = 'name') {
        el.innerHTML = '';
        const defaultOption = document.createElement('option');
        defaultOption.value = "";
        defaultOption.textContent = ""; // Make it clear
        defaultOption.selected = true;
        defaultOption.disabled = true; // Still disabled if not selected
        el.appendChild(defaultOption);

        items.forEach(i => {
          const opt = document.createElement('option'); opt.value = i[valueField];
          if (textField === 'type' && i.type) opt.textContent = i.type;
          else if (textField === 'flavour' && i.flavour) opt.textContent = i.flavour;
          else if (textField === 'grade' && i.grade) opt.textContent = i.grade; // For grade symbols
          else if (textField === 'line' && i.line) opt.textContent = i.line; // For line symbols
          else opt.textContent = i[textField]; // Default to 'name' or whatever is passed
          el.appendChild(opt);
        });
      }
      function setElementDisabled(elementOrSelector, disabled) {
        const el = typeof elementOrSelector === 'string' ? document.querySelector(elementOrSelector) : elementOrSelector;
        if (el) { el.disabled = disabled; el.classList.toggle('opacity-50', disabled); }
      }

      function showOverviewView() {
        editorContainer.classList.add('hidden'); overviewContainer.classList.remove('hidden');
        activeShipmentId = null; isCreatingNewShipment = false;
        renderOverviewList(); renderOffcanvasList(); document.documentElement.scrollTop = 0;
      }
      function showEditorView(shipmentId) {
        activeShipmentId = shipmentId; const shipment = shipments.find(s => s.tempId === activeShipmentId);
        if (!shipment) { showOverviewView(); return; }
        overviewContainer.classList.add('hidden'); editorContainer.classList.remove('hidden');
        renderShipmentHeaderForm(); renderPallets(); renderOffcanvasList();
        remarksApiStatus.innerHTML = ''; document.documentElement.scrollTop = 0;
      }
      function renderOverviewList() {
        shipmentCardListContainer.innerHTML = '';
        if (shipments.length === 0) {
          noShipmentsMessage.classList.remove('hidden'); shipmentCardListContainer.classList.add('hidden');
        } else {
          noShipmentsMessage.classList.add('hidden'); shipmentCardListContainer.classList.remove('hidden');
          shipments.forEach(s => {
            const cardNode = shipmentCardTpl.cloneNode(true);
            const truckNumDisp = s.metadata.truckNumber || '(New Draft)';
            cardNode.querySelector('.truck-number').textContent = truckNumDisp;
            cardNode.querySelector('.shipment-date').textContent = s.metadata.createdDate ? new Date(s.metadata.createdDate).toLocaleDateString() : new Date().toLocaleDateString();
            cardNode.querySelector('.dest').textContent = s.metadata.destination || 'N/A';
            const typeObj = masterData.truckTypes.find(t => t.id == s.metadata.truckTypeId);
            cardNode.querySelector('.type').textContent = typeObj ? typeObj.type : 'N/A';
            const gradeObj = masterData.grades.find(g => g.id == s.metadata.shipmentGradeId);
            cardNode.querySelector('.grade-symbol').textContent = gradeObj ? gradeObj.grade : 'N/A'; // Display grade symbol
            cardNode.querySelector('.remarks').textContent = s.metadata.remarks || 'No remarks.';
            const cardHeader = cardNode.querySelector('.card-header'); const collapseTarget = cardNode.querySelector('.collapse');
            const collapseId = `collapse-${s.tempId}`; cardHeader.setAttribute('data-bs-target', `#${collapseId}`); collapseTarget.id = collapseId;
            cardNode.querySelector('.btn-modify').onclick = (e) => { e.stopPropagation(); isCreatingNewShipment = false; showEditorView(s.tempId); };
            cardNode.querySelector('.btn-delete-draft').onclick = (e) => {
              e.stopPropagation(); if (confirm(`Delete draft: ${truckNumDisp}?`)) {
                shipments = shipments.filter(ship => ship.tempId !== s.tempId); saveShipments();
                if (activeShipmentId === s.tempId) showOverviewView(); else { renderOverviewList(); renderOffcanvasList(); }
              }
            };
            shipmentCardListContainer.appendChild(cardNode);
          });
        }
      }
      function renderOffcanvasList() {
        shipmentOffcanvasList.innerHTML = '';
        shipments.forEach(s => {
          const li = document.createElement('li'); li.className = 'list-group-item d-flex justify-content-between align-items-center';
          li.textContent = s.metadata.truckNumber || '(New Draft)'; li.dataset.id = s.tempId;
          if (s.tempId === activeShipmentId) li.classList.add('active');
          li.onclick = () => { isCreatingNewShipment = false; showEditorView(s.tempId); offcanvasShipmentsInstance.hide(); };
          shipmentOffcanvasList.appendChild(li);
        });
        if (shipments.length === 0) {
            const li = document.createElement('li'); li.className = 'list-group-item text-muted'; li.textContent = 'No drafts.'; shipmentOffcanvasList.appendChild(li);
        }
      }
      function renderShipmentHeaderForm() {
        const s = shipments.find(x => x.tempId === activeShipmentId); if (!s) return;
        shipmentEditorTitle.textContent = s.metadata.truckNumber ? `Edit Draft: ${s.metadata.truckNumber}` : 'Create New Shipment Draft';
        inpTruck.value = s.metadata.truckNumber || ''; inpDest.value  = s.metadata.destination || '';
        selTruckType.value  = s.metadata.truckTypeId || ''; inpPallet.value = s.metadata.palletQty || '';
        selShipmentGrade.value = s.metadata.shipmentGradeId || ''; inpRemarks.value = s.metadata.remarks || '';
      }
      function renderPallets() {
        palletContainer.innerHTML = ''; const s = shipments.find(x => x.tempId === activeShipmentId);
        if (!s || !s.pallets) return; s.pallets.forEach((p, i) => addPalletToDOM(p, i));
      }
      // ... (previous code) ...

      function addPalletToDOM(palletData, index) {
        const node = palletTpl.cloneNode(true);
        const card = node.querySelector('.pallet-item-card');
        card.dataset.idx = index;
        node.querySelector('.pallet-number').textContent = `#${index + 1}`;

        const selFlavour = node.querySelector('.sel-flavour');
        const inpBatch = node.querySelector('.inp-batch');
        const inpDate  = node.querySelector('.inp-date');
        const selLine  = node.querySelector('.sel-line');
        const inpTime  = node.querySelector('.inp-time');
        const readBBDate = node.querySelector('.readonly-bb');
        const gradeDisplayEl = node.querySelector('.pallet-grade-display'); // Get reference to grade display
        const datacodeInfoEl = node.querySelector('.datacode-info'); // Get reference to datacode info display

        const btnDelPallet = node.querySelector('.btn-delete-pallet');
        const btnDupPallet = node.querySelector('.btn-duplicate-pallet');

        populateSelect(selFlavour, masterData.flavours, 'id', 'flavour');
        populateSelect(selLine, masterData.lines, 'id', 'line');

        // Populate form fields with existing palletData
        selFlavour.value = palletData.flavourId || '';
        inpBatch.value = palletData.batch || '';
        inpDate.value  = palletData.date || '';
        selLine.value  = palletData.lineId || '';
        inpTime.value  = palletData.time || '';
        readBBDate.value = palletData.bbDate || ''; // BB date loading is correct

        // FIX 1: Populate pallet grade display on initial render
        if (palletData.gradeCode) {
            gradeDisplayEl.value = palletData.gradeCode;
        } else {
            gradeDisplayEl.value = '';
            gradeDisplayEl.placeholder = '—';
        }

        // Always ensure date code info is updated on render
        datacodeInfoEl.textContent = generatePalletDateCodeInfo(palletData).dateCodeDisplayString;


        async function updatePalletStateAndSave(trigger = {}) {
          const currentS = shipments.find(s => s.tempId === activeShipmentId);
          if (!currentS) return;
          const pD = currentS.pallets[index];
          if (!pD) return;

          pD.flavourId = selFlavour.value;
          pD.batch = inpBatch.value.toUpperCase();
          pD.date = inpDate.value;
          pD.lineId = selLine.value;
          pD.time = inpTime.value;

          const shouldFetchBBDate = trigger.source === 'prodDate' || trigger.source === 'flavourId';
          const shouldFetchGrade = trigger.source === 'prodDate' || trigger.source === 'prodTime' ||
                                   trigger.source === 'flavourId' || trigger.source === 'lineId' ||
                                   trigger.source === 'batch';

          if (shouldFetchBBDate) {
              await fetchAndSetBBDate(pD, card);
          }
          if (shouldFetchGrade) {
              await fetchAndSetPalletGrade(pD, card);
          } else {
            // FIX 2: If grade API call is not triggered, ensure the display is still updated
            // based on the currently stored palletData.gradeCode
            if (pD.gradeCode) {
                gradeDisplayEl.value = pD.gradeCode;
            } else {
                gradeDisplayEl.value = '';
                gradeDisplayEl.placeholder = '—';
            }
            // Always update the datacode info string
            datacodeInfoEl.textContent = generatePalletDateCodeInfo(pD).dateCodeDisplayString;
          }
          saveShipments(); // Crucial for persistence
        }

        // ... (event listeners and initial async call remain the same) ...

        selFlavour.onchange = () => updatePalletStateAndSave({ source: 'flavourId' });
        inpBatch.oninput = () => updatePalletStateAndSave({ source: 'batch' });
        inpDate.onchange = () => updatePalletStateAndSave({ source: 'prodDate' }); // Use onchange for date inputs
        selLine.onchange = () => updatePalletStateAndSave({ source: 'lineId' });
        inpTime.onchange = () => updatePalletStateAndSave({ source: 'prodTime' }); // Use onchange for time inputs

        // Initial setup and grade check for existing data
        (async () => {
            // This initial call ensures that if data is already present,
            // the BB Date and Grade are fetched (if conditions met) or displayed.
            await updatePalletStateAndSave({});
        })();


        btnDelPallet.onclick = () => {
            const s = shipments.find(x => x.tempId === activeShipmentId);
            if (s) {
                s.pallets.splice(index, 1);
                saveShipments();
                renderPallets();
            }
        };
        btnDupPallet.onclick = () => {
            const s = shipments.find(x => x.tempId === activeShipmentId);
            if (s) {
                const oP = s.pallets[index];
                const nP = JSON.parse(JSON.stringify(oP)); // Deep copy
                // Reset grade and bbDate for duplicate if not desired to carry over
                // nP.bbDate = '';
                // nP.gradeId = null;
                // nP.gradeCode = null;
                s.pallets.splice(index + 1, 0, nP);
                saveShipments();
                renderPallets();
            }
        };
        palletContainer.appendChild(node);
      }

      // ... (rest of your existing code, including fetchAndSetPalletGrade) ...

      function handleNewShipment() {
        const newId = 'draft_' + Date.now(); const now = new Date().toISOString();
        shipments.push({ tempId:newId, serverId:null, metadata:{createdDate:now, modifiedDate:now, truckNumber:'', palletQty:'', shipmentGradeId:'', destination:'', truckTypeId:'', remarks:''}, pallets:[]});
        saveShipments(); isCreatingNewShipment = true; showEditorView(newId); offcanvasShipmentsInstance.hide();
      }
      btnNewShipmentOverview.onclick = handleNewShipment; btnNewShipmentOffcanvas.onclick = handleNewShipment;

      [inpTruck, inpDest, selTruckType, inpPallet, selShipmentGrade].forEach(el => { // inpRemarks handled separately
        el.oninput = () => { const s = shipments.find(x=>x.tempId===activeShipmentId); if(s){
            s.metadata = {...s.metadata, truckNumber:inpTruck.value.toUpperCase(), destination:inpDest.value, truckTypeId:selTruckType.value, palletQty:inpPallet.value, shipmentGradeId:selShipmentGrade.value, modifiedDate:new Date().toISOString()};
            if(s.metadata.remarks === undefined) s.metadata.remarks = inpRemarks.value; // Ensure remarks is part of metadata if not already
            if(inpTruck.value.trim()) shipmentEditorTitle.textContent = `Edit Draft: ${inpTruck.value.trim().toUpperCase()}`;
            saveShipments(); renderOffcanvasList();
        }};
      });
      inpTruck.addEventListener('blur', (e) => { e.target.value = e.target.value.toUpperCase(); saveShipments();});
      inpRemarks.addEventListener('input', () => {
          const s = shipments.find(x=>x.tempId===activeShipmentId); if(s){
              s.metadata.remarks = inpRemarks.value;
              saveShipments();
          }
      });

      btnAddPallet.onclick = () => { const s = shipments.find(x=>x.tempId===activeShipmentId); if(s){s.pallets.push({flavourId:'',batch:'',date:'',lineId:'',time:'',bbDate:'',gradeId:null,gradeCode:null}); saveShipments();renderPallets();}};
      btnReturnToOverview.onclick = () => { showOverviewView(); };
      btnDeleteShipment.onclick = async () => {
        const s = shipments.find(x=>x.tempId===activeShipmentId); if(!s)return;
        if(confirm(`Delete draft "${s.metadata.truckNumber||'Untitled'}"?`)){
            if(s.serverId){ console.warn("API delete for id "+s.serverId+" not fully implemented. Deleting local.");}
            shipments = shipments.filter(ship=>ship.tempId!==activeShipmentId); saveShipments();
            showGlobalApiSuccess("Draft deleted."); showOverviewView();
        }
      };
      btnSubmitShipment.onclick = async () => {
        const currentS = shipments.find(s=>s.tempId===activeShipmentId); if(!currentS){alert("No active shipment.");return;}
        if(!currentS.metadata.truckNumber){alert("Truck Number required.");inpTruck.focus();return;}
        if(!currentS.metadata.palletQty){alert("Pallet Qty required.");inpPallet.focus();return;}
        const pQty = parseInt(currentS.metadata.palletQty,10);
        if(isNaN(pQty)||pQty<=0){alert("Pallet Qty must be positive.");inpPallet.focus();return;}
        if(currentS.pallets.length!==pQty){alert(`Pallet count (${currentS.pallets.length}) vs Pallet Qty (${pQty}) mismatch.`);return;}

        // Validate all pallets have required data for submission
        for (const [i, p] of currentS.pallets.entries()) {
            if (!p.flavourId || !p.batch || !p.date || !p.lineId || !p.time || !p.bbDate || !p.gradeId) {
                alert(`Pallet #${i + 1} has incomplete or uncalculated data. Please fill all fields and ensure BB Date and Grade are fetched.`);
                return;
            }
        }

        const sGradeObj = masterData.grades.find(g=>g.id==currentS.metadata.shipmentGradeId);
        if(sGradeObj&&sGradeObj.grade==='M'){for(const[i,p]of currentS.pallets.entries()){if(!p.gradeCode||p.gradeCode!=='M'){alert(`Shipment grade Metro, but pallet #${i+1} not Metro.`);return;}}}
        setElementDisabled(btnSubmitShipment,true); remarksApiStatus.innerHTML='Submitting... <div class="loading-spinner"></div>';

        // CHANGE 1 & 2: Construct the payload for submission
        const palletsPayload = currentS.pallets.map(p => ({
            flavour: parseInt(p.flavourId, 10),
            // datacode is now an object, not a string
            datecode: {
                bb_date: p.bbDate,
                batch: p.batch,
                prod_date: p.date,
                line: parseInt(p.lineId, 10), // Ensure line ID is sent
                prod_time: p.time
            },
            grade: parseInt(p.gradeId, 10) // Ensure grade ID is sent
        }));

        const payload = {
            truck_number: currentS.metadata.truckNumber,
            destination: currentS.metadata.destination,
            type: parseInt(currentS.metadata.truckTypeId, 10),
            grade: parseInt(currentS.metadata.shipmentGradeId, 10),
            pallet_quantity: pQty,
            remarks: currentS.metadata.remarks,
            pallets: palletsPayload // CHANGE 1: Pallets are now included in the main payload
        };

        try {
            const submitted = await fetchFromAPI(API_ENDPOINTS.shipments, {method:'POST',body:JSON.stringify(payload)});
            shipments = shipments.filter(s=>s.tempId!==activeShipmentId); saveShipments();
            showGlobalApiSuccess(`Shipment "${submitted.truck_number||'ID: '+submitted.id}" submitted!`);
            remarksApiStatus.innerHTML=''; showOverviewView();
        } catch(error) {
            showGlobalApiError(`Submit failed: ${error.message}`); remarksApiStatus.innerHTML=`<span class="text-danger">Submit failed.</span>`;
        } finally { setElementDisabled(btnSubmitShipment,false); }
      };
      btnGenerateRemarks.onclick = async () => {
        const cS=shipments.find(s=>s.tempId===activeShipmentId);if(!cS){remarksApiStatus.textContent='Error: No active shipment.';return;}
        const{truckNumber,destination,truckTypeId,palletQty,shipmentGradeId}=cS.metadata;
        const typeN=masterData.truckTypes.find(t=>t.id==truckTypeId)?.type||truckTypeId;
        const gradeN=masterData.grades.find(g=>g.id==shipmentGradeId)?.name||shipmentGradeId; // Use name for prompt context
        let pSum="No pallets."; if(cS.pallets&&cS.pallets.length > 0){
            const pCt=cS.pallets.length;
            const cFl=[...new Set(cS.pallets.map(p=>masterData.flavours.find(f=>f.id==p.flavourId)?.flavour||p.flavourId).filter(Boolean))];
            pSum=`${pCt} pallet(s), e.g., ${cFl.slice(0,2).join(', ')}.`;
        }
        const prompt=`Concise remarks for shipment: Truck ${truckNumber}, to ${destination}, Type ${typeN}, ${palletQty} pallets, Grade ${gradeN}. Pallets: ${pSum}. 1-2 key operational notes.`;
        remarksApiStatus.innerHTML='Generating... <div class="loading-spinner"></div>'; btnGenerateRemarks.disabled=true;
        try{
            const payload={contents:[{role:"user",parts:[{text:prompt}]}]};const apiKey=""; // You need to replace "" with your actual API key
            const apiUrl=`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;
            const response=await fetch(apiUrl,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
            if(!response.ok){const err=await response.json();throw new Error(err?.error?.message||response.statusText);}
            const result=await response.json();
            if(result.candidates?.[0]?.content?.parts?.[0]?.text){const genTxt=result.candidates[0].content.parts[0].text;inpRemarks.value=genTxt;cS.metadata.remarks=genTxt;saveShipments();remarksApiStatus.textContent='Generated!';remarksApiStatus.className='form-text text-success';}
            else{throw new Error('No text in response.');}
        }catch(error){console.error('AI Remarks Error:',error);remarksApiStatus.textContent=`Error: ${error.message}`;remarksApiStatus.className='form-text text-danger';}
        finally{btnGenerateRemarks.disabled=false;setTimeout(()=>{if(!remarksApiStatus.innerHTML.includes('Generating...'))remarksApiStatus.innerHTML='';},4000);}
      };

      async function initializeApp() {
        try {
            setElementDisabled(btnNewShipmentOffcanvas, true); setElementDisabled(btnNewShipmentOverview, true);
            const [grades, lines, truckTypes, flavours] = await Promise.all([
                fetchFromAPI(API_ENDPOINTS.grades), fetchFromAPI(API_ENDPOINTS.lines),
                fetchFromAPI(API_ENDPOINTS.truckTypes), fetchFromAPI(API_ENDPOINTS.flavours)
            ]);
            masterData = { grades, lines, truckTypes, flavours };
            populateSelect(selTruckType, masterData.truckTypes, 'id', 'type'); // CHANGE 6: No placeholder
            populateSelect(selShipmentGrade, masterData.grades, 'id', 'grade'); // CHANGE 6: No placeholder
            showGlobalApiSuccess("SUQCD App ready.");
        } catch (error) {
            showGlobalApiError("Master data load failed. App may be limited.");
            masterData = { grades: [], lines: [], truckTypes: [], flavours: [] };
        } finally {
            setElementDisabled(btnNewShipmentOffcanvas, false); setElementDisabled(btnNewShipmentOverview, false);
        }
        showOverviewView();
      }
      initializeApp();
    })();
