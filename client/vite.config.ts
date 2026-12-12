import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        // Send X-Forwarded-For so the API sees each browser's address
        // (rate limits are per client) instead of the proxy's
        xfwd: true,
      },
    },
  },
});
