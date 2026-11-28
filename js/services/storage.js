const LS_KEYS = {
  PREFS: 'nenda_prefs_v1',
  PROFILE: 'nenda_profile_v1',
  RECENT_SEARCHES: 'nenda_recent_searches_v1',
  SAVED_DESTINATIONS: 'nenda_saved_dests_v1',
  OCCUPIED_SEATS: 'nenda_occupied_seats_v1',
  BOOKINGS_FALLBACK: 'nenda_bookings_v1',
  CHECKLIST: 'nenda_checklist_v1',
  NOTIFICATIONS: 'nenda_notifications_v1',
  SUPPORT_INQUIRIES: 'nenda_support_v1'
};

const IDB_NAME = 'nenda_tz_db';
const IDB_VERSION = 1;
const STORE_TICKETS = 'tickets';

const DEFAULT_PREFS = {
  theme: 'light',
  lang: 'en',
  notifySms: true,
  notifyEmail: true,
  notifyBoardingAlerts: true
};

const DEFAULT_PROFILE = {
  fullName: 'Amina Hassan',
  phone: '+255714228910',
  email: 'amina.hassan@example.co.tz',
  gender: 'female',
  homeCityId: 'dar'
};

const DEFAULT_CHECKLIST = [
  { id: 'id-card', label: 'National ID (NIDA) or Passport', labelSw: 'Kitambulisho cha Taifa (NIDA) au Pasipoti', done: true },
  { id: 'qr-pass', label: 'NENDA Digital Boarding Pass downloaded offline', labelSw: 'Tiketi ya kidijitali ya NENDA imehifadhiwa', done: true },
  { id: 'luggage-tag', label: 'Check luggage weight & tag carry-on', labelSw: 'Kagua uzito wa mizigo na weka alama', done: false },
  { id: 'arrive-early', label: 'Arrive at departure terminal 35 minutes early', labelSw: 'Fika kituoni dakika 35 kabla ya safari', done: false },
  { id: 'power-cable', label: 'Pack USB-C cable & light travel jacket', labelSw: 'Beba waya wa chaji na jaketi jepesi', done: false }
];

const DEFAULT_NOTIFICATIONS = [
  {
    id: 'notif-welcome',
    title: 'Welcome to NENDA Tanzania',
    titleSw: 'Karibu NENDA Tanzania',
    body: 'All bookings, seats, and tracking run locally in browser simulation mode.',
    bodySw: 'Tiketi zote, viti na ufuatiliaji hufanya kazi ndani ya kivinjari kwa majaribio.',
    time: 'Just now',
    read: false
  },
  {
    id: 'notif-offline',
    title: 'Offline Ticket Vault Active',
    titleSw: 'Uhifadhi wa Tiketi Nje ya Mtandao Uko Tayari',
    body: 'Saved digital boarding passes remain accessible via IndexedDB without data.',
    bodySw: 'Tiketi zako zilizohifadhiwa zinapatikana kupitia IndexedDB bila intaneti.',
    time: 'Today',
    read: false
  }
];

