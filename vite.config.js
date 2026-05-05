import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const appPort = Number(process.env.VITE_PORT ?? process.env.APP_PORT ?? 4300);

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: appPort,
    strictPort: true,
  },
  preview: {
    host: '0.0.0.0',
    port: appPort,
    strictPort: true,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          markdown: ['react-markdown', 'remark-gfm', 'rehype-raw'],
          vendor: ['lucide-react', 'react', 'react-dom', 'react-router-dom'],
        },
      },
    },
  },
});
