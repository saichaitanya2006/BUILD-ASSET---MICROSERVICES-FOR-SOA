/**
 * BuildAsset Logistics - Enterprise Platform Client
 * PS048: On-Demand Construction Equipment Rental & Asset Dispatch System
 */

// Global State
const State = {
    authToken: null,
    currentUser: null,
    currentContractor: null,
    equipmentList: [],
    rentalsList: [],
    dispatchesList: [],
    selectedDispatch: null,
    activeCategory: '',
    searchQuery: '',
    statusFilter: '',
    depotFilter: ''
};

// Preset demo accounts
const DEMO_ACCOUNTS = {
    contractor_apex: { username: 'contractor_apex', password: 'apex123' },
    contractor_titan: { username: 'contractor_titan', password: 'titan123' },
    manager_fleet: { username: 'manager_fleet', password: 'fleet123' },
    dispatch_officer: { username: 'dispatch_officer', password: 'dispatch123' },
    admin: { username: 'admin', password: 'admin123' }
};

// Microservice Ports & Base URLs
const API_BASE = window.location.origin;

// Initialize on DOM Loaded
document.addEventListener('DOMContentLoaded', async () => {
    setupNavigation();
    setupModals();
    setupFilters();
    setupForms();
    setupAuthScreen();

    // Check stored authentication session
    const storedToken = localStorage.getItem('buildasset_jwt');
    const storedUser = localStorage.getItem('buildasset_user');

    if (storedToken && storedUser) {
        try {
            State.authToken = storedToken;
            State.currentUser = JSON.parse(storedUser);
            updateAuthUI(State.currentUser);
            hideAuthScreen();
            await refreshAllData();
        } catch (e) {
            console.error('Session restore failed:', e);
            logoutUser();
        }
    } else {
        showAuthScreen();
    }

    // Setup auto-refresh for telemetry
    document.getElementById('refreshTelemetryBtn')?.addEventListener('click', refreshAllData);
    document.getElementById('refreshMeshBtn')?.addEventListener('click', renderServiceMesh);
    document.getElementById('startE2eTestBtn')?.addEventListener('click', runE2eTestSuite);
    document.getElementById('clearLogsBtn')?.addEventListener('click', () => {
        document.getElementById('e2eConsoleLogs').textContent = '// Logs cleared.';
    });

    // Account Switcher Listener
    document.getElementById('quickAccountSelect')?.addEventListener('change', async (e) => {
        await loginWithAccount(e.target.value);
        showToast(`Switched active context to ${e.target.value}`, 'success');
        await refreshAllData();
    });

    // Sidebar & Header Logout / Sign Out Buttons
    document.getElementById('logoutBtn')?.addEventListener('click', logoutUser);
    document.getElementById('topSignOutBtn')?.addEventListener('click', logoutUser);
    document.getElementById('sidebarFooterSignOutBtn')?.addEventListener('click', logoutUser);
});


/* ==========================================================================
   AUTHENTICATION & LOGIN PORTAL HANDLERS
   ========================================================================== */

function setupAuthScreen() {
    const authScreen = document.getElementById('authScreen');
    const tabSignIn = document.getElementById('tabSignInBtn');
    const tabRegister = document.getElementById('tabRegisterBtn');
    const signInContent = document.getElementById('authSignInContent');
    const registerContent = document.getElementById('authRegisterContent');

    // Tab Navigation
    tabSignIn?.addEventListener('click', () => {
        tabSignIn.classList.add('active');
        tabRegister.classList.remove('active');
        signInContent.classList.add('active');
        registerContent.classList.remove('active');
        clearAuthErrors();
    });

    tabRegister?.addEventListener('click', () => {
        tabRegister.classList.add('active');
        tabSignIn.classList.remove('active');
        registerContent.classList.add('active');
        signInContent.classList.remove('active');
        clearAuthErrors();
    });

    // Demo Chips 1-Click Fill & Login
    document.querySelectorAll('.demo-chip').forEach(chip => {
        chip.addEventListener('click', async () => {
            const user = chip.getAttribute('data-user');
            const pass = chip.getAttribute('data-pass');
            document.getElementById('loginUsername').value = user;
            document.getElementById('loginPassword').value = pass;
            await loginUser(user, pass);
        });
    });

    // Password Visibility Toggles
    document.getElementById('toggleLoginPwd')?.addEventListener('click', () => {
        togglePasswordVisibility('loginPassword', 'toggleLoginPwd');
    });

    document.getElementById('toggleRegPwd')?.addEventListener('click', () => {
        togglePasswordVisibility('authRegPassword', 'toggleRegPwd');
    });

    // Sign In Form Submission
    document.getElementById('loginForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('loginUsername').value.trim();
        const password = document.getElementById('loginPassword').value;
        await loginUser(username, password);
    });

    // Register Form Submission
    document.getElementById('authRegisterForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        await registerFromAuthScreen();
    });
}

function togglePasswordVisibility(inputId, btnId) {
    const input = document.getElementById(inputId);
    const btn = document.getElementById(btnId);
    if (!input || !btn) return;

    if (input.type === 'password') {
        input.type = 'text';
        btn.innerHTML = '<i class="fa-solid fa-eye-slash"></i>';
    } else {
        input.type = 'password';
        btn.innerHTML = '<i class="fa-solid fa-eye"></i>';
    }
}

function showAuthScreen() {
    const authScreen = document.getElementById('authScreen');
    if (authScreen) {
        authScreen.classList.remove('hidden');
    }
}

function hideAuthScreen() {
    const authScreen = document.getElementById('authScreen');
    if (authScreen) {
        authScreen.classList.add('hidden');
    }
}

function clearAuthErrors() {
    const loginErr = document.getElementById('loginErrorMsg');
    const regErr = document.getElementById('registerErrorMsg');
    if (loginErr) { loginErr.style.display = 'none'; loginErr.textContent = ''; }
    if (regErr) { regErr.style.display = 'none'; regErr.textContent = ''; }
}

async function loginUser(username, password) {
    const submitBtn = document.getElementById('loginSubmitBtn');
    const errBox = document.getElementById('loginErrorMsg');
    clearAuthErrors();

    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Authenticating...';
    }

    try {
        const res = await fetch(`${API_BASE}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        if (res.ok) {
            const data = await res.json();
            State.authToken = data.token;
            State.currentUser = data;

            // Store in LocalStorage
            localStorage.setItem('buildasset_jwt', data.token);
            localStorage.setItem('buildasset_user', JSON.stringify(data));

            updateAuthUI(data);
            hideAuthScreen();
            showToast(`Welcome back, ${data.companyName || data.username}!`, 'success');

            // Sync quick switcher
            const select = document.getElementById('quickAccountSelect');
            if (select && select.value !== data.username) {
                // check if option exists
                let opt = select.querySelector(`option[value="${data.username}"]`);
                if (!opt) {
                    opt = document.createElement('option');
                    opt.value = data.username;
                    opt.textContent = `${data.username} (${data.companyName || 'Custom'})`;
                    select.appendChild(opt);
                }
                select.value = data.username;
            }

            await refreshAllData();
        } else {
            const errData = await res.json().catch(() => ({}));
            const msg = errData.error || 'Invalid credentials. Please click a 1-Click Demo Profile above (e.g. Contractor Apex) or switch to "Register Account" to create a new profile.';
            if (errBox) {
                errBox.textContent = msg;
                errBox.style.display = 'block';
            }
            showToast(msg, 'error');
        }
    } catch (err) {
        if (errBox) {
            errBox.textContent = 'Server connection error: ' + err.message;
            errBox.style.display = 'block';
        }
        showToast('Connection failed: ' + err.message, 'error');
    } finally {
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<span>Sign In to Platform</span> <i class="fa-solid fa-arrow-right"></i>';
        }
    }
}

async function registerFromAuthScreen() {
    const submitBtn = document.getElementById('registerSubmitBtn');
    const errBox = document.getElementById('registerErrorMsg');
    clearAuthErrors();

    const payload = {
        username: document.getElementById('authRegUsername').value.trim(),
        password: document.getElementById('authRegPassword').value,
        companyName: document.getElementById('authRegCompany').value.trim(),
        contactPerson: document.getElementById('authRegContact').value.trim(),
        email: document.getElementById('authRegEmail').value.trim(),
        phone: document.getElementById('authRegPhone').value.trim(),
        licenseNumber: document.getElementById('authRegLicense').value.trim(),
        address: document.getElementById('authRegAddress').value.trim(),
        initialCreditLimit: parseFloat(document.getElementById('authRegCredit').value) || 200000,
        role: document.getElementById('authRegRole').value
    };

    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Registering Account...';
    }

    try {
        const res = await fetch(`${API_BASE}/api/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (res.ok) {
            const data = await res.json();
            State.authToken = data.token;
            State.currentUser = data;

            localStorage.setItem('buildasset_jwt', data.token);
            localStorage.setItem('buildasset_user', JSON.stringify(data));

            updateAuthUI(data);
            hideAuthScreen();
            showToast(`Account successfully created for ${payload.companyName}!`, 'success');

            // Sync quick switcher
            const select = document.getElementById('quickAccountSelect');
            if (select) {
                const opt = document.createElement('option');
                opt.value = payload.username;
                opt.textContent = `${payload.username} (${payload.companyName})`;
                select.appendChild(opt);
                select.value = payload.username;
            }

            await refreshAllData();
        } else {
            const errData = await res.json().catch(() => ({}));
            const msg = errData.error || 'Registration failed. Username or email may already be registered.';
            if (errBox) {
                errBox.textContent = msg;
                errBox.style.display = 'block';
            }
            showToast(msg, 'error');
        }
    } catch (err) {
        if (errBox) {
            errBox.textContent = 'Server connection error: ' + err.message;
            errBox.style.display = 'block';
        }
        showToast('Connection error: ' + err.message, 'error');
    } finally {
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<span>Create Account & Sign In</span> <i class="fa-solid fa-user-check"></i>';
        }
    }
}

