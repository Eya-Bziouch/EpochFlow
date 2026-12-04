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
  return {
    NODE_ENV: nodeEnv as AppEnv['NODE_ENV'],
    API_PORT: Number(raw.API_PORT ?? 3000),
    WEB_ORIGIN: String(raw.WEB_ORIGIN ?? 'http://localhost:5173'),
    DATABASE_URL: String(raw.DATABASE_URL),
    REDIS_HOST: String(raw.REDIS_HOST),
    REDIS_PORT: Number(raw.REDIS_PORT ?? 6379),
    REDIS_PASSWORD: raw.REDIS_PASSWORD ? String(raw.REDIS_PASSWORD) : undefined,
  };
}
