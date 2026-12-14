import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Final update: forward /api calls to the Express server (and switch services/index.js to httpApi).
    // proxy: { '/api': 'http://localhost:4000' },
  },
});
