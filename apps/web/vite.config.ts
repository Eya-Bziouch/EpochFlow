import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, type ProxyOptions } from 'vite';

// Un seul .env à la racine du monorepo ; seules les variables VITE_* sont exposées au navigateur.
const envDir = path.resolve(import.meta.dirname, '../..');

// Codespaces sert la SPA sur https://<codespace>-5173.<domaine> : Vite doit accepter cet hôte.
const codespacesDomain = process.env.GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN;
const allowedHosts = codespacesDomain ? [`.${codespacesDomain}`] : undefined;

/**
 * Origine unique : le navigateur ne parle qu'au port 5173.
 *  - /api  -> API NestJS (http://localhost:API_PORT), préfixe /api retiré ;
 *  - /auth -> Keycloak (http://localhost:KEYCLOAK_PORT/auth, servi sous KC_HTTP_RELATIVE_PATH=/auth).
 * Les ports 3000 et 8080 restent privés dans Codespaces. Même relais en dev et en preview.
 */
function sameOriginProxy(mode: string): Record<string, ProxyOptions> {
  // Préfixe vide : lit aussi API_PORT et KEYCLOAK_PORT (jamais exposés au navigateur).
  const env = loadEnv(mode, envDir, '');
  const apiPort = env.API_PORT ?? '3000';
  const keycloakPort = env.KEYCLOAK_PORT ?? '8080';
  return {
    '/api': {
      target: `http://localhost:${apiPort}`,
      rewrite: (p) => p.replace(/^\/api/, ''),
      xfwd: true,
    },
    '/auth': { target: `http://localhost:${keycloakPort}`, xfwd: true },
  };
}

export default defineConfig(({ mode }) => {
  const proxy = sameOriginProxy(mode);
  return {
    plugins: [react(), tailwindcss()],
    envDir,
    resolve: {
      alias: { '@': path.resolve(import.meta.dirname, './src') },
    },
    server: { port: 5173, strictPort: true, allowedHosts, proxy },
    preview: { port: 4173, strictPort: true, allowedHosts, proxy },
  };
});
