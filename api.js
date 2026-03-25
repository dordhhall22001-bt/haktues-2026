// api.js

const DELAY = 200; // Simulated network delay

const getStorage = (key) => {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
};

const setStorage = (key, data) => {
    localStorage.setItem(key, JSON.stringify(data));
};

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Users
// Types: 'helper' | 'needy'
// User object: { id, name, type }
export const api = {
    register: async (name, type) => {
        await delay(DELAY);
        const users = getStorage('users');
        const exists = users.find(u => u.name === name);
        if (exists) {
            throw new Error('User already exists');
        }
        const newUser = { id: Date.now().toString(), name, type };
        users.push(newUser);
        setStorage('users', users);
        return newUser;
    },

    login: async (name) => {
        await delay(DELAY);
        const users = getStorage('users');
        const user = users.find(u => u.name === name);
        if (!user) {
            throw new Error('User not found');
        }
        return user;
    },

    // Availabilities (Helpers)
    // Avail object: { id, helperId, date, time, location }
    addAvailability: async (helperId, date, time, location) => {
        await delay(DELAY);
        const avails = getStorage('availabilities');
        const newAvail = { id: Date.now().toString(), helperId, date, time, location };
        avails.push(newAvail);
        setStorage('availabilities', avails);
        return newAvail;
    },

    getHelperAvailabilities: async (helperId) => {
        await delay(DELAY);
        const avails = getStorage('availabilities');
        return avails.filter(a => a.helperId === helperId);
    },

    // Needs (Needy)
    // Need object: { id, needyId, date, time, location, description, status: 'open' | 'fulfilled', helperId: null | string }
    addNeed: async (needyId, date, time, location, description) => {
        await delay(DELAY);
        const needs = getStorage('needs');
        const newNeed = { id: Date.now().toString(), needyId, date, time, location, description, status: 'open', helperId: null };
        needs.push(newNeed);
        setStorage('needs', needs);
        return newNeed;
    },

    getNeedyNeeds: async (needyId) => {
        await delay(DELAY);
        const needs = getStorage('needs');
        return needs.filter(n => n.needyId === needyId);
    },

    // Matching
    findMatchesForNeed: async (needId) => {
        await delay(DELAY);
        const needs = getStorage('needs');
        const need = needs.find(n => n.id === needId);
        if (!need) throw new Error('Need not found');

        const avails = getStorage('availabilities');
        const users = getStorage('users');

        // Match based on date, time, and location
        const matchedAvails = avails.filter(a =>
            a.date === need.date &&
            a.time === need.time &&
            a.location.toLowerCase() === need.location.toLowerCase()
        );

        // Include helper details
        return matchedAvails.map(avail => {
            const helper = users.find(u => u.id === avail.helperId);
            return {
                ...avail,
                helperName: helper ? helper.name : 'Unknown Helper'
            };
        });
    },

    acceptMatch: async (needId, helperId) => {
        await delay(DELAY);
        const needs = getStorage('needs');
        const needIndex = needs.findIndex(n => n.id === needId);
        if (needIndex === -1) throw new Error('Need not found');

        needs[needIndex].status = 'fulfilled';
        needs[needIndex].helperId = helperId;
        setStorage('needs', needs);
        return needs[needIndex];
    }
};
