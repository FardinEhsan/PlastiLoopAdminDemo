# Backend backup (from v2)

Complete, tested Node.js + Express + MySQL backend, preserved untouched for the final update.
It is NOT used by the Update 3 frontend.

To bring it back in the final update:
1. Move `server/` and `database/` back to the project root (next to `client/`).
2. Follow the v2 setup steps (`npm run init-db`, `npm run create-admin`, `npm run dev` in `server/`).
3. In `client/src/services/index.js` switch from `memoryApi` to `httpApi`, and re-enable the proxy in `client/vite.config.js`.