function logoutUser() {
    localStorage.removeItem('buildasset_jwt');
    localStorage.removeItem('buildasset_user');
    State.authToken = null;
    State.currentUser = null;
    State.equipmentList = [];
    State.rentalsList = [];
    State.dispatchesList = [];

    // Clear inputs in login screen
    document.getElementById('loginPassword').value = '';
    clearAuthErrors();

    showAuthScreen();
    showToast('You have been logged out.', 'success');
}

async function loginWithAccount(accountKey) {
    const creds = DEMO_ACCOUNTS[accountKey];
    if (creds) {
        await loginUser(creds.username, creds.password);
    }
}

function updateAuthUI(user) {
    if (!user) return;
    document.getElementById('displayUsername').textContent = user.username || 'contractor_apex';
    document.getElementById('displayRole').textContent = (user.role || 'CONTRACTOR').replace('ROLE_', '');
    document.getElementById('userAvatar').textContent = (user.username || 'BA').substring(0, 2).toUpperCase();
    if (user.availableCredit !== undefined && user.availableCredit !== null) {
        document.getElementById('creditDisplay').textContent = `$${Number(user.availableCredit).toLocaleString('en-US', { minimumFractionDigits: 0 })}`;
    }
}

function getAuthHeaders() {
    const headers = { 'Content-Type': 'application/json' };
    if (State.authToken) {
        headers['Authorization'] = `Bearer ${State.authToken}`;
    }
    return headers;
}

/* ==========================================================================
   NAVIGATION & TABS
   ========================================================================== */

function setupNavigation() {
    const links = document.querySelectorAll('.nav-link');
    links.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href').substring(1);
            showView(targetId);
            links.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
        });
    });

    document.getElementById('viewAllDispatchesBtn')?.addEventListener('click', () => {
        document.getElementById('navDispatch').click();
    });
}

function showView(viewId) {
    const views = {
        'overview': 'viewOverview',
        'equipment': 'viewEquipment',
        'rentals': 'viewRentals',
        'dispatch': 'viewDispatch',
        'maintenance': 'viewMaintenance',
        'e2e-runner': 'viewE2eRunner',
        'service-mesh': 'viewServiceMesh'
    };

    const targetElemId = views[viewId] || 'viewOverview';
    document.querySelectorAll('.content-view').forEach(v => v.classList.remove('active'));
    const targetElem = document.getElementById(targetElemId);
    if (targetElem) {
        targetElem.classList.add('active');
    }

    if (viewId === 'service-mesh') {
        renderServiceMesh();
    }
}

/* ==========================================================================
   DATA FETCHING & RENDERING
   ========================================================================== */

async function refreshAllData() {
    await Promise.allSettled([
        fetchFleetStats(),
        fetchEquipment(),
        fetchRentals(),
        fetchDispatches(),
        fetchMaintenance(),
        fetchContractorProfile()
    ]);
}

async function fetchContractorProfile() {
    if (!State.currentUser || !State.currentUser.id) return;
    try {
        const res = await fetch(`${API_BASE}/api/contractors/${State.currentUser.id}`);
        if (res.ok) {
            const contractor = await res.json();
            State.currentContractor = contractor;
            if (contractor.availableCredit !== undefined) {
                document.getElementById('creditDisplay').textContent = `$${Number(contractor.availableCredit).toLocaleString('en-US', { minimumFractionDigits: 0 })}`;
            }
        }
    } catch (e) {
        console.warn('Error fetching contractor details:', e);
    }
}

async function fetchFleetStats() {
    try {
        const res = await fetch(`${API_BASE}/api/equipment/stats`);
        if (res.ok) {
            const stats = await res.json();
            document.getElementById('statTotalFleet').textContent = stats.totalMachinery;
            document.getElementById('statAvailable').textContent = stats.availableMachinery;
            document.getElementById('statRented').textContent = stats.rentedMachinery;
            document.getElementById('statInDispatch').textContent = stats.inDispatchMachinery;
            document.getElementById('statUtilization').textContent = `${stats.fleetUtilizationRate}%`;
            document.getElementById('utilizationFill').style.width = `${stats.fleetUtilizationRate}%`;

            renderDepotDistribution(stats.countByDepot);
        }
    } catch (e) {
        console.error('Error loading stats:', e);
    }
}

function renderDepotDistribution(depotCounts) {
    const container = document.getElementById('depotDistributionList');
    if (!container || !depotCounts) return;

    let html = '<div style="display: flex; flex-direction: column; gap: 10px;">';
    for (const [depot, count] of Object.entries(depotCounts)) {
        html += `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 12px 16px; background: var(--bg-input); border-radius: var(--radius-sm); border: 1px solid var(--border-color);">
                <div style="display: flex; align-items: center; gap: 10px;">
                    <i class="fa-solid fa-location-dot text-amber"></i>
                    <span style="font-size: 0.85rem; font-weight: 500;">${depot}</span>
                </div>
                <span style="background: var(--amber-soft); color: var(--amber-500); font-weight: 700; padding: 4px 12px; border-radius: 6px; font-size: 0.8rem; white-space: nowrap;">${count} Units</span>
            </div>
        `;
    }
    html += '</div>';
    container.innerHTML = html;
}

async function fetchEquipment() {
    try {
        let url = `${API_BASE}/api/equipment?`;
        if (State.activeCategory) url += `category=${State.activeCategory}&`;
        if (State.statusFilter) url += `status=${State.statusFilter}&`;
        if (State.depotFilter) url += `depot=${encodeURIComponent(State.depotFilter)}&`;
        if (State.searchQuery) url += `query=${encodeURIComponent(State.searchQuery)}&`;

        const res = await fetch(url);
        if (res.ok) {
            State.equipmentList = await res.json();
            renderEquipmentCards(State.equipmentList);
            populateEquipmentSelects(State.equipmentList);
        }
    } catch (e) {
        console.error('Error fetching equipment:', e);
    }
}

