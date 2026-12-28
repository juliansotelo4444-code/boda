// src/services/api.js
// Cliente HTTP para conectar el frontend de la Boda con el Backend de Node/Express & Neon PostgreSQL

const CONFIGURED_API_URL = import.meta.env.VITE_API_URL;
const API_BASE = CONFIGURED_API_URL || '/api';

class ApiService {
  constructor() {
    this.token = this._safeGet('boda_jwt_token');
    this.adminPin = this._safeGet('boda_admin_pin');
    this.offlineUntil = 0;
  }

  _safeGet(key) {
    try {
      return localStorage.getItem(key) || null;
    } catch {
      return null;
    }
  }

  setToken(token) {
    this.token = token;
    try {
      if (token) {
        localStorage.setItem('boda_jwt_token', token);
      } else {
        localStorage.removeItem('boda_jwt_token');
      }
    } catch {
      // ignore
    }
  }

  setAdminPin(pin) {
    this.adminPin = pin ? String(pin).trim() : null;
    try {
      if (this.adminPin) {
        localStorage.setItem('boda_admin_pin', this.adminPin);
      } else {
        localStorage.removeItem('boda_admin_pin');
      }
    } catch {
      // ignore
    }
  }

  resetOfflineCircuit() {
    this.offlineUntil = 0;
  }

