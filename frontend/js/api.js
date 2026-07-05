/* ============================================================
   BSA Frontend — API Service Layer
   Replaces all Storage.* calls with backend API requests.
   Falls back to localStorage (via Storage) when API unavailable.
   ============================================================ */

const API = (() => {
  'use strict';

  let authToken = sessionStorage.getItem('bsa_jwt') || null;

  // ─── Core Fetch Wrapper ─────────────────────

  async function request(endpoint, options = {}) {
    const url = `${ENV.API_URL}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    };

    if (authToken) {
      headers['Authorization'] = `Bearer ${authToken}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
        body: options.body ? JSON.stringify(options.body) : undefined,
      });

      const data = await response.json();

      if (!response.ok) {
        // Handle auth errors
        if (response.status === 401) {
          authToken = null;
          sessionStorage.removeItem('bsa_jwt');
        }
        throw { status: response.status, ...data };
      }

      return data;
    } catch (err) {
      // If it's our structured error, re-throw
      if (err.success === false) throw err;
      // Network error — API unavailable
      console.warn('API unavailable, using local fallback:', err.message || err);
      return null; // Signals caller to use fallback
    }
  }

  // ─── Auth ───────────────────────────────────

  const auth = {
    async login(email, password) {
      const result = await request('/auth/login', {
        method: 'POST',
        body: { email, password },
      });
      if (result && result.data && result.data.token) {
        authToken = result.data.token;
        sessionStorage.setItem('bsa_jwt', authToken);
      }
      return result;
    },

    logout() {
      authToken = null;
      sessionStorage.removeItem('bsa_jwt');
      sessionStorage.removeItem('bsa_admin_auth');
    },

    isLoggedIn() {
      return !!authToken;
    },

    async getMe() {
      return request('/auth/me');
    },

    async changePassword(currentPassword, newPassword) {
      return request('/auth/password', {
        method: 'PUT',
        body: { currentPassword, newPassword },
      });
    },
  };

  // ─── Settings ───────────────────────────────

  const settings = {
    async getAll() {
      return request('/settings');
    },
    async getGroup(group) {
      return request(`/settings/${group}`);
    },
    async updateGroup(group, data) {
      return request(`/settings/${group}`, {
        method: 'PUT',
        body: data,
      });
    },
  };

  // ─── Generic CRUD Factory ──────────────────

  function createCrud(resource) {
    return {
      async getAll() {
        return request(`/${resource}`);
      },
      async getById(id) {
        return request(`/${resource}/${id}`);
      },
      async query(params = {}) {
        const qs = new URLSearchParams(params).toString();
        return request(`/${resource}${qs ? '?' + qs : ''}`);
      },
      async create(data) {
        return request(`/${resource}`, { method: 'POST', body: data });
      },
      async update(id, data) {
        return request(`/${resource}/${id}`, { method: 'PUT', body: data });
      },
      async remove(id) {
        return request(`/${resource}/${id}`, { method: 'DELETE' });
      },
    };
  }

  // ─── Resource APIs ─────────────────────────

  const courses = createCrud('courses');
  const faculty = createCrud('faculty');
  const results = createCrud('results');
  const gallery = createCrud('gallery');
  const testimonials = createCrud('testimonials');
  const faqs = createCrud('faqs');
  const notices = createCrud('notices');

  // ─── Backup ────────────────────────────────

  const backup = {
    async exportData() {
      return request('/backup/export');
    },
    async importData(data) {
      return request('/backup/import', { method: 'POST', body: data });
    },
    async resetData() {
      return request('/backup/reset', { method: 'POST' });
    },
  };

  // ─── Health Check ──────────────────────────

  async function checkHealth() {
    try {
      const res = await fetch(`${ENV.API_URL}/health`, { method: 'GET' });
      return res.ok;
    } catch {
      return false;
    }
  }

  return {
    auth,
    settings,
    courses,
    faculty,
    results,
    gallery,
    testimonials,
    faqs,
    notices,
    backup,
    checkHealth,
    request,
  };
})();