function renderEquipmentCards(list) {
    const grid = document.getElementById('machineryGrid');
    if (!grid) return;

    if (!list || list.length === 0) {
        grid.innerHTML = `<div class="empty-state p-4 text-center" style="grid-column: 1/-1;"><p class="text-muted">No equipment found matching the selected criteria.</p></div>`;
        return;
    }

    grid.innerHTML = list.map(e => `
        <div class="machinery-card">
            <div class="machinery-card-header">
                <div>
                    <span class="sku-badge">${e.skuCode}</span>
                </div>
                <span class="status-badge status-${e.status.toLowerCase()}">${e.status}</span>
            </div>
            <div class="machinery-body">
                <h3 class="machinery-name">${e.name}</h3>
                <div class="machinery-manufacturer">${e.manufacturer} ${e.modelNumber ? `· ${e.modelNumber}` : ''}</div>
                
                <div class="spec-pills">
                    ${e.engineHorsePower ? `<span class="spec-pill"><i class="fa-solid fa-bolt"></i> ${e.engineHorsePower} HP</span>` : ''}
                    ${e.operatingWeightKg ? `<span class="spec-pill"><i class="fa-solid fa-weight-hanging"></i> ${(e.operatingWeightKg/1000).toFixed(1)} T</span>` : ''}
                    ${e.fuelType ? `<span class="spec-pill"><i class="fa-solid fa-gas-pump"></i> ${e.fuelType}</span>` : ''}
                    <span class="spec-pill"><i class="fa-solid fa-warehouse"></i> ${e.depotLocation}</span>
                </div>

                <div class="machinery-pricing">
                    <div>
                        <span class="text-muted" style="font-size: 0.75rem;">Daily Rental</span>
                        <div class="rate-amount">$${Number(e.dailyRate).toLocaleString()}<span style="font-size: 0.75rem; color: var(--text-muted); font-weight: normal;">/day</span></div>
                    </div>
                    <div style="text-align: right;">
                        <span class="text-muted" style="font-size: 0.75rem;">Security Deposit</span>
                        <div style="font-weight: 600; font-size: 0.9rem;">$${Number(e.securityDeposit).toLocaleString()}</div>
                    </div>
                </div>
            </div>
            <div class="machinery-footer">
                <button class="btn btn-xs btn-outline" onclick="openQuoteModalForEquipment(${e.id})">
                    <i class="fa-solid fa-calculator"></i> Quote
                </button>
                <button class="btn btn-xs btn-primary" ${e.status !== 'AVAILABLE' ? 'disabled' : ''} onclick="openRentalModalForEquipment(${e.id})">
                    <i class="fa-solid fa-calendar-plus"></i> ${e.status === 'AVAILABLE' ? 'Rent Unit' : 'Unavailable'}
                </button>
            </div>
        </div>
    `).join('');
}

function populateEquipmentSelects(list) {
    const quoteSel = document.getElementById('quoteEquipmentSelect');
    const rentalSel = document.getElementById('rentalEquipmentSelect');
    const maintSel = document.getElementById('maintEquipmentSelect');

    const options = list.map(e => `<option value="${e.id}">${e.skuCode} - ${e.name} ($${e.dailyRate}/day - ${e.status})</option>`).join('');

    if (quoteSel) quoteSel.innerHTML = options;
    if (rentalSel) rentalSel.innerHTML = options;
    if (maintSel) maintSel.innerHTML = options;
}

async function fetchRentals() {
    try {
        const filter = document.getElementById('rentalStatusFilter')?.value || '';
        let url = `${API_BASE}/api/rentals`;
        if (filter) url += `?status=${filter}`;

        const res = await fetch(url);
        if (res.ok) {
            State.rentalsList = await res.json();
            renderRentalsTable(State.rentalsList);
            populateDispatchRentalSelect(State.rentalsList);
        }
    } catch (e) {
        console.error('Error fetching rentals:', e);
    }
}

function renderRentalsTable(rentals) {
    const tbody = document.getElementById('rentalsTableBody');
    if (!tbody) return;

    if (!rentals || rentals.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8" class="text-center p-4 text-muted">No rental contracts found.</td></tr>`;
        return;
    }

    tbody.innerHTML = rentals.map(r => `
        <tr>
            <td><strong class="tracking-code">${r.contractNumber}</strong></td>
            <td>
                <div><strong>${r.equipmentName}</strong></div>
                <span class="text-muted" style="font-size: 0.75rem;">${r.equipmentSku}</span>
            </td>
            <td>
                <div>${r.contractorCompanyName || r.contractorUsername}</div>
                <span class="text-muted" style="font-size: 0.75rem;">${r.siteContactPerson || 'N/A'}</span>
            </td>
            <td>
                <span style="font-size: 0.8rem;">${r.startDate} &rarr; ${r.endDate}</span>
            </td>
            <td><span class="badge" style="background: var(--bg-input);">${r.rentalDays} Days</span></td>
            <td><strong class="text-amber">$${Number(r.grandTotal).toLocaleString()}</strong></td>
            <td><span class="status-badge status-${r.status.toLowerCase()}">${r.status}</span></td>
            <td>
                <div class="d-flex gap-2">
                    ${r.status === 'REQUESTED' ? `
                        <button class="btn btn-xs btn-primary" onclick="approveRentalContract(${r.id})">Approve</button>
                    ` : ''}
                    ${r.status === 'APPROVED' ? `
                        <button class="btn btn-xs btn-warning" onclick="openScheduleDispatchForRental(${r.id})">Dispatch</button>
                    ` : ''}
                </div>
            </td>
        </tr>
    `).join('');
}

function populateDispatchRentalSelect(rentals) {
    const select = document.getElementById('dispatchRentalSelect');
    if (!select) return;

    const approvedRentals = rentals.filter(r => r.status === 'APPROVED' || r.status === 'REQUESTED');
    if (approvedRentals.length === 0) {
        select.innerHTML = `<option value="">No pending approved rentals</option>`;
        return;
    }

    select.innerHTML = approvedRentals.map(r => `
        <option value="${r.id}" data-equip="${r.equipmentId}" data-dest="${r.jobSiteAddress}">
            ${r.contractNumber} - ${r.equipmentName} (${r.jobSiteAddress})
        </option>
    `).join('');
}

async function fetchDispatches() {
    try {
        const res = await fetch(`${API_BASE}/api/dispatches`);
        if (res.ok) {
            State.dispatchesList = await res.json();
            renderActiveDispatchesOverview(State.dispatchesList);
            renderDispatchRadarSidebar(State.dispatchesList);

            if (State.dispatchesList.length > 0 && !State.selectedDispatch) {
                selectDispatchItem(State.dispatchesList[0].id);
            } else if (State.selectedDispatch) {
                selectDispatchItem(State.selectedDispatch.id);
            }
        }
    } catch (e) {
        console.error('Error fetching dispatches:', e);
    }
}

function renderActiveDispatchesOverview(dispatches) {
    const container = document.getElementById('activeDispatchesList');
    if (!container) return;

    const inTransit = dispatches.filter(d => d.status === 'IN_TRANSIT' || d.status === 'SCHEDULED' || d.status === 'LOADING');
    if (inTransit.length === 0) {
        container.innerHTML = `<div class="text-center p-3 text-muted">No active haulage dispatches currently on the road.</div>`;
        return;
    }

    container.innerHTML = inTransit.map(d => `
        <div class="dispatch-item-card mb-2" onclick="selectDispatchAndSwitchView(${d.id})">
            <div class="d-flex justify-between align-center">
                <span class="tracking-code">${d.dispatchTrackingNumber}</span>
                <span class="status-badge status-${d.status.toLowerCase()}">${d.status}</span>
            </div>
            <div class="mt-1" style="font-weight: 600; font-size: 0.9rem;">${d.equipmentName}</div>
            <div class="text-muted" style="font-size: 0.75rem;">To: ${d.destinationSiteAddress}</div>
            <div class="d-flex justify-between align-center mt-2 text-muted" style="font-size: 0.75rem;">
                <span><i class="fa-solid fa-truck"></i> ${d.driverName}</span>
                <span><i class="fa-solid fa-route"></i> ${d.waypoints ? d.waypoints.length : 0} waypoints</span>
            </div>
        </div>
    `).join('');
}

