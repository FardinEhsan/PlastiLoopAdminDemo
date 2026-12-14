# PlastiLoop Admin: Update 3 (frontend only)

Administrator interface for reviewing plastic pickup requests, built with **React + Vite + Tailwind CSS**.
There is no backend in this milestone. The Node.js/Express/MySQL backend is planned for the final update.

## Run it (Ubuntu or any system with Node.js 18+)
```bash
cd client
npm install
npm run dev        # open http://localhost:5173
npm run build      # production build (output in client/dist)
```
No database, no `.env` file and no other install is needed.

## Screens
| Screen | Route | What it does |
|---|---|---|
| Login | `/login` | Email + password form with validation, show/hide password, error messages |
| Dashboard | `/` | Registered users, total / pending / approved requests; empty state when there is no data |
| Pickup requests | `/requests` | List, search, status filter (All / Pending / Approved / Rejected), approve or reject with confirmation |
| Request details | `/requests/:id` | Request ID, resident, material, quantity, address, submission date, status; approve or reject |

## Things you should know (and can say honestly at the evaluation)
- **The app starts empty on purpose.** There are no fake records, statistics or accounts, so every screen first shows its empty state.
- **Login does not verify credentials.** With no backend there is nothing to check them against, so any well-formed email and a non-empty password are accepted. Real authentication (hashed passwords, a session cookie) comes with the backend; the v2 backend already does this.
- **There is no "remember me".** Doing it safely needs a server-set secure cookie, so it belongs to the final update.
- **Data is temporary.** It lives in JavaScript variables only. Refreshing the page resets it and logs you out. Nothing is written to localStorage.
- **To try approve/reject with your own records**, add them to `client/src/services/initialData.js` (the file explains the format). That file is the only place data would ever be entered by hand.

## Frontend architecture
```
client/src/
├── main.jsx, App.jsx          start-up and routes (login is public, everything else is protected)
├── auth.jsx                   who is logged in (React context)
├── useApi.js                  hook: runs an API call, gives { data, error, loading, reload }
├── services/                  ALL data access lives here
│   ├── index.js               chooses the data source (the one line to change later)
│   ├── memoryApi.js           temporary in-memory source used now
│   ├── httpApi.js             real backend client (fetch to /api), kept for the final update, unused now
│   └── initialData.js         the starting data: empty
├── pages/                     Login, Dashboard, Requests, RequestDetails
├── components/                Layout (sidebar + top bar), ui (cards, badges, modal, empty states...), ReviewDialog
└── utils/format.js            date and text helpers
```
**Rule: pages never touch data directly.** They call `api.requests()`, `api.review()` and so on from `services/`. Each function returns a Promise, exactly like a real HTTP call, so loading and error states already work.

**What happens when you approve a request**
1. Click *Approve* → `ReviewDialog` asks for confirmation.
2. *Approve request* → `api.review(id, 'approved')`.
3. `memoryApi` finds the request, changes its status, and returns it (it refuses if the request is no longer pending).
4. The page reloads its data with `reload()`, so the new status shows. The Dashboard fetches fresh counts when you open it, so its numbers follow.

## Final update: moving to the real backend
1. Move `backend-v2-backup/server` and `backend-v2-backup/database` back next to `client/` (see the README in that folder).
2. In `client/src/services/index.js` use `httpApi` instead of `memoryApi`.
3. In `client/vite.config.js` enable the `/api` proxy line.

No page or component needs to change, because `httpApi` has the same functions and return shapes as `memoryApi`.
The matching endpoints are already implemented and tested in the backup: `POST /api/auth/login`, `GET /api/stats`, `GET /api/requests`, `GET /api/requests/:id`, `PATCH /api/requests/:id/status`.

## Folders
- `client/` is the Update 3 application.
- `backend-v2-backup/` is the untouched v2 backend (Express + MySQL + schema). It is not used in Update 3.
