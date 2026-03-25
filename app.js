// app.js - Main frontend logic

// State Management
let currentUser = null;
let currentViewingNeed = null;

// DOM Elements
const elements = {
    // Views
    authView: document.getElementById('auth-view'),
    helperDashboard: document.getElementById('helper-dashboard'),
    seekerDashboard: document.getElementById('seeker-dashboard'),
    matchingView: document.getElementById('matching-view'),

    // User Info
    userInfo: document.getElementById('user-info'),
    userNameDisplay: document.getElementById('user-name-display'),
    logoutBtn: document.getElementById('logout-btn'),

    // Forms
    registerForm: document.getElementById('register-form'),
    loginForm: document.getElementById('login-form'),
    addAvailabilityForm: document.getElementById('add-availability-form'),
    requestHelpForm: document.getElementById('request-help-form'),

    // Lists
    helperScheduleList: document.getElementById('helper-schedule-list'),
    seekerRequestsList: document.getElementById('seeker-requests-list'),
    matchingHelpersList: document.getElementById('matching-helpers-list'),

    // Specific Elements
    backToSeekerDashBtn: document.getElementById('back-to-seeker-dash'),
    currentNeedInfo: document.getElementById('current-need-info')
};

// Routing & View Management
function showView(viewElement) {
    const views = [elements.authView, elements.helperDashboard, elements.seekerDashboard, elements.matchingView];
    views.forEach(v => v.classList.add('hidden'));
    viewElement.classList.remove('hidden');
}

function updateUI() {
    if (currentUser) {
        elements.userInfo.classList.remove('hidden');
        elements.userNameDisplay.textContent = `Hello, ${currentUser.name} (${currentUser.role})`;

        if (currentUser.role === 'helper') {
            showView(elements.helperDashboard);
            loadHelperDashboard();
        } else if (currentUser.role === 'seeker') {
            showView(elements.seekerDashboard);
            loadSeekerDashboard();
        }
    } else {
        elements.userInfo.classList.add('hidden');
        showView(elements.authView);
    }
}

// Authentication
elements.registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('reg-name').value.trim();
    const role = document.getElementById('reg-role').value;

    try {
        currentUser = await api.registerUser(name, role);
        localStorage.setItem('helpconnect_current_user', JSON.stringify(currentUser));
        e.target.reset();
        updateUI();
    } catch (error) {
        alert(error.message);
    }
});

elements.loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('login-name').value.trim();

    try {
        currentUser = await api.loginUser(name);
        localStorage.setItem('helpconnect_current_user', JSON.stringify(currentUser));
        e.target.reset();
        updateUI();
    } catch (error) {
        alert(error.message);
    }
});

elements.logoutBtn.addEventListener('click', () => {
    currentUser = null;
    localStorage.removeItem('helpconnect_current_user');
    updateUI();
});

// Helper Dashboard Logic
async function loadHelperDashboard() {
    const availabilities = await api.getHelperAvailabilities(currentUser.id);
    elements.helperScheduleList.innerHTML = '';

    if (availabilities.length === 0) {
        elements.helperScheduleList.innerHTML = '<li>No availabilities added yet.</li>';
        return;
    }

    availabilities.forEach(avail => {
        const li = document.createElement('li');
        li.className = 'helper-item';
        li.innerHTML = `
            <strong>Date:</strong> ${avail.date} <br>
            <strong>Time:</strong> ${avail.time} <br>
            <strong>Location:</strong> ${avail.location} <br>
            <strong>Status:</strong> ${avail.booked ? '<span style="color: red;">Booked</span>' : '<span style="color: green;">Available</span>'}
        `;
        elements.helperScheduleList.appendChild(li);
    });
}

elements.addAvailabilityForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const date = document.getElementById('avail-date').value;
    const time = document.getElementById('avail-time').value;
    const location = document.getElementById('avail-location').value.trim();

    await api.addAvailability(currentUser.id, date, time, location);
    e.target.reset();
    loadHelperDashboard();
});

// Seeker Dashboard Logic
async function loadSeekerDashboard() {
    const needs = await api.getSeekerNeeds(currentUser.id);
    elements.seekerRequestsList.innerHTML = '';

    if (needs.length === 0) {
        elements.seekerRequestsList.innerHTML = '<li>No requests made yet.</li>';
        return;
    }

    needs.forEach(need => {
        const li = document.createElement('li');
        li.innerHTML = `
            <strong>Date:</strong> ${need.date} <br>
            <strong>Time:</strong> ${need.time} <br>
            <strong>Location:</strong> ${need.location} <br>
            <strong>Description:</strong> ${need.description} <br>
            <strong>Status:</strong> ${need.assignedHelperId ? `Assigned to ${need.helperName}` : 'Looking for helper'}
        `;

        if (!need.assignedHelperId) {
            const matchBtn = document.createElement('button');
            matchBtn.textContent = 'Find Matches';
            matchBtn.className = 'helper-action-btn';
            matchBtn.style.marginTop = '10px';
            matchBtn.onclick = () => openMatchingView(need);
            li.appendChild(matchBtn);
        }

        elements.seekerRequestsList.appendChild(li);
    });
}

elements.requestHelpForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const date = document.getElementById('req-date').value;
    const time = document.getElementById('req-time').value;
    const location = document.getElementById('req-location').value.trim();
    const description = document.getElementById('req-description').value.trim();

    await api.createNeed(currentUser.id, date, time, location, description);
    e.target.reset();
    loadSeekerDashboard();
});

// Matching View Logic
async function openMatchingView(need) {
    currentViewingNeed = need;
    showView(elements.matchingView);

    elements.currentNeedInfo.innerHTML = `
        <div style="background: #e9ecef; padding: 10px; border-radius: 4px; margin-bottom: 20px;">
            <h4>Matching for Request:</h4>
            <p>${need.date} at ${need.time} in ${need.location}</p>
        </div>
    `;

    elements.matchingHelpersList.innerHTML = '<li>Searching...</li>';

    const matches = await api.matchHelpers(need.date, need.time, need.location);
    elements.matchingHelpersList.innerHTML = '';

    if (matches.length === 0) {
        elements.matchingHelpersList.innerHTML = '<li>No available helpers found for this time and location.</li>';
        return;
    }

    matches.forEach(match => {
        const li = document.createElement('li');
        li.className = 'helper-item';
        li.innerHTML = `
            <strong>Helper:</strong> ${match.helperName} <br>
            <strong>Available:</strong> ${match.date} at ${match.time} <br>
            <strong>Location:</strong> ${match.location}
        `;

        const assignBtn = document.createElement('button');
        assignBtn.textContent = 'Choose Helper';
        assignBtn.className = 'helper-action-btn';
        assignBtn.style.marginTop = '10px';
        assignBtn.onclick = () => assignHelperToNeed(need.id, match.id, match.helperId);

        li.appendChild(assignBtn);
        elements.matchingHelpersList.appendChild(li);
    });
}

async function assignHelperToNeed(needId, availId, helperId) {
    try {
        await api.assignHelper(needId, availId, helperId);
        alert('Helper successfully assigned!');
        showView(elements.seekerDashboard);
        loadSeekerDashboard();
    } catch (error) {
        alert(error.message);
    }
}

elements.backToSeekerDashBtn.addEventListener('click', () => {
    currentViewingNeed = null;
    showView(elements.seekerDashboard);
    loadSeekerDashboard();
});

// Initialization
function init() {
    const savedUser = localStorage.getItem('helpconnect_current_user');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
    }
    updateUI();
}

// Start app
init();