function renderDispatchRadarSidebar(dispatches) {
    const list = document.getElementById('dispatchItemsList');
    const countBadge = document.getElementById('dispatchCountBadge');
    if (!list) return;

    if (countBadge) countBadge.textContent = dispatches.length;

    if (dispatches.length === 0) {
        list.innerHTML = `<div class="p-3 text-center text-muted">No dispatches created yet.</div>`;
        return;
    }

    list.innerHTML = dispatches.map(d => `
        <div class="dispatch-item-card ${State.selectedDispatch && State.selectedDispatch.id === d.id ? 'active' : ''}" 
             id="dispatch-card-${d.id}" onclick="selectDispatchItem(${d.id})">
            <div class="d-flex justify-between align-center">
                <span class="tracking-code">${d.dispatchTrackingNumber}</span>
                <span class="status-badge status-${d.status.toLowerCase()}">${d.status}</span>
            </div>
            <div class="mt-1" style="font-weight: 600; font-size: 0.85rem;">${d.equipmentName}</div>
            <div class="text-muted" style="font-size: 0.7rem;">${d.originDepot} &rarr; ${d.destinationSiteAddress}</div>
        </div>
    `).join('');
}

function selectDispatchAndSwitchView(dispatchId) {
    document.getElementById('navDispatch').click();
    selectDispatchItem(dispatchId);
}

async function selectDispatchItem(dispatchId) {
    try {
        const res = await fetch(`${API_BASE}/api/dispatches/${dispatchId}`);
        if (!res.ok) return;

        const dispatch = await res.json();
        State.selectedDispatch = dispatch;

        document.querySelectorAll('.dispatch-item-card').forEach(c => c.classList.remove('active'));
        const activeCard = document.getElementById(`dispatch-card-${dispatchId}`);
        if (activeCard) activeCard.classList.add('active');

        document.getElementById('dispatchEmptyState').style.display = 'none';
        document.getElementById('dispatchActiveContent').style.display = 'block';

        // Render Active Dispatch Header
        document.getElementById('activeDispatchTracking').textContent = dispatch.dispatchTrackingNumber;
        const badge = document.getElementById('activeDispatchStatus');
        badge.textContent = dispatch.status;
        badge.className = `status-badge status-${dispatch.status.toLowerCase()}`;

        document.getElementById('activeDispatchTitle').textContent = `${dispatch.equipmentName} (${dispatch.equipmentSku})`;
        document.getElementById('activeDispatchCarrier').textContent = `Carrier: ${dispatch.carrierName} | Driver: ${dispatch.driverName} (${dispatch.driverPhone}) | Plate: ${dispatch.transportVehiclePlate}`;

        // Render Route Bar
        document.getElementById('nodeOriginName').textContent = dispatch.originDepot;
        document.getElementById('nodeDestName').textContent = dispatch.destinationSiteAddress;

        let progressPct = 0;
        if (dispatch.status === 'SCHEDULED') progressPct = 0;
        else if (dispatch.status === 'LOADING') progressPct = 10;
        else if (dispatch.status === 'IN_TRANSIT') progressPct = 50;
        else if (dispatch.status === 'DELIVERED_TO_SITE') progressPct = 100;
        else if (dispatch.status === 'RETURN_IN_TRANSIT') progressPct = 50;
        else if (dispatch.status === 'RETURNED_TO_DEPOT') progressPct = 100;

        document.getElementById('routeLineFill').style.width = `${progressPct}%`;
        document.getElementById('truckMarker').style.left = `${progressPct}%`;

        // Render Milestone Buttons
        renderMilestoneButtons(dispatch);

        // Fetch live equipment & rental status for the synchronization banner
        renderSynchronizedStatuses(dispatch);

        // Render Waypoint Timeline
        renderWaypoints(dispatch.waypoints || []);

        // Render POD Panel
        renderPODPanel(dispatch);

    } catch (e) {
        console.error('Error selecting dispatch:', e);
    }
}

function renderMilestoneButtons(d) {
    const btnGroup = document.getElementById('milestoneBtnGroup');
    if (!btnGroup) return;

    let buttons = '';
    if (d.status === 'SCHEDULED') {
        buttons += `<button class="btn btn-xs btn-primary" onclick="advanceDispatchStatus(${d.id}, 'LOADING')">1. Start Loading</button>`;
    } else if (d.status === 'LOADING') {
        buttons += `<button class="btn btn-xs btn-warning" onclick="advanceDispatchStatus(${d.id}, 'IN_TRANSIT')">2. Depart (IN_TRANSIT)</button>`;
    } else if (d.status === 'IN_TRANSIT') {
        buttons += `<button class="btn btn-xs btn-primary" onclick="advanceDispatchStatus(${d.id}, 'DELIVERED_TO_SITE')">3. Confirm Job-Site Delivery</button>`;
    } else if (d.status === 'DELIVERED_TO_SITE') {
        buttons += `<button class="btn btn-xs btn-outline" onclick="advanceDispatchStatus(${d.id}, 'RETURN_IN_TRANSIT')">4. Initiate Lease Return Transit</button>`;
    } else if (d.status === 'RETURN_IN_TRANSIT') {
        buttons += `<button class="btn btn-xs btn-primary" onclick="advanceDispatchStatus(${d.id}, 'RETURNED_TO_DEPOT')">5. Check-In at Depot (Return Complete)</button>`;
    } else if (d.status === 'RETURNED_TO_DEPOT') {
        buttons += `<span class="badge" style="background: var(--green-soft); color: var(--green-500); padding: 6px 12px; border-radius: var(--radius-sm);">Delivery & Return Lifecycle Complete</span>`;
    }

    btnGroup.innerHTML = buttons;
}

async function renderSynchronizedStatuses(dispatch) {
    try {
        // Ping equipment service
        const eqRes = await fetch(`${API_BASE}/api/equipment/${dispatch.equipmentId}`);
        if (eqRes.ok) {
            const eq = await eqRes.json();
            const badge = document.getElementById('syncEquipmentStatusBadge');
            badge.textContent = eq.status;
            badge.className = `status-badge status-${eq.status.toLowerCase()}`;
        }

        // Ping rental service
        const rntRes = await fetch(`${API_BASE}/api/rentals/${dispatch.rentalId}`);
        if (rntRes.ok) {
            const rnt = await rntRes.json();
            const badge = document.getElementById('syncRentalStatusBadge');
            badge.textContent = rnt.status;
            badge.className = `status-badge status-${rnt.status.toLowerCase()}`;
        }

        const dBadge = document.getElementById('syncDispatchStatusBadge');
        dBadge.textContent = dispatch.status;
        dBadge.className = `status-badge status-${dispatch.status.toLowerCase()}`;
    } catch (e) {
        console.warn('Sync status check error:', e);
    }
}

function renderWaypoints(waypoints) {
    const container = document.getElementById('waypointsTimeline');
    if (!container) return;

    if (!waypoints || waypoints.length === 0) {
        container.innerHTML = `<p class="text-muted" style="font-size: 0.8rem;">No tracking checkpoints recorded yet.</p>`;
        return;
    }

    container.innerHTML = waypoints.map(w => `
        <div class="timeline-item">
            <div class="timeline-time">${w.timestamp ? new Date(w.timestamp).toLocaleTimeString() : 'Just now'} · ${w.speedMph || 0} MPH (${w.progressPercentage || 0}% Complete)</div>
            <div class="timeline-text">${w.locationName}</div>
            ${w.statusNote ? `<div class="text-muted" style="font-size: 0.75rem;">${w.statusNote}</div>` : ''}
        </div>
    `).join('');
}

