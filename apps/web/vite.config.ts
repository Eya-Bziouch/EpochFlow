import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Un seul .env à la racine du monorepo ; seules les variables VITE_* sont exposées au navigateur.
  envDir: path.resolve(import.meta.dirname, '../..'),
  resolve: {
    alias: { '@': path.resolve(import.meta.dirname, './src') },
  },
  server: { port: 5173, strictPort: true },
  preview: { port: 4173, strictPort: true },
});
