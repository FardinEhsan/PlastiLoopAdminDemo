// The ONLY file that decides where the app's data comes from. Pages import `api` from here and nothing else.
//   Update 3 (frontend only):  in-memory data  -> memoryApi
//   Final update (full stack): Express + MySQL -> httpApi (change the export below, re-enable the proxy in vite.config.js)
import { memoryApi } from './memoryApi';
// import { httpApi } from './httpApi';

export const api = memoryApi;
