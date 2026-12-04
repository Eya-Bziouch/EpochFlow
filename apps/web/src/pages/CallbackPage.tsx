import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { userManager } from '@/auth/userManager';
import { Loading } from '@/components/States';

// Le retour de connexion ne doit être traité qu'une fois (React StrictMode monte deux fois).
let pending: Promise<string> | null = null;

function completeSignin(): Promise<string> {
  pending ??= userManager.signinRedirectCallback().then((user) => {
    const state = user.state as { returnTo?: string } | undefined;
    return state?.returnTo && state.returnTo.startsWith('/') ? state.returnTo : '/dossiers';
  });
  return pending;
}

/** Retour du fournisseur d'identité : échange du code (PKCE), puis retour à la page demandée. */
export function CallbackPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    completeSignin().then(
      (returnTo) => void navigate(returnTo, { replace: true }),
      (error: unknown) => {
        // Trace technique pour le support (aucune donnée personnelle, aucun jeton).
        console.error(
          'Échec du retour de connexion OIDC :',
          error instanceof Error ? error.message : error,
        );
        setFailed(true);
      },
    );
  }, [navigate]);

  if (failed) {
    return (
      <section aria-labelledby="callback-title" className="space-y-2">
        <h1 id="callback-title" className="text-2xl font-bold">
          {t('auth.callbackFailedTitle')}
        </h1>
        <p className="text-graphite">{t('auth.callbackFailedBody')}</p>
      </section>
    );
  }
  return <Loading label={t('auth.completing')} />;
}
