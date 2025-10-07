import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/snapscribe',
  plugins: [react()],
  server: {
    allowedHosts: ['aidev.bytesmart.info'],
    port: 9773,
    proxy: {
      '/api': 'https://aidev.bytesmart.info:9070'
    }
  }
});