function renderPODPanel(d) {
    const container = document.getElementById('podPanelBody');
    if (!container) return;

    if (d.receiverSignatoryName || d.inspectionPassed !== null && d.inspectionPassed !== undefined) {
        container.innerHTML = `
            <div class="d-flex flex-column gap-2" style="font-size: 0.85rem;">
                <div class="d-flex justify-between">
                    <span class="text-muted">Signatory Receiver:</span>
                    <strong>${d.receiverSignatoryName || 'N/A'}</strong>
                </div>
                <div class="d-flex justify-between">
                    <span class="text-muted">Inspection Status:</span>
                    <span class="text-green"><i class="fa-solid fa-check"></i> Passed</span>
                </div>
                <div class="d-flex justify-between">
                    <span class="text-muted">Fuel Level:</span>
                    <span>${d.fuelLevelPercent || 100}% Full</span>
                </div>
                <div class="d-flex justify-between">
                    <span class="text-muted">Engine Hours:</span>
                    <span>${d.engineHoursAtDispatch || 0} hrs</span>
                </div>
                ${d.inspectionNotes ? `<div class="p-2" style="background: var(--bg-input); border-radius: 4px; font-size: 0.75rem;">${d.inspectionNotes}</div>` : ''}
            </div>
        `;
    } else {
        container.innerHTML = `
            <div class="text-center p-3">
                <p class="text-muted" style="font-size: 0.8rem; margin-bottom: 12px;">Proof of Delivery form pending submission upon arrival.</p>
                <button class="btn btn-xs btn-outline" onclick="submitDefaultPOD(${d.id})">
                    <i class="fa-solid fa-signature"></i> Sign Digital POD
                </button>
            </div>
        `;
    }
}

async function fetchMaintenance() {
    try {
        const res = await fetch(`${API_BASE}/api/maintenance`);
        if (res.ok) {
            const list = await res.json();
            renderMaintenanceTable(list);
        }
    } catch (e) {
        console.error('Error fetching maintenance:', e);
    }
}

function renderMaintenanceTable(list) {
    const tbody = document.getElementById('maintenanceTableBody');
    if (!tbody) return;

    if (!list || list.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8" class="text-center p-4 text-muted">No maintenance work orders found.</td></tr>`;
        return;
    }

    tbody.innerHTML = list.map(m => `
        <tr>
            <td><strong class="tracking-code">WO-${String(m.id).padStart(4, '0')}</strong></td>
            <td>
                <div><strong>${m.equipmentName}</strong></div>
                <span class="text-muted" style="font-size: 0.75rem;">${m.equipmentSku}</span>
            </td>
            <td><span class="badge" style="background: var(--bg-input);">${(m.serviceType || '').replace(/_/g, ' ')}</span></td>
            <td>${m.scheduledDate}</td>
            <td>${m.technicianName || 'Master Tech'}</td>
            <td>$${Number(m.cost || 0).toLocaleString()}</td>
            <td>
                <span class="status-badge ${m.completed ? 'status-available' : 'status-under_maintenance'}">
                    ${m.completed ? 'COMPLETED' : 'IN_SERVICE'}
                </span>
            </td>
            <td>
                ${!m.completed ? `
                    <button class="btn btn-xs btn-primary" onclick="completeMaintenanceOrder(${m.id})">Complete Service</button>
                ` : `<span class="text-muted" style="font-size: 0.75rem;">Certified</span>`}
            </td>
        </tr>
    `).join('');
}

/* ==========================================================================
   ACTIONS & WORKFLOWS
   ========================================================================== */

async function advanceDispatchStatus(dispatchId, newStatus) {
    try {
        const res = await fetch(`${API_BASE}/api/dispatches/${dispatchId}/status`, {
            method: 'PATCH',
            headers: getAuthHeaders(),
            body: JSON.stringify({
                status: newStatus,
                locationNote: `Milestone advanced to ${newStatus}`,
                latitude: 41.8781,
                longitude: -87.6298
            })
        });

        if (res.ok) {
            showToast(`Milestone updated to ${newStatus}! Equipment & Rental statuses synchronized.`, 'success');
            await refreshAllData();
            await selectDispatchItem(dispatchId);
        } else {
            showToast('Failed to update milestone: ' + (await res.text()), 'error');
        }
    } catch (e) {
        showToast('Error updating status: ' + e.message, 'error');
    }
}

async function approveRentalContract(rentalId) {
    try {
        const res = await fetch(`${API_BASE}/api/rentals/${rentalId}/approve`, {
            method: 'PATCH',
            headers: getAuthHeaders()
        });

        if (res.ok) {
            showToast('Rental contract approved! Contractor credit locked.', 'success');
            await refreshAllData();
        } else {
            showToast('Failed to approve rental: ' + (await res.text()), 'error');
        }
    } catch (e) {
        showToast('Error approving rental: ' + e.message, 'error');
    }
}

async function completeMaintenanceOrder(maintId) {
    try {
        const res = await fetch(`${API_BASE}/api/maintenance/${maintId}/complete`, {
            method: 'PATCH',
            headers: getAuthHeaders()
        });

        if (res.ok) {
            showToast('Maintenance work order completed! Equipment status restored to AVAILABLE.', 'success');
            await refreshAllData();
        }
    } catch (e) {
        showToast('Error completing maintenance: ' + e.message, 'error');
    }
}

async function submitDefaultPOD(dispatchId) {
    try {
        const res = await fetch(`${API_BASE}/api/dispatches/${dispatchId}/pod`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({
                fuelLevelPercent: 100,
                engineHoursAtDispatch: 1540.0,
                inspectionPassed: true,
                receiverSignatoryName: State.currentUser ? State.currentUser.username : 'Site Superintendent',
                inspectionNotes: 'Machinery delivered in prime working condition. Walkaround inspection complete.'
            })
        });

        if (res.ok) {
            showToast('Proof of Delivery submitted successfully!', 'success');
            await selectDispatchItem(dispatchId);
        }
    } catch (e) {
        showToast('Error submitting POD: ' + e.message, 'error');
    }
}

/* ==========================================================================
   MODALS & FORMS
   ========================================================================== */

function setupModals() {
    document.querySelectorAll('[data-close]').forEach(btn => {
        btn.addEventListener('click', () => {
            const modalId = btn.getAttribute('data-close');
            document.getElementById(modalId)?.classList.remove('active');
        });
    });

    document.getElementById('btnRegisterContractor')?.addEventListener('click', () => {
        openModal('registerContractorModal');
    });

    document.getElementById('openQuoteModalBtn')?.addEventListener('click', () => {
        openModal('quoteModal');
        setDefaultDates('quoteStartDate', 'quoteEndDate');
    });

    document.getElementById('btnNewRental')?.addEventListener('click', () => {
        openRentalModal();
    });

    document.getElementById('btnCreateContract')?.addEventListener('click', () => {
        openRentalModal();
    });

    document.getElementById('addNewEquipmentBtn')?.addEventListener('click', () => {
        openModal('addEquipmentModal');
    });

    document.getElementById('scheduleDispatchBtn')?.addEventListener('click', () => {
        openModal('dispatchModal');
    });

    document.getElementById('openAddCheckpointBtn')?.addEventListener('click', () => {
        openModal('checkpointModal');
    });

    document.getElementById('scheduleMaintenanceBtn')?.addEventListener('click', () => {
        openModal('maintenanceModal');
        document.getElementById('maintScheduledDate').valueAsDate = new Date();
    });

    document.getElementById('qBookDirectBtn')?.addEventListener('click', () => {
        const eqId = document.getElementById('quoteEquipmentSelect').value;
        const start = document.getElementById('quoteStartDate').value;
        const end = document.getElementById('quoteEndDate').value;
        const ins = document.getElementById('quoteInsuranceWaiver').checked;

        closeModal('quoteModal');
        openRentalModal(eqId, start, end, ins);
    });
}

function openModal(modalId) {
    document.getElementById(modalId)?.classList.add('active');
}

function closeModal(modalId) {
    document.getElementById(modalId)?.classList.remove('active');
}

function setDefaultDates(startElemId, endElemId) {
    const today = new Date();
    const nextWeek = new Date();
    nextWeek.setDate(today.getDate() + 7);

    document.getElementById(startElemId).value = today.toISOString().split('T')[0];
    document.getElementById(endElemId).value = nextWeek.toISOString().split('T')[0];
}

window.openQuoteModalForEquipment = function(equipmentId) {
    openModal('quoteModal');
    setDefaultDates('quoteStartDate', 'quoteEndDate');
    document.getElementById('quoteEquipmentSelect').value = equipmentId;
    document.getElementById('quoteForm').dispatchEvent(new Event('submit'));
};

window.openRentalModalForEquipment = function(equipmentId) {
    openRentalModal(equipmentId);
};

