// api.js - Mock API layer using localStorage and Promises

const USERS_KEY = 'helpconnect_users';
const AVAILABILITIES_KEY = 'helpconnect_availabilities';
const NEEDS_KEY = 'helpconnect_needs';

// Helper functions for localStorage
const getData = (key) => JSON.parse(localStorage.getItem(key) || '[]');
const setData = (key, data) => localStorage.setItem(key, JSON.stringify(data));

const api = {
    // --- User Authentication/Registration ---

    registerUser: (name, role) => {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                const users = getData(USERS_KEY);
                if (users.find(u => u.name === name)) {
                    reject(new Error("User already exists"));
                    return;
                }
                const newUser = {
                    id: Date.now().toString(),
                    name,
                    role
                };
                users.push(newUser);
                setData(USERS_KEY, users);
                resolve(newUser);
            }, 100); // Simulate network delay
        });
    },

    loginUser: (name) => {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                const users = getData(USERS_KEY);
                const user = users.find(u => u.name === name);
                if (user) {
                    resolve(user);
                } else {
                    reject(new Error("User not found"));
                }
            }, 100);
        });
    },

    // --- Helper Endpoints ---

    addAvailability: (helperId, date, time, location) => {
        return new Promise((resolve) => {
            setTimeout(() => {
                const availabilities = getData(AVAILABILITIES_KEY);
                const newAvail = {
                    id: Date.now().toString(),
                    helperId,
                    date,
                    time,
                    location,
                    booked: false
                };
                availabilities.push(newAvail);
                setData(AVAILABILITIES_KEY, availabilities);
                resolve(newAvail);
            }, 100);
        });
    },

    getHelperAvailabilities: (helperId) => {
        return new Promise((resolve) => {
            setTimeout(() => {
                const availabilities = getData(AVAILABILITIES_KEY);
                resolve(availabilities.filter(a => a.helperId === helperId));
            }, 100);
        });
    },

    // --- Seeker Endpoints ---

    createNeed: (seekerId, date, time, location, description) => {
        return new Promise((resolve) => {
            setTimeout(() => {
                const needs = getData(NEEDS_KEY);
                const newNeed = {
                    id: Date.now().toString(),
                    seekerId,
                    date,
                    time,
                    location,
                    description,
                    assignedHelperId: null,
                    assignedAvailId: null
                };
                needs.push(newNeed);
                setData(NEEDS_KEY, needs);
                resolve(newNeed);
            }, 100);
        });
    },

    getSeekerNeeds: (seekerId) => {
        return new Promise((resolve) => {
            setTimeout(() => {
                const needs = getData(NEEDS_KEY);
                const users = getData(USERS_KEY);

                // Populate helper info if assigned
                const populatedNeeds = needs.filter(n => n.seekerId === seekerId).map(need => {
                    if (need.assignedHelperId) {
                        const helper = users.find(u => u.id === need.assignedHelperId);
                        return { ...need, helperName: helper ? helper.name : 'Unknown' };
                    }
                    return need;
                });

                resolve(populatedNeeds);
            }, 100);
        });
    },

    // --- Matching Engine ---

    matchHelpers: (date, time, location) => {
        return new Promise((resolve) => {
            setTimeout(() => {
                const availabilities = getData(AVAILABILITIES_KEY);
                const users = getData(USERS_KEY);

                const matches = availabilities.filter(a =>
                    a.date === date &&
                    a.time === time &&
                    a.location.toLowerCase() === location.toLowerCase() &&
                    !a.booked
                ).map(avail => {
                    const helper = users.find(u => u.id === avail.helperId);
                    return {
                        ...avail,
                        helperName: helper ? helper.name : 'Unknown Helper'
                    };
                });

                resolve(matches);
            }, 100);
        });
    },

    assignHelper: (needId, availId, helperId) => {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                const needs = getData(NEEDS_KEY);
                const availabilities = getData(AVAILABILITIES_KEY);

                const needIndex = needs.findIndex(n => n.id === needId);
                const availIndex = availabilities.findIndex(a => a.id === availId);

                if (needIndex === -1 || availIndex === -1) {
                    reject(new Error("Need or availability not found"));
                    return;
                }

                if (availabilities[availIndex].booked) {
                    reject(new Error("This availability is already booked"));
                    return;
                }

                // Update records
                needs[needIndex].assignedHelperId = helperId;
                needs[needIndex].assignedAvailId = availId;
                availabilities[availIndex].booked = true;

                setData(NEEDS_KEY, needs);
                setData(AVAILABILITIES_KEY, availabilities);

                resolve({ success: true });
            }, 100);
        });
    }
};

window.api = api; // Expose globally for app.js