function safeParse(raw, fallback) {
  try {
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function readLS(key, fallback) {
  return safeParse(localStorage.getItem(key), fallback);
}

function writeLS(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn('LocalStorage write warning:', err);
  }
}

function openDB() {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(IDB_NAME, IDB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_TICKETS)) {
        db.createObjectStore(STORE_TICKETS, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export const StorageService = {
  getPrefs() {
    return { ...DEFAULT_PREFS, ...readLS(LS_KEYS.PREFS, {}) };
  },

  savePrefs(partial) {
    const next = { ...this.getPrefs(), ...partial };
    writeLS(LS_KEYS.PREFS, next);
    return next;
  },

  getProfile() {
    return { ...DEFAULT_PROFILE, ...readLS(LS_KEYS.PROFILE, {}) };
  },

  saveProfile(profile) {
    const next = { ...this.getProfile(), ...profile };
    writeLS(LS_KEYS.PROFILE, next);
    return next;
  },

  getRecentSearches() {
    return readLS(LS_KEYS.RECENT_SEARCHES, []);
  },

  addRecentSearch(search) {
    const list = this.getRecentSearches().filter(
      (item) => !(item.fromId === search.fromId && item.toId === search.toId)
    );
    list.unshift({ ...search, searchedAt: new Date().toISOString() });
    writeLS(LS_KEYS.RECENT_SEARCHES, list.slice(0, 6));
  },

  getSavedDestinations() {
    return readLS(LS_KEYS.SAVED_DESTINATIONS, ['dar', 'arusha', 'mwanza']);
  },

  toggleSavedDestination(destId) {
    const list = this.getSavedDestinations();
    const exists = list.includes(destId);
    const next = exists ? list.filter((id) => id !== destId) : [destId, ...list];
    writeLS(LS_KEYS.SAVED_DESTINATIONS, next);
    return next;
  },

  getOccupiedSeatsMap() {
    return readLS(LS_KEYS.OCCUPIED_SEATS, {});
  },

  occupySeats(scheduleId, seatNumbers) {
    const map = this.getOccupiedSeatsMap();
    const existing = new Set(map[scheduleId] || []);
    seatNumbers.forEach((s) => existing.add(s));
    map[scheduleId] = Array.from(existing);
    writeLS(LS_KEYS.OCCUPIED_SEATS, map);
    return map;
  },

  releaseSeats(scheduleId, seatNumbers) {
    const map = this.getOccupiedSeatsMap();
    const current = map[scheduleId] || [];
    map[scheduleId] = current.filter((s) => !seatNumbers.includes(s));
    writeLS(LS_KEYS.OCCUPIED_SEATS, map);
  },

  getChecklist() {
    return readLS(LS_KEYS.CHECKLIST, DEFAULT_CHECKLIST);
  },

  saveChecklist(items) {
    writeLS(LS_KEYS.CHECKLIST, items);
    return items;
  },

  getNotifications() {
    return readLS(LS_KEYS.NOTIFICATIONS, DEFAULT_NOTIFICATIONS);
  },

  addNotification(notif) {
    const list = this.getNotifications();
    list.unshift({
      id: `notif-${Date.now()}`,
      read: false,
      time: 'Just now',
      ...notif
    });
    writeLS(LS_KEYS.NOTIFICATIONS, list.slice(0, 15));
    return list;
  },

  markAllNotificationsRead() {
    const list = this.getNotifications().map((n) => ({ ...n, read: true }));
    writeLS(LS_KEYS.NOTIFICATIONS, list);
    return list;
  },

  saveSupportInquiry(inquiry) {
    const list = readLS(LS_KEYS.SUPPORT_INQUIRIES, []);
    list.unshift({ ...inquiry, id: `SUP-${Date.now()}`, createdAt: new Date().toISOString() });
    writeLS(LS_KEYS.SUPPORT_INQUIRIES, list);
  },

  async getTickets() {
    try {
      const db = await openDB();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_TICKETS, 'readonly');
        const store = tx.objectStore(STORE_TICKETS);
        const req = store.getAll();
        req.onsuccess = () => {
          const idbList = req.result || [];
          const lsList = readLS(LS_KEYS.BOOKINGS_FALLBACK, []);
          const merged = idbList.length >= lsList.length ? idbList : lsList;
          merged.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
          resolve(merged);
        };
        req.onerror = () => reject(req.error);
      });
    } catch {
      return readLS(LS_KEYS.BOOKINGS_FALLBACK, []);
    }
  },

  async saveTicket(ticket) {
    const lsList = readLS(LS_KEYS.BOOKINGS_FALLBACK, []).filter((t) => t.id !== ticket.id);
    lsList.unshift(ticket);
    writeLS(LS_KEYS.BOOKINGS_FALLBACK, lsList);

    try {
      const db = await openDB();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_TICKETS, 'readwrite');
        tx.objectStore(STORE_TICKETS).put(ticket);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      // LocalStorage fallback already persisted
    }
    return ticket;
  },

  async deleteTicket(ticketId) {
    const lsList = readLS(LS_KEYS.BOOKINGS_FALLBACK, []);
    const target = lsList.find((t) => t.id === ticketId);
    if (target) {
      this.releaseSeats(target.scheduleId, target.seats);
    }
    writeLS(LS_KEYS.BOOKINGS_FALLBACK, lsList.filter((t) => t.id !== ticketId));

    try {
      const db = await openDB();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_TICKETS, 'readwrite');
        tx.objectStore(STORE_TICKETS).delete(ticketId);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      // LocalStorage fallback already updated
    }
  },

  async clearAllUserBookings() {
    writeLS(LS_KEYS.BOOKINGS_FALLBACK, []);
    writeLS(LS_KEYS.OCCUPIED_SEATS, {});
    try {
      const db = await openDB();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_TICKETS, 'readwrite');
        tx.objectStore(STORE_TICKETS).clear();
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      // ignore
    }
  }
};
