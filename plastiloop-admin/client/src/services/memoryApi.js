// TEMPORARY data source for Update 3 (frontend only).
// It has the SAME function names and return shapes as httpApi.js, so pages cannot tell the difference.
// Data lives in JavaScript variables only: refreshing the page resets it. It is not a database.
import { users, pickupRequests } from './initialData';

const wait = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms)); // behaves like a network call
const fail = (status, message) => Object.assign(new Error(message), { status });

const state = {
  admin: null,
  users: users.map((u) => ({ ...u })),
  requests: pickupRequests.map((r) => ({ ...r })),
};

const requireLogin = () => { if (!state.admin) throw fail(401, 'Please log in.'); };
// Adds the resident's details to a request, like the SQL JOIN did in the backend.
const withResident = (r) => {
  const u = state.users.find((x) => x.id === r.user_id) || {};
  return { ...r, resident_name: u.full_name ?? 'Unknown resident', resident_email: u.email ?? '', resident_phone: u.phone ?? '' };
};

export const memoryApi = {
  // NOTE: with no backend there is nothing to check credentials against, so any well-formed login is accepted.
  login: async (email) => { await wait(); state.admin = { name: email.trim().toLowerCase(), email: email.trim().toLowerCase() }; return { ...state.admin }; },
  logout: async () => { await wait(100); state.admin = null; return { ok: true }; },
  me: async () => { await wait(100); requireLogin(); return { ...state.admin }; },

  stats: async () => {
    await wait(); requireLogin();
    const count = (s) => state.requests.filter((r) => r.status === s).length;
    return {
      counts: { total: state.requests.length, pending: count('pending'), approved: count('approved'), rejected: count('rejected') },
      residents: state.users.length,
      waiting: state.requests.filter((r) => r.status === 'pending')
        .sort((a, b) => a.created_at.localeCompare(b.created_at)).slice(0, 5).map(withResident),
    };
  },

  // params: { status?: 'pending'|'approved'|'rejected', search?: string }
  requests: async (params = {}) => {
    await wait(); requireLogin();
    const term = (params.search || '').trim().toLowerCase();
    return state.requests.map(withResident)
      .filter((r) => (!params.status || r.status === params.status)
        && (!term || `${r.resident_name} ${r.material_type} ${r.id}`.toLowerCase().includes(term)))
      .sort((a, b) => b.created_at.localeCompare(a.created_at) || b.id - a.id);
  },

  request: async (id) => {
    await wait(); requireLogin();
    const r = state.requests.find((x) => x.id === Number(id));
    if (!r) throw fail(404, 'Request not found.');
    return withResident(r);
  },

  review: async (id, status) => {
    await wait(); requireLogin();
    if (status !== 'approved' && status !== 'rejected') throw fail(400, 'Status must be approved or rejected.');
    const r = state.requests.find((x) => x.id === Number(id));
    if (!r) throw fail(404, 'Request not found.');
    if (r.status !== 'pending') throw fail(409, 'This request has already been reviewed.');
    Object.assign(r, { status, reviewed_at: new Date().toISOString(), reviewed_by_name: state.admin.email });
    return withResident(r);
  },
};