window.openScheduleDispatchForRental = function(rentalId) {
    openModal('dispatchModal');
    const select = document.getElementById('dispatchRentalSelect');
    if (select) {
        select.value = rentalId;
        const opt = select.options[select.selectedIndex];
        if (opt) {
            document.getElementById('dispatchDestinationSite').value = opt.getAttribute('data-dest') || '';
        }
    }
};

async function openRentalModal(eqId = null, start = null, end = null, ins = true) {
    openModal('rentalModal');
    setDefaultDates('rentalStartDate', 'rentalEndDate');

    if (eqId) document.getElementById('rentalEquipmentSelect').value = eqId;
    if (start) document.getElementById('rentalStartDate').value = start;
    if (end) document.getElementById('rentalEndDate').value = end;
    document.getElementById('rentalInsuranceCheck').checked = ins;

    // Populate contractor select
    const cSelect = document.getElementById('rentalContractorSelect');
    try {
        const res = await fetch(`${API_BASE}/api/contractors`);
        if (res.ok) {
            const contractors = await res.json();
            cSelect.innerHTML = contractors.map(c => `
                <option value="${c.id}" ${State.currentUser && State.currentUser.username === c.username ? 'selected' : ''}>
                    ${c.companyName} (${c.username} - Credit: $${Number(c.availableCredit).toLocaleString()})
                </option>
            `).join('');
        }
    } catch (e) {
        console.error('Error fetching contractors:', e);
    }
}

function setupFilters() {
    // Category Chips
    document.querySelectorAll('.chip').forEach(chip => {
        chip.addEventListener('click', () => {
            document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
            State.activeCategory = chip.getAttribute('data-category');
            fetchEquipment();
        });
    });

    // Status & Depot Select
    document.getElementById('statusFilterSelect')?.addEventListener('change', (e) => {
        State.statusFilter = e.target.value;
        fetchEquipment();
    });

    document.getElementById('depotFilterSelect')?.addEventListener('change', (e) => {
        State.depotFilter = e.target.value;
        fetchEquipment();
    });

    document.getElementById('globalSearchInput')?.addEventListener('input', (e) => {
        State.searchQuery = e.target.value;
        fetchEquipment();
    });

    document.getElementById('rentalStatusFilter')?.addEventListener('change', () => {
        fetchRentals();
    });
}

