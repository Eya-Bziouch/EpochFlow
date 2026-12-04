/**
 * Configuration publique de la SPA (variables VITE_*, aucune valeur secrète).
 * OIDC générique : Keycloak en prototype, Entra ID en production en changeant seulement
 * VITE_OIDC_AUTHORITY, VITE_OIDC_CLIENT_ID et VITE_OIDC_SCOPE.
 */
const env = import.meta.env;

function trimSlash(url: string): string {
  return url.replace(/\/+$/, '');
}

const keycloakUrl = trimSlash(env.VITE_KEYCLOAK_URL ?? `${window.location.origin}/auth`);
const realm = env.VITE_KEYCLOAK_REALM ?? 'epochflow';

export const config = {
  apiUrl: trimSlash(env.VITE_API_URL ?? '/api'),
  oidc: {
    authority: trimSlash(env.VITE_OIDC_AUTHORITY || `${keycloakUrl}/realms/${realm}`),
    clientId: env.VITE_OIDC_CLIENT_ID || env.VITE_KEYCLOAK_CLIENT_ID || 'epochflow-web',
    scope: env.VITE_OIDC_SCOPE || 'openid profile email',
  },
} as const;

/** Chemin de retour après connexion. Ne doit PAS commencer par /auth (relayé vers Keycloak). */
export const CALLBACK_PATH = '/connexion/retour';
