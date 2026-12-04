/**
 * Validation minimale des variables d'environnement au démarrage.
 * Aucune valeur secrète par défaut : DATABASE_URL et REDIS_HOST doivent venir du fichier .env.
 */
export interface AppEnv {
  NODE_ENV: 'development' | 'test' | 'production';
  API_PORT: number;
  WEB_ORIGIN: string;
  DATABASE_URL: string;
  REDIS_HOST: string;
  REDIS_PORT: number;
  REDIS_PASSWORD: string | undefined;
  /**
   * OIDC. Keycloak (prototype) ou Entra ID (production) : seul le paramétrage change.
   * - OIDC_ISSUER : émetteur attendu (claim `iss`), l'URL PUBLIQUE vue par le navigateur ;
   * - OIDC_JWKS_URI : clés de signature, lues par l'URL INTERNE (serveur à serveur) ;
   * - OIDC_AUDIENCE : audience attendue (claim `aud`) ;
   * - OIDC_ROLES_CLAIM : chemin des rôles dans le jeton (Keycloak `realm_access.roles`,
   *   Entra ID `roles`).
   */
  OIDC_ISSUER: string;
  OIDC_JWKS_URI: string;
  OIDC_AUDIENCE: string;
  OIDC_ROLES_CLAIM: string;
}

function trimSlash(url: string): string {
  return url.replace(/\/+$/, '');
}

export function validateEnv(raw: Record<string, unknown>): AppEnv {
  const missing = ['DATABASE_URL', 'REDIS_HOST'].filter((key) => !raw[key]);
  if (missing.length > 0) {
    throw new Error(
      `Variables d'environnement manquantes : ${missing.join(', ')}. Copiez .env.example en .env à la racine.`,
    );
  }
  const nodeEnv = String(raw.NODE_ENV ?? 'development');
  if (!['development', 'test', 'production'].includes(nodeEnv)) {
    throw new Error(`NODE_ENV invalide : ${nodeEnv}`);
  }
  const realm = String(raw.KEYCLOAK_REALM ?? 'epochflow');
  const publicKeycloak = trimSlash(String(raw.KEYCLOAK_PUBLIC_URL ?? 'http://localhost:5173/auth'));
  const internalKeycloak = trimSlash(String(raw.KEYCLOAK_URL ?? 'http://localhost:8080/auth'));
  return {
    NODE_ENV: nodeEnv as AppEnv['NODE_ENV'],
    API_PORT: Number(raw.API_PORT ?? 3000),
    WEB_ORIGIN: String(raw.WEB_ORIGIN ?? 'http://localhost:5173'),
    DATABASE_URL: String(raw.DATABASE_URL),
    REDIS_HOST: String(raw.REDIS_HOST),
    REDIS_PORT: Number(raw.REDIS_PORT ?? 6379),
    REDIS_PASSWORD: raw.REDIS_PASSWORD ? String(raw.REDIS_PASSWORD) : undefined,
    OIDC_ISSUER: String(raw.OIDC_ISSUER || `${publicKeycloak}/realms/${realm}`),
    OIDC_JWKS_URI: String(
      raw.OIDC_JWKS_URI || `${internalKeycloak}/realms/${realm}/protocol/openid-connect/certs`,
    ),
    OIDC_AUDIENCE: String(raw.OIDC_AUDIENCE || 'epochflow-api'),
    OIDC_ROLES_CLAIM: String(raw.OIDC_ROLES_CLAIM || 'realm_access.roles'),
  };
}
