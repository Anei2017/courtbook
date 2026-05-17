const API_URL = 'http://localhost:3001/api';

function getToken() {
  return localStorage.getItem('courtbook_token');
}

function setToken(token) {
  localStorage.setItem('courtbook_token', token);
}

function clearToken() {
  localStorage.removeItem('courtbook_token');
}

async function request(endpoint, options = {}) {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: { ...headers, ...options.headers }
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

export const api = {
  // Auth
  register: async (email, password, name) => {
    const data = await request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, name })
    });
    if (data.token) setToken(data.token);
    return data;
  },

  login: async (email, password) => {
    const data = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    if (data.token) setToken(data.token);
    return data;
  },

  logout: () => clearToken(),

  getUser: () => {
    const token = getToken();
    if (!token) return null;
    try {
      return JSON.parse(atob(token.split('.')[1]));
    } catch {
      return null;
    }
  },

  isAuthenticated: () => !!getToken(),

  // Data
  getCourts: () => request('/courts'),
  getBookings: () => request('/bookings'),
  createBooking: (courtId, date, time, duration) => request('/bookings', {
    method: 'POST',
    body: JSON.stringify({ courtId, date, time, duration })
  }),
  cancelBooking: (id) => request(`/bookings/${id}`, { method: 'DELETE' })
};