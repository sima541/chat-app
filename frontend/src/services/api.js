const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

/**
 * Small fetch wrapper: throws a readable Error on non-2xx responses so
 * callers can catch a single error type instead of checking res.ok everywhere.
 */
async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch (networkErr) {
    throw new Error('Network error: could not reach the chat server.');
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    // response had no JSON body — fine for some error cases
  }

  if (!res.ok || (data && data.ok === false)) {
    throw new Error((data && data.error) || `Request failed with status ${res.status}`);
  }
  return data;
}

export function fetchHistory(limit = 200) {
  return request(`/api/messages?limit=${limit}`);
}

export function sendMessageRest(username, text) {
  return request('/api/messages', {
    method: 'POST',
    body: JSON.stringify({ username, text }),
  });
}

export function login(username) {
  return request('/api/users/login', {
    method: 'POST',
    body: JSON.stringify({ username }),
  });
}

export function fetchOnlineUsers() {
  return request('/api/users/online');
}

export { API_URL };
