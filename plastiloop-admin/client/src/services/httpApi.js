// Real backend client (Express + MySQL). Kept for the final update; NOT used in Update 3. See services/index.js.
async function request(path, { method = 'GET', body } = {}) {
  const res = await fetch('/api' + path, {
    method,
    credentials: 'same-origin', // send the login cookie
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = null;
  try { data = await res.json(); } catch { /* empty body */ }
  if (!res.ok) {
    const err = new Error(data?.error || 'Could not reach the server.');
    err.status = res.status;
    throw err;
  }
  return data;
}

export const httpApi = {
  login: (email, password) => request('/auth/login', { method: 'POST', body: { email, password } }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  me: () => request('/auth/me'),
  stats: () => request('/stats'),
  requests: (params) => request('/requests?' + new URLSearchParams(params)),
  request: (id) => request(`/requests/${id}`),
  review: (id, status) => request(`/requests/${id}/status`, { method: 'PATCH', body: { status } }),
};
