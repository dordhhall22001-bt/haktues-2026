export interface User {
  id: string;
  name: string;
  role: 'helper' | 'needer';
}

export interface Availability {
  id: string;
  helperId: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  location: string;
}

export interface Need {
  id: string;
  neederId: string;
  description: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  location: string;
  assignedHelperId?: string; // If matched
}

const USERS_KEY = 'app_users';
const AVAILABILITY_KEY = 'app_availability';
const NEEDS_KEY = 'app_needs';

export const db = {
  getUsers: (): User[] => {
    const data = localStorage.getItem(USERS_KEY);
    return data ? JSON.parse(data) : [];
  },
  saveUser: (user: User) => {
    const users = db.getUsers();
    users.push(user);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  },

  getAvailabilities: (): Availability[] => {
    const data = localStorage.getItem(AVAILABILITY_KEY);
    return data ? JSON.parse(data) : [];
  },
  saveAvailability: (avail: Availability) => {
    const avails = db.getAvailabilities();
    avails.push(avail);
    localStorage.setItem(AVAILABILITY_KEY, JSON.stringify(avails));
  },

  getNeeds: (): Need[] => {
    const data = localStorage.getItem(NEEDS_KEY);
    return data ? JSON.parse(data) : [];
  },
  saveNeed: (need: Need) => {
    const needs = db.getNeeds();
    needs.push(need);
    localStorage.setItem(NEEDS_KEY, JSON.stringify(needs));
  },
  updateNeed: (updatedNeed: Need) => {
    const needs = db.getNeeds();
    const index = needs.findIndex(n => n.id === updatedNeed.id);
    if (index !== -1) {
      needs[index] = updatedNeed;
      localStorage.setItem(NEEDS_KEY, JSON.stringify(needs));
    }
  },

  // Helpers for current session (mock authentication)
  getCurrentUser: (): User | null => {
    const data = sessionStorage.getItem('current_user');
    return data ? JSON.parse(data) : null;
  },
  setCurrentUser: (user: User | null) => {
    if (user) {
      sessionStorage.setItem('current_user', JSON.stringify(user));
    } else {
      sessionStorage.removeItem('current_user');
    }
  }
};
