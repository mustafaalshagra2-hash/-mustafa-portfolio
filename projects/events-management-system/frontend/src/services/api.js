// Centralized API helper for the frontend.
// All fetch calls go through this file to keep the code consistent.

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export function getToken() {
  return localStorage.getItem('token');
}

export function getStoredName() {
  return localStorage.getItem('name');
}

export function clearSession() {
  localStorage.removeItem('token');
  localStorage.removeItem('name');
  // Notify the app so AuthContext can update React state.
  window.dispatchEvent(new Event('auth:logout'));
}

/**
 * Generic request helper.
 * - Adds JSON headers when there is a body.
 * - Adds Authorization header when a token exists (unless skipAuth is true).
 * - Parses JSON responses.
 * - Throws an Error with a friendly message on failure.
 */
async function request(path, options = {}) {
  const { method = 'GET', body, skipAuth = false } = options;

  const headers = {};

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (!skipAuth) {
    const token = getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    // Network error (backend not running, CORS blocked, etc.)
    throw new Error('Unable to connect to the server. Please make sure the backend is running.');
  }

  // Try to parse JSON; fall back to an empty object if there is no body.
  let data = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await response.json();
  } else {
    const text = await response.text();
    data = text ? { message: text } : null;
  }

  if (!response.ok) {
    // If the token is invalid/expired, clear the stored session so the UI can recover.
    if (response.status === 401 && !skipAuth) {
      clearSession();
    }
    const message = (data && (data.error || data.message)) || 'Something went wrong.';
    const error = new Error(message);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

// ---------- Auth API ----------

export function registerUser({ name, email, password }) {
  return request('/auth/register', {
    method: 'POST',
    body: { name, email, password },
    skipAuth: true,
  });
}

export function loginUser({ email, password }) {
  return request('/auth/login', {
    method: 'POST',
    body: { email, password },
    skipAuth: true,
  });
}

// ---------- Events API ----------

export function getEvents() {
  return request('/events', { method: 'GET', skipAuth: true });
}

export function getEventById(id) {
  return request(`/events/${id}`, { method: 'GET', skipAuth: true });
}

export function createEvent(eventData) {
  return request('/events', {
    method: 'POST',
    body: eventData,
  });
}

export function updateEvent(id, eventData) {
  return request(`/events/${id}`, {
    method: 'PUT',
    body: eventData,
  });
}

export function deleteEvent(id) {
  return request(`/events/${id}`, {
    method: 'DELETE',
  });
}