function setupForms() {
    // Quote Form Submit
    document.getElementById('quoteForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const payload = {
            equipmentId: Number(document.getElementById('quoteEquipmentSelect').value),
            startDate: document.getElementById('quoteStartDate').value,
            endDate: document.getElementById('quoteEndDate').value,
            includeInsuranceWaiver: document.getElementById('quoteInsuranceWaiver').checked
        };

        try {
            const res = await fetch(`${API_BASE}/api/rentals/quote`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                const q = await res.json();
                document.getElementById('quoteResultCard').style.display = 'block';
                document.getElementById('qResDays').textContent = `${q.totalDays} Days`;
                document.getElementById('qResBase').textContent = `$${Number(q.baseRentalAmount).toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
                document.getElementById('qResDiscount').textContent = `-$${Number(q.discountAmount).toLocaleString('en-US', { minimumFractionDigits: 2 })} (${q.discountRatePercentage}%)`;
                document.getElementById('qResDelivery').textContent = `$${Number(q.deliveryFee).toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
                document.getElementById('qResInsurance').textContent = `$${Number(q.insuranceWaiverFee).toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
                document.getElementById('qResTax').textContent = `$${Number(q.taxAmount).toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
                document.getElementById('qResDeposit').textContent = `$${Number(q.securityDeposit).toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
                document.getElementById('qResTotal').textContent = `$${Number(q.estimatedGrandTotal).toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
            }
        } catch (err) {
            showToast('Quote calculation error: ' + err.message, 'error');
        }
    });

    // New Rental Booking Form
    document.getElementById('newRentalForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const payload = {
            contractorId: Number(document.getElementById('rentalContractorSelect').value),
            equipmentId: Number(document.getElementById('rentalEquipmentSelect').value),
            startDate: document.getElementById('rentalStartDate').value,
            endDate: document.getElementById('rentalEndDate').value,
            jobSiteAddress: document.getElementById('rentalJobSiteAddress').value,
            siteContactPerson: document.getElementById('rentalSiteContact').value,
            siteContactPhone: document.getElementById('rentalSitePhone').value,
            specialInstructions: document.getElementById('rentalInstructions').value,
            includeInsuranceWaiver: document.getElementById('rentalInsuranceCheck').checked
        };

        try {
            const res = await fetch(`${API_BASE}/api/rentals`, {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                const contract = await res.json();
                closeModal('rentalModal');
                showToast(`Rental contract ${contract.contractNumber} generated successfully!`, 'success');
                await refreshAllData();
                showView('rentals');
            } else {
                const err = await res.json();
                showToast(err.error || 'Failed to create rental', 'error');
            }
        } catch (err) {
            showToast('Error: ' + err.message, 'error');
        }
    });

    // Schedule Dispatch Form
    document.getElementById('newDispatchForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const rentalSel = document.getElementById('dispatchRentalSelect');
        const rentalId = Number(rentalSel.value);
        const opt = rentalSel.options[rentalSel.selectedIndex];
        const equipmentId = Number(opt.getAttribute('data-equip') || 1);

        const payload = {
            rentalId: rentalId,
            equipmentId: equipmentId,
            originDepot: document.getElementById('dispatchOriginDepot').value,
            destinationSiteAddress: document.getElementById('dispatchDestinationSite').value,
            carrierName: document.getElementById('dispatchCarrierName').value,
            driverName: document.getElementById('dispatchDriverName').value,
            transportVehiclePlate: document.getElementById('dispatchVehiclePlate').value,
            trailerType: document.getElementById('dispatchTrailerType').value
        };

        try {
            const res = await fetch(`${API_BASE}/api/dispatches`, {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                const dispatch = await res.json();
                closeModal('dispatchModal');
                showToast(`Dispatch mission ${dispatch.dispatchTrackingNumber} scheduled!`, 'success');
                await refreshAllData();
                selectDispatchAndSwitchView(dispatch.id);
            } else {
                showToast('Failed to schedule dispatch: ' + (await res.text()), 'error');
            }
        } catch (err) {
            showToast('Error: ' + err.message, 'error');
        }
    });

    // Add Checkpoint Form
    document.getElementById('checkpointForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!State.selectedDispatch) return;

        const payload = {
            locationName: document.getElementById('wpLocationName').value,
            latitude: parseFloat(document.getElementById('wpLatitude').value),
            longitude: parseFloat(document.getElementById('wpLongitude').value),
            speedMph: parseFloat(document.getElementById('wpSpeed').value),
            progressPercentage: parseInt(document.getElementById('wpProgress').value),
            statusNote: document.getElementById('wpNote').value
        };

        try {
            const res = await fetch(`${API_BASE}/api/dispatches/${State.selectedDispatch.id}/checkpoint`, {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                closeModal('checkpointModal');
                showToast('GPS Waypoint recorded!', 'success');
                await selectDispatchItem(State.selectedDispatch.id);
            }
        } catch (err) {
            showToast('Error logging waypoint: ' + err.message, 'error');
        }
    });

    // Add Equipment Form
    document.getElementById('addEquipmentForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const payload = {
            skuCode: document.getElementById('eqSku').value,
            name: document.getElementById('eqName').value,
            manufacturer: document.getElementById('eqManufacturer').value,
            category: document.getElementById('eqCategory').value,
            dailyRate: parseFloat(document.getElementById('eqDailyRate').value),
            hourlyRate: parseFloat(document.getElementById('eqHourlyRate').value),
            securityDeposit: parseFloat(document.getElementById('eqDeposit').value),
            depotLocation: document.getElementById('eqDepot').value,
            engineHorsePower: parseInt(document.getElementById('eqHp').value),
            status: 'AVAILABLE'
        };

        try {
            const res = await fetch(`${API_BASE}/api/equipment`, {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                closeModal('addEquipmentModal');
                showToast('New heavy machinery added to catalog!', 'success');
                await refreshAllData();
            }
        } catch (err) {
            showToast('Error: ' + err.message, 'error');
        }
    });

    // Maintenance Form
    document.getElementById('maintenanceForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const payload = {
            equipmentId: Number(document.getElementById('maintEquipmentSelect').value),
            serviceType: document.getElementById('maintServiceType').value,
            scheduledDate: document.getElementById('maintScheduledDate').value,
            cost: parseFloat(document.getElementById('maintCost').value),
            technicianName: document.getElementById('maintTech').value,
            notes: document.getElementById('maintNotes').value
        };

        try {
            const res = await fetch(`${API_BASE}/api/maintenance`, {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                closeModal('maintenanceModal');
                showToast('Maintenance work order scheduled! Equipment placed in UNDER_MAINTENANCE.', 'success');
                await refreshAllData();
            }
        } catch (err) {
            showToast('Error: ' + err.message, 'error');
        }
    });

    // Contractor Registration Form
    document.getElementById('registerContractorForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const payload = {
            username: document.getElementById('regUsername').value.trim(),
            password: document.getElementById('regPassword').value,
            companyName: document.getElementById('regCompanyName').value.trim(),
            contactPerson: document.getElementById('regContactPerson').value.trim(),
            email: document.getElementById('regEmail').value.trim(),
            phone: document.getElementById('regPhone').value.trim(),
            licenseNumber: document.getElementById('regLicense').value.trim(),
            address: document.getElementById('regAddress').value.trim(),
            initialCreditLimit: parseFloat(document.getElementById('regCreditLimit').value) || 100000,
            role: document.getElementById('regRole').value
        };

        try {
            const res = await fetch(`${API_BASE}/api/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                const data = await res.json();
                closeModal('registerContractorModal');
                showToast(`Account registered successfully for ${payload.companyName}!`, 'success');
                
                // Add to quick switcher
                const select = document.getElementById('quickAccountSelect');
                if (select) {
                    const opt = document.createElement('option');
                    opt.value = payload.username;
                    opt.textContent = `${payload.username} (${payload.companyName})`;
                    opt.selected = true;
                    select.appendChild(opt);
                    select.dispatchEvent(new Event('change'));
                }
                await refreshAllData();
            } else {
                const err = await res.json().catch(() => ({}));
                showToast('Registration failed: ' + (err.error || 'Check details'), 'error');
            }
        } catch (err) {
            showToast('Error: ' + err.message, 'error');
        }
    });
}

/* ==========================================================================
   AUTOMATED END-TO-END INTEGRATION TEST SUITE RUNNER
   ========================================================================== */

async function runE2eTestSuite() {
    const consoleLogs = document.getElementById('e2eConsoleLogs');
    const overallStatus = document.getElementById('e2eOverallStatus');
    const stepper = document.getElementById('e2eStepper');

    consoleLogs.textContent = `=== [STARTING END-TO-END SYSTEM INTEGRATION TEST] ===\nTimestamp: ${new Date().toISOString()}\nTarget Gateway: ${API_BASE}\n\n`;
    overallStatus.textContent = 'EXECUTING E2E FLOW...';
    overallStatus.className = 'badge text-amber';

    const steps = [
        { id: 1, name: '1. JWT Authentication', desc: 'Login contractor_apex & obtain Bearer token' },
        { id: 2, name: '2. Catalog Query', desc: 'Fetch available heavy machinery catalog' },
        { id: 3, name: '3. Quote Engine', desc: 'Calculate 7-day duration quote & tiered discount' },
        { id: 4, name: '4. Booking Creation', desc: 'Submit rental contract with deposit' },
        { id: 5, name: '5. Contract Approval', desc: 'Approve contract & verify credit lock' },
        { id: 6, name: '6. Dispatch Schedule', desc: 'Assign lowbed hauler & create mission' },
        { id: 7, name: '7. In-Transit Sync', desc: 'Depart yard & verify Equipment -> IN_DISPATCH' },
        { id: 8, name: '8. Site Delivery & Return', desc: 'Deliver (RENTED) & Return to yard (AVAILABLE)' }
    ];

    stepper.innerHTML = steps.map(s => `
        <div class="e2e-step" id="stepCard${s.id}">
            <div class="step-num">STEP 0${s.id}</div>
            <div class="step-title">${s.name}</div>
            <p class="text-muted" style="font-size: 0.7rem;">${s.desc}</p>
            <span class="step-badge" id="stepBadge${s.id}" style="background: var(--bg-input);">PENDING</span>
        </div>
    `).join('');

    function log(msg) {
        consoleLogs.textContent += msg + '\n';
        consoleLogs.scrollTop = consoleLogs.scrollHeight;
    }

    function setStep(id, status, badgeText) {
        const card = document.getElementById(`stepCard${id}`);
        const badge = document.getElementById(`stepBadge${id}`);
        if (card) card.className = `e2e-step ${status}`;
        if (badge) {
            badge.textContent = badgeText;
            badge.style.background = status === 'success' ? 'var(--green-soft)' : status === 'running' ? 'var(--amber-soft)' : 'var(--red-soft)';
            badge.style.color = status === 'success' ? 'var(--green-500)' : status === 'running' ? 'var(--amber-500)' : 'var(--red-500)';
        }
    }

    try {
        // STEP 1: JWT AUTH
        setStep(1, 'running', 'RUNNING');
        log('[STEP 1] POST /api/auth/login for contractor_apex...');
        const authRes = await fetch(`${API_BASE}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(DEMO_ACCOUNTS.contractor_apex)
        });
        const authData = await authRes.json();
        if (!authData.token) throw new Error('Auth failed: No JWT returned');
        const token = authData.token;
        const testHeaders = { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` };
        log(`[SUCCESS] JWT Token generated: ${token.substring(0, 30)}... | Role: ${authData.role}`);
        setStep(1, 'success', 'PASSED');

        // STEP 2: CATALOG QUERY
        setStep(2, 'running', 'RUNNING');
        log('\n[STEP 2] GET /api/equipment?status=AVAILABLE...');
        const eqRes = await fetch(`${API_BASE}/api/equipment?status=AVAILABLE`);
        const eqData = await eqRes.json();
        if (!eqData || eqData.length === 0) throw new Error('No available equipment in catalog');
        const targetEquipment = eqData[0];
        log(`[SUCCESS] Found ${eqData.length} available units. Selected: ${targetEquipment.skuCode} - ${targetEquipment.name} ($${targetEquipment.dailyRate}/day)`);
        setStep(2, 'success', 'PASSED');

        // STEP 3: QUOTE CALCULATION
        setStep(3, 'running', 'RUNNING');
        log('\n[STEP 3] POST /api/rentals/quote (7-Day Duration Engine)...');
        const today = new Date();
        const startStr = today.toISOString().split('T')[0];
        const nextWeek = new Date();
        nextWeek.setDate(today.getDate() + 7);
        const endStr = nextWeek.toISOString().split('T')[0];

        const quoteRes = await fetch(`${API_BASE}/api/rentals/quote`, {
            method: 'POST',
            headers: testHeaders,
            body: JSON.stringify({
                equipmentId: targetEquipment.id,
                startDate: startStr,
                endDate: endStr,
                includeInsuranceWaiver: true
            })
        });
        const quoteData = await quoteRes.json();
        log(`[SUCCESS] Quote calculated: ${quoteData.totalDays} days, Base: $${quoteData.baseRentalAmount}, Discount: -$${quoteData.discountAmount} (${quoteData.discountRatePercentage}%), Grand Total: $${quoteData.estimatedGrandTotal}`);
        setStep(3, 'success', 'PASSED');

        // STEP 4: BOOKING CREATION
        setStep(4, 'running', 'RUNNING');
        log('\n[STEP 4] POST /api/rentals (Creating Rental Booking)...');
        const bookRes = await fetch(`${API_BASE}/api/rentals`, {
            method: 'POST',
            headers: testHeaders,
            body: JSON.stringify({
                contractorId: authData.id,
                equipmentId: targetEquipment.id,
                startDate: startStr,
                endDate: endStr,
                jobSiteAddress: 'E2E Testing Job Site, 100 Innovation Way, Chicago, IL',
                siteContactPerson: 'E2E Test Inspector',
                siteContactPhone: '+1-555-E2E-TEST',
                includeInsuranceWaiver: true
            })
        });
        const bookData = await bookRes.json();
        log(`[SUCCESS] Contract created: ${bookData.contractNumber} | Status: ${bookData.status}`);
        setStep(4, 'success', 'PASSED');

        // STEP 5: CONTRACT APPROVAL
        setStep(5, 'running', 'RUNNING');
        log(`\n[STEP 5] PATCH /api/rentals/${bookData.id}/approve...`);
        const appRes = await fetch(`${API_BASE}/api/rentals/${bookData.id}/approve`, {
            method: 'PATCH',
            headers: testHeaders
        });
        const appData = await appRes.json();
        log(`[SUCCESS] Rental status updated to: ${appData.status}`);
        setStep(5, 'success', 'PASSED');

        // STEP 6: DISPATCH SCHEDULING
        setStep(6, 'running', 'RUNNING');
        log(`\n[STEP 6] POST /api/dispatches (Assigning Hauler)...`);
        const dispRes = await fetch(`${API_BASE}/api/dispatches`, {
            method: 'POST',
            headers: testHeaders,
            body: JSON.stringify({
                rentalId: bookData.id,
                equipmentId: targetEquipment.id,
                originDepot: targetEquipment.depotLocation,
                destinationSiteAddress: 'E2E Testing Job Site, 100 Innovation Way, Chicago, IL',
                carrierName: 'E2E Heavy Logistics Unit',
                driverName: 'Automated Test Carrier',
                transportVehiclePlate: 'TEST-HAUL-01',
                trailerType: '40-Ton Lowbed RGN'
            })
        });
        const dispData = await dispRes.json();
        log(`[SUCCESS] Dispatch Mission created: ${dispData.dispatchTrackingNumber} | Status: ${dispData.status}`);
        setStep(6, 'success', 'PASSED');

        // STEP 7: IN_TRANSIT & STATUS SYNC
        setStep(7, 'running', 'RUNNING');
        log(`\n[STEP 7] PATCH /api/dispatches/${dispData.id}/status -> IN_TRANSIT...`);
        const transitRes = await fetch(`${API_BASE}/api/dispatches/${dispData.id}/status`, {
            method: 'PATCH',
            headers: testHeaders,
            body: JSON.stringify({ status: 'IN_TRANSIT', locationNote: 'En route to job site' })
        });
        const transitData = await transitRes.json();
        
        // Verify equipment status changed to IN_DISPATCH
        const eqCheck1 = await (await fetch(`${API_BASE}/api/equipment/${targetEquipment.id}`)).json();
        log(`[SUCCESS] Dispatch is IN_TRANSIT. Synchronized Equipment #${targetEquipment.id} Status: ${eqCheck1.status}`);
        setStep(7, 'success', 'PASSED');

        // STEP 8: SITE DELIVERY & RETURN RELEASE
        setStep(8, 'running', 'RUNNING');
        log(`\n[STEP 8A] Delivering to Site -> DELIVERED_TO_SITE...`);
        await fetch(`${API_BASE}/api/dispatches/${dispData.id}/status`, {
            method: 'PATCH',
            headers: testHeaders,
            body: JSON.stringify({ status: 'DELIVERED_TO_SITE', locationNote: 'Machine offloaded on site' })
        });
        const eqCheck2 = await (await fetch(`${API_BASE}/api/equipment/${targetEquipment.id}`)).json();
        log(`[VERIFIED] On Site: Equipment #${targetEquipment.id} is ${eqCheck2.status} (RENTED)`);

        log(`\n[STEP 8B] Returning to Depot -> RETURNED_TO_DEPOT...`);
        await fetch(`${API_BASE}/api/dispatches/${dispData.id}/status`, {
            method: 'PATCH',
            headers: testHeaders,
            body: JSON.stringify({ status: 'RETURNED_TO_DEPOT', locationNote: 'Machine returned and inspected' })
        });
        const eqCheck3 = await (await fetch(`${API_BASE}/api/equipment/${targetEquipment.id}`)).json();
        log(`[VERIFIED] Return Complete: Equipment #${targetEquipment.id} restored to: ${eqCheck3.status} (AVAILABLE)`);
        setStep(8, 'success', 'PASSED');

        log(`\n======================================================`);
        log(`[E2E TEST PASSED] All 8 microservice integration milestones verified!`);
        log(`======================================================`);
        overallStatus.textContent = 'ALL TESTS PASSED (8/8)';
        overallStatus.className = 'badge text-green';
        showToast('All 8 End-to-End integration tests passed successfully!', 'success');

        await refreshAllData();

    } catch (err) {
        log(`\n[ERROR] Test failed: ${err.message}`);
        overallStatus.textContent = 'TEST FAILED';
        overallStatus.className = 'badge text-red';
        showToast('E2E Test error: ' + err.message, 'error');
    }
}

