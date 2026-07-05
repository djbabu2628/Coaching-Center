/* ============================================================
   BSA — Storage Manager (Cache/Fallback Layer)
   Now serves as localStorage cache when API is available,
   or as primary storage when API is unavailable (offline).
   Public API unchanged — components.js and rendering code
   work without modification.
   ============================================================ */

const Storage = (() => {
  'use strict';

  const PREFIX = 'bsa_';
  let _apiAvailable = null; // null = unknown, true/false after check

  // ─── API Availability Check ────────────────

  async function checkApi() {
    if (_apiAvailable !== null) return _apiAvailable;
    try {
      if (typeof API !== 'undefined' && API.checkHealth) {
        _apiAvailable = await API.checkHealth();
      } else {
        _apiAvailable = false;
      }
    } catch {
      _apiAvailable = false;
    }
    return _apiAvailable;
  }

  // ─── Core localStorage CRUD ────────────────

  function _key(collection) {
    return PREFIX + collection;
  }

  function getAll(collection) {
    try {
      const data = localStorage.getItem(_key(collection));
      return data ? JSON.parse(data) : null;
    } catch {
      console.error(`Storage: Failed to read ${collection}`);
      return null;
    }
  }

  function setAll(collection, data) {
    try {
      localStorage.setItem(_key(collection), JSON.stringify(data));
      return true;
    } catch (e) {
      console.error(`Storage: Failed to write ${collection}`, e);
      if (e.name === 'QuotaExceededError') {
        Utils.showToast('Storage full! Please delete some images or data.', 'error');
      }
      return false;
    }
  }

  function getById(collection, id) {
    const items = getAll(collection);
    if (!Array.isArray(items)) return null;
    return items.find(item => item.id === id || item._id === id) || null;
  }

  function create(collection, item) {
    let items = getAll(collection);
    if (!Array.isArray(items)) items = [];
    if (!item.id) item.id = Utils.generateId();
    item.createdAt = new Date().toISOString();
    item.updatedAt = item.createdAt;
    items.push(item);
    setAll(collection, items);
    return item;
  }

  function update(collection, id, updates) {
    let items = getAll(collection);
    if (!Array.isArray(items)) return false;
    const idx = items.findIndex(item => item.id === id || item._id === id);
    if (idx === -1) return false;
    items[idx] = { ...items[idx], ...updates, updatedAt: new Date().toISOString() };
    setAll(collection, items);
    return items[idx];
  }

  function remove(collection, id) {
    let items = getAll(collection);
    if (!Array.isArray(items)) return false;
    const filtered = items.filter(item => item.id !== id && item._id !== id);
    if (filtered.length === items.length) return false;
    setAll(collection, filtered);
    return true;
  }

  // ─── Settings (object, not array) ──────────

  function getSettings(key) {
    return getAll(key) || {};
  }

  function updateSettings(key, updates) {
    const current = getSettings(key);
    const merged = { ...current, ...updates };
    setAll(key, merged);
    return merged;
  }

  // ─── Query with filter/sort/paginate ───────

  function query(collection, options = {}) {
    let items = getAll(collection);
    if (!Array.isArray(items)) items = [];

    const {
      search = '',
      searchFields = ['name'],
      filters = {},
      sortBy = '',
      sortOrder = 'asc',
      page = 1,
      perPage = 10,
    } = options;

    // Search
    if (search.trim()) {
      const q = search.toLowerCase();
      items = items.filter(item =>
        searchFields.some(field => {
          const val = item[field];
          return val && val.toString().toLowerCase().includes(q);
        })
      );
    }

    // Filter
    for (const [field, value] of Object.entries(filters)) {
      if (value === '' || value === null || value === undefined || value === 'all') continue;
      items = items.filter(item => {
        const itemVal = item[field];
        return itemVal !== undefined && itemVal.toString() === value.toString();
      });
    }

    // Sort
    if (sortBy) {
      items.sort((a, b) => {
        let aVal = a[sortBy], bVal = b[sortBy];
        if (!isNaN(aVal) && !isNaN(bVal)) {
          aVal = Number(aVal); bVal = Number(bVal);
        } else {
          aVal = (aVal || '').toString().toLowerCase();
          bVal = (bVal || '').toString().toLowerCase();
        }
        if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
        return 0;
      });
    }

    const total = items.length;
    const totalPages = Math.ceil(total / perPage) || 1;
    const safePage = Math.min(Math.max(1, page), totalPages);
    const start = (safePage - 1) * perPage;
    const paged = items.slice(start, start + perPage);

    return { items: paged, total, page: safePage, totalPages };
  }

  // ─── Initialize Defaults ──────────────────

  function initDefaults() {
    const initialized = localStorage.getItem(PREFIX + 'initialized');
    if (initialized) return;

    // Object settings
    setAll('institute', SiteConfig.institute);
    setAll('social', SiteConfig.social);
    setAll('seo', SiteConfig.seo);
    setAll('theme', SiteConfig.theme);
    setAll('hero', SiteConfig.hero);

    // Array collections
    setAll('courses', SiteConfig.courses);
    setAll('facilities', SiteConfig.facilities);
    setAll('faculty', SiteConfig.faculty);
    setAll('testimonials', SiteConfig.testimonials);
    setAll('faqs', SiteConfig.faqs);
    setAll('results', SiteConfig.results);
    setAll('gallery', SiteConfig.gallery);
    setAll('notices', SiteConfig.notices);

    localStorage.setItem(PREFIX + 'initialized', 'true');
    console.log('BSA: Default data initialized (local fallback)');
  }

  // ─── Cache API data into localStorage ─────

  function cacheApiData(collection, data) {
    if (data) setAll(collection, data);
  }

  // ─── Export / Import ──────────────────────

  function exportData() {
    const data = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key.startsWith(PREFIX)) {
        try {
          data[key.replace(PREFIX, '')] = JSON.parse(localStorage.getItem(key));
        } catch {
          data[key.replace(PREFIX, '')] = localStorage.getItem(key);
        }
      }
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bsa-backup-${new Date().toISOString().slice(0,10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    Utils.showToast('Data exported successfully!', 'success');
  }

  function importData(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target.result);
          for (const [key, value] of Object.entries(data)) {
            if (key === 'initialized') continue;
            localStorage.setItem(PREFIX + key, JSON.stringify(value));
          }
          Utils.showToast('Data imported successfully! Refreshing...', 'success');
          setTimeout(() => location.reload(), 1500);
          resolve(true);
        } catch {
          Utils.showToast('Invalid backup file', 'error');
          reject(false);
        }
      };
      reader.readAsText(file);
    });
  }

  function resetToDefaults() {
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);
      if (key && key.startsWith(PREFIX)) {
        localStorage.removeItem(key);
      }
    }
    initDefaults();
    Utils.showToast('Data reset to defaults!', 'info');
  }

  // Public API
  return {
    getAll, setAll, getById, create, update, remove,
    getSettings, updateSettings, query,
    initDefaults, exportData, importData, resetToDefaults,
    cacheApiData, checkApi,
  };
})();
