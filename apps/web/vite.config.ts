import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Codespaces sert la SPA sur https://<codespace>-5173.<domaine> : Vite doit accepter cet hôte.
const codespacesDomain = process.env.GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN;
const allowedHosts = codespacesDomain ? [`.${codespacesDomain}`] : undefined;

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Un seul .env à la racine du monorepo ; seules les variables VITE_* sont exposées au navigateur.
  envDir: path.resolve(import.meta.dirname, '../..'),
  resolve: {
    alias: { '@': path.resolve(import.meta.dirname, './src') },
  },
  server: { port: 5173, strictPort: true, allowedHosts },
  preview: { port: 4173, strictPort: true, allowedHosts },
});