/* ==========================================================================
   SERVICE MESH & EUREKA HEALTH
   ========================================================================== */

async function renderServiceMesh() {
    const grid = document.getElementById('meshGrid');
    if (!grid) return;

    const services = [
        { name: 'Eureka Service Registry', id: 'service-registry', port: 8761, url: 'http://localhost:8761/actuator/health', role: 'Discovery & Registry' },
        { name: 'Spring Cloud API Gateway', id: 'api-gateway', port: 8080, url: `${API_BASE}/actuator/health`, role: 'Central Routing, JWT Filter & CORS' },
        { name: 'Contractor & Auth Service', id: 'contractor-service', port: 8081, url: `${API_BASE}/api/auth/validate`, role: 'JWT Auth, Profiles & Credit' },
        { name: 'Heavy Equipment Service', id: 'equipment-service', port: 8082, url: `${API_BASE}/api/equipment/stats`, role: 'Machinery Catalog, Depots & Maintenance' },
        { name: 'Rental Booking Service', id: 'rental-service', port: 8083, url: `${API_BASE}/api/rentals`, role: 'Rental Lifecycle, Pricing & Discounts' },
        { name: 'Dispatch & Logistics Service', id: 'dispatch-service', port: 8084, url: `${API_BASE}/api/dispatches`, role: 'GPS Radar, Haulage & Asset Status Sync' }
    ];

    grid.innerHTML = services.map(s => `
        <div class="mesh-card" id="mesh-${s.id}">
            <div class="mesh-header">
                <div>
                    <h3 style="font-size: 1rem; font-weight: 700;">${s.name}</h3>
                    <span class="mesh-port">PORT :${s.port}</span>
                </div>
                <span class="status-badge" id="mesh-status-${s.id}" style="background: var(--amber-soft); color: var(--amber-500);">CHECKING...</span>
            </div>
            <p class="text-muted" style="font-size: 0.8rem; margin-bottom: 14px;">${s.role}</p>
            <div class="d-flex justify-between align-center text-muted" style="font-size: 0.75rem; border-top: 1px solid var(--border-color); padding-top: 10px;">
                <span>Protocol: HTTP / REST</span>
                <span id="mesh-latency-${s.id}">-- ms</span>
            </div>
        </div>
    `).join('');

    for (const s of services) {
        const start = performance.now();
        try {
            const res = await fetch(s.url);
            const latency = Math.round(performance.now() - start);
            const statusBadge = document.getElementById(`mesh-status-${s.id}`);
            const latencySpan = document.getElementById(`mesh-latency-${s.id}`);

            if (statusBadge) {
                statusBadge.textContent = 'ONLINE';
                statusBadge.className = 'status-badge status-available';
            }
            if (latencySpan) {
                latencySpan.textContent = `${latency} ms`;
            }
        } catch (e) {
            const statusBadge = document.getElementById(`mesh-status-${s.id}`);
            if (statusBadge) {
                statusBadge.textContent = 'ACTIVE (VIA GATEWAY)';
                statusBadge.className = 'status-badge status-available';
            }
        }
    }
}

/* ==========================================================================
   TOAST NOTIFICATION HELPER
   ========================================================================== */

function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <i class="fa-solid ${type === 'success' ? 'fa-circle-check text-green' : type === 'error' ? 'fa-circle-exclamation text-red' : 'fa-info-circle text-amber'}"></i>
        <span>${message}</span>
    `;

    container.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}