  getHeaders() {
    const headers = { 'Content-Type': 'application/json' };
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }
    if (this.adminPin) {
      headers['X-Wedding-Pin'] = this.adminPin;
    }
    return headers;
  }

  async request(endpoint, options = {}) {
    if (!API_BASE) {
      throw new Error('Backend no configurado (modo offline local)');
    }
    if (!options.bypassCircuit && Date.now() < this.offlineUntil) {
      throw new Error('Backend temporalmente no disponible (modo offline local)');
    }

    const url = `${API_BASE}${endpoint}`;
    const headers = this.getHeaders();
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), options.timeoutMs || 5000);

    try {
      const response = await fetch(url, {
        ...options,
        signal: options.signal || controller.signal,
        headers: {
          ...headers,
          ...options.headers,
        },
      });

      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        // Hosting estático devolvió HTML (ej. index.html fallback): activar circuit breaker
        this.offlineUntil = Date.now() + 60_000;
        throw new Error('Respuesta no JSON del backend (modo local)');
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        if (response.status >= 500 || response.status === 404) {
          this.offlineUntil = Date.now() + 30_000;
        }
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      this.offlineUntil = 0;
      return await response.json();
    } catch (err) {
      if (err?.name === 'AbortError' || err instanceof TypeError) {
        this.offlineUntil = Date.now() + 45_000;
      }
      throw err;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  // --- SINCRONIZACIÓN UNIFICADA MULTI-DISPOSITIVO (NEON POSTGRESQL) ---
  getSyncState(options = {}) {
    return this.request('/sync', {
      method: 'GET',
      ...options,
    });
  }

  pushSyncState(state, savedAt, force = false, options = {}) {
    return this.request('/sync', {
      method: 'PUT',
      body: JSON.stringify({ state, _savedAt: savedAt, force }),
      timeoutMs: 12000,
      ...options,
    });
  }

  sendPublicAction(action, payload) {
    return this.request('/sync/public-action', {
      method: 'POST',
      body: JSON.stringify({ action, payload }),
      timeoutMs: 8000,
    });
  }

  // --- AUTENTICACIÓN ---
  login(email, password) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }).then((data) => {
      if (data.token) this.setToken(data.token);
      return data;
    });
  }

  getMe() {
    return this.request('/auth/me');
  }

  logout() {
    this.setToken(null);
  }

  // --- CONFIGURACIÓN DE BODA ---
  getSettings() {
    return this.request('/settings');
  }

  updateSettings(data) {
    return this.request('/settings', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  // --- GESTIÓN DE INVITADOS ---
  getGuests(filters = {}) {
    const query = new URLSearchParams(filters).toString();
    return this.request(`/guests${query ? `?${query}` : ''}`);
  }

  createGuest(guestData) {
    return this.request('/guests', {
      method: 'POST',
      body: JSON.stringify(guestData),
    });
  }

  updateGuest(id, guestData) {
    return this.request(`/guests/${id}`, {
      method: 'PUT',
      body: JSON.stringify(guestData),
    });
  }

  deleteGuest(id) {
    return this.request(`/guests/${id}`, {
      method: 'DELETE',
    });
  }

  updateInvitationStatus(id, status) {
    return this.request(`/guests/${id}/invitation-status`, {
      method: 'POST',
      body: JSON.stringify({ status }),
    });
  }

  // --- MESAS Y PLANO 2D ---
  getTables() {
    return this.request('/tables');
  }

  createTable(tableData) {
    return this.request('/tables', {
      method: 'POST',
      body: JSON.stringify(tableData),
    });
  }

  updateTable(id, tableData) {
    return this.request(`/tables/${id}`, {
      method: 'PUT',
      body: JSON.stringify(tableData),
    });
  }

  updateTablePosition(id, posX, posY) {
    return this.request(`/tables/${id}/position`, {
      method: 'PUT',
      body: JSON.stringify({ posX, posY }),
    });
  }

  deleteTable(id) {
    return this.request(`/tables/${id}`, {
      method: 'DELETE',
    });
  }

  // --- CRONOGRAMA DINÁMICO (ITINERARIO DRAG & DROP) ---
  getTimeline() {
    return this.request('/timeline');
  }

  createTimelineEvent(eventData) {
    return this.request('/timeline', {
      method: 'POST',
      body: JSON.stringify(eventData),
    });
  }

  reorderTimeline(items) {
    // items: [{ id, orderIndex }]
    return this.request('/timeline/reorder', {
      method: 'PUT',
      body: JSON.stringify({ items }),
    });
  }

  updateTimelineEvent(id, eventData) {
    return this.request(`/timeline/${id}`, {
      method: 'PUT',
      body: JSON.stringify(eventData),
    });
  }

  deleteTimelineEvent(id) {
    return this.request(`/timeline/${id}`, {
      method: 'DELETE',
    });
  }

  // --- FINANZAS, GASTOS Y PROVEEDORES ---
  getFinancialSummary() {
    return this.request('/finances/summary');
  }

  createExpense(expenseData) {
    return this.request('/finances/expenses', {
      method: 'POST',
      body: JSON.stringify(expenseData),
    });
  }

  updateExpense(id, expenseData) {
    return this.request(`/finances/expenses/${id}`, {
      method: 'PUT',
      body: JSON.stringify(expenseData),
    });
  }

  recordPayment(expenseId, paymentData) {
    return this.request(`/finances/expenses/${expenseId}/payments`, {
      method: 'POST',
      body: JSON.stringify(paymentData),
    });
  }

  createVendor(vendorData) {
    return this.request('/finances/vendors', {
      method: 'POST',
      body: JSON.stringify(vendorData),
    });
  }

  // --- HISTORIA Y GALERÍA ---
  getStoryMilestones() {
    return this.request('/story/milestones');
  }

  createStoryMilestone(milestoneData) {
    return this.request('/story/milestones', {
      method: 'POST',
      body: JSON.stringify(milestoneData),
    });
  }

  reorderStoryMilestones(items) {
    return this.request('/story/milestones/reorder', {
      method: 'PUT',
      body: JSON.stringify({ items }),
    });
  }

  deleteStoryMilestone(id) {
    return this.request(`/story/milestones/${id}`, {
      method: 'DELETE',
    });
  }

  // --- PÚBLICO (Web de Invitados & RSVP) ---
  getPublicWeddingInfo() {
    return this.request('/public/wedding-info');
  }

  getPublicInvitationByToken(token) {
    return this.request(`/public/rsvp/token/${token}`);
  }

  submitPublicRsvp(rsvpData) {
    return this.request('/public/rsvp/submit', {
      method: 'POST',
      body: JSON.stringify(rsvpData),
    });
  }
}

export const api = new ApiService();
export default api;
