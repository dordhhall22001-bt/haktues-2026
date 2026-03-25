import { api } from './api.js';

// --- State ---
let currentUser = null;
let currentRole = null; // Used during auth to know which role to register as
let currentNeedId = null; // Used when viewing matches for a specific need

// --- DOM Elements ---
const views = {
    home: document.getElementById('view-home'),
    auth: document.getElementById('view-auth'),
    helper: document.getElementById('view-helper'),
    needy: document.getElementById('view-needy'),
    matches: document.getElementById('view-matches')
};

const navLogout = document.getElementById('nav-logout');

// --- View Logic ---
function showView(viewName) {
    Object.values(views).forEach(v => v.classList.add('hidden'));
    views[viewName].classList.remove('hidden');

    if (currentUser) {
        navLogout.classList.remove('hidden');
    } else {
        navLogout.classList.add('hidden');
    }
}

async function loadDashboard() {
    if (!currentUser) {
        showView('home');
        return;
    }

    if (currentUser.type === 'helper') {
        document.getElementById('helper-welcome').textContent = `Hello, ${currentUser.name}!`;
        await renderHelperAvailabilities();
        showView('helper');
    } else if (currentUser.type === 'needy') {
        document.getElementById('needy-welcome').textContent = `Hello, ${currentUser.name}!`;
        await renderNeedyNeeds();
        showView('needy');
    }
}

async function renderHelperAvailabilities() {
    const list = document.getElementById('list-availabilities');
    list.innerHTML = '<li>Loading...</li>';
    try {
        const avails = await api.getHelperAvailabilities(currentUser.id);
        if (avails.length === 0) {
            list.innerHTML = '<li>No availabilities listed yet.</li>';
            return;
        }
        list.innerHTML = '';
        avails.forEach(a => {
            const li = document.createElement('li');
            li.innerHTML = `
                <div class="item-details">
                    <strong>${a.date} at ${a.time}</strong>
                    <span>Location: ${a.location}</span>
                </div>
            `;
            list.appendChild(li);
        });
    } catch (e) {
        list.innerHTML = `<li>Error loading data: ${e.message}</li>`;
    }
}

async function renderNeedyNeeds() {
    const list = document.getElementById('list-needs');
    list.innerHTML = '<li>Loading...</li>';
    try {
        const needs = await api.getNeedyNeeds(currentUser.id);
        if (needs.length === 0) {
            list.innerHTML = '<li>No requests listed yet.</li>';
            return;
        }
        list.innerHTML = '';
        needs.forEach(n => {
            const li = document.createElement('li');
            const isFulfilled = n.status === 'fulfilled';

            li.innerHTML = `
                <div class="item-details">
                    <strong>${n.date} at ${n.time} in ${n.location}</strong>
                    <p>${n.description}</p>
                    <span class="status-badge status-${n.status}">${n.status.toUpperCase()}</span>
                </div>
            `;

            if (!isFulfilled) {
                const btn = document.createElement('button');
                btn.textContent = 'Find Helpers';
                btn.onclick = () => showMatchesForNeed(n.id, n);
                li.appendChild(btn);
            }

            list.appendChild(li);
        });
    } catch (e) {
        list.innerHTML = `<li>Error loading data: ${e.message}</li>`;
    }
}

async function showMatchesForNeed(needId, needObj) {
    currentNeedId = needId;
    document.getElementById('match-req-date').textContent = needObj.date;
    document.getElementById('match-req-time').textContent = needObj.time;
    document.getElementById('match-req-location').textContent = needObj.location;

    const list = document.getElementById('list-matches');
    list.innerHTML = '<li>Searching for helpers...</li>';
    showView('matches');

    try {
        const matches = await api.findMatchesForNeed(needId);
        if (matches.length === 0) {
            list.innerHTML = '<li>No helpers available for this time and location yet.</li>';
            return;
        }

        list.innerHTML = '';
        matches.forEach(m => {
            const li = document.createElement('li');
            li.innerHTML = `
                <div class="item-details">
                    <strong>${m.helperName}</strong>
                    <span>Available at ${m.time} in ${m.location}</span>
                </div>
            `;
            const btn = document.createElement('button');
            btn.textContent = 'Accept Helper';
            btn.onclick = () => acceptHelper(needId, m.helperId);
            li.appendChild(btn);
            list.appendChild(li);
        });
    } catch (e) {
        list.innerHTML = `<li>Error loading matches: ${e.message}</li>`;
    }
}

async function acceptHelper(needId, helperId) {
    try {
        await api.acceptMatch(needId, helperId);
        alert('Helper accepted successfully!');
        loadDashboard(); // Go back to dashboard and refresh
    } catch (e) {
        alert('Error accepting helper: ' + e.message);
    }
}

// --- User Actions & Event Listeners ---
function setupEventListeners() {
    // Navigation
    document.getElementById('btn-role-helper').addEventListener('click', () => {
        currentRole = 'helper';
        showView('auth');
    });

    document.getElementById('btn-role-needy').addEventListener('click', () => {
        currentRole = 'needy';
        showView('auth');
    });

    document.getElementById('btn-back-home').addEventListener('click', () => {
        showView('home');
    });

    document.getElementById('btn-back-needy').addEventListener('click', () => {
        showView('needy');
    });

    navLogout.addEventListener('click', () => {
        currentUser = null;
        currentRole = null;
        showView('home');
    });

    // Auth
    document.getElementById('form-login').addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('login-name').value;
        const errDiv = document.getElementById('login-error');
        errDiv.textContent = '';
        try {
            const user = await api.login(name);
            if (user.type !== currentRole) {
                throw new Error(`User is registered as ${user.type}, not ${currentRole}`);
            }
            currentUser = user;
            e.target.reset();
            loadDashboard();
        } catch (err) {
            errDiv.textContent = err.message;
        }
    });

    document.getElementById('form-register').addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('register-name').value;
        const errDiv = document.getElementById('register-error');
        errDiv.textContent = '';
        try {
            currentUser = await api.register(name, currentRole);
            e.target.reset();
            loadDashboard();
        } catch (err) {
            errDiv.textContent = err.message;
        }
    });

    // Helper Actions
    document.getElementById('form-add-availability').addEventListener('submit', async (e) => {
        e.preventDefault();
        const date = document.getElementById('avail-date').value;
        const time = document.getElementById('avail-time').value;
        const location = document.getElementById('avail-location').value;

        try {
            await api.addAvailability(currentUser.id, date, time, location);
            e.target.reset();
            renderHelperAvailabilities();
        } catch (err) {
            alert('Failed to add availability: ' + err.message);
        }
    });

    // Needy Actions
    document.getElementById('form-add-need').addEventListener('submit', async (e) => {
        e.preventDefault();
        const date = document.getElementById('need-date').value;
        const time = document.getElementById('need-time').value;
        const location = document.getElementById('need-location').value;
        const description = document.getElementById('need-description').value;

        try {
            await api.addNeed(currentUser.id, date, time, location, description);
            e.target.reset();
            renderNeedyNeeds();
        } catch (err) {
            alert('Failed to submit request: ' + err.message);
        }
    });
}

// Init
function init() {
    setupEventListeners();
    showView('home');
}

// Start app
init();
