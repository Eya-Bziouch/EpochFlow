import { useTranslation } from 'react-i18next';
import { UiStatus } from '@epochflow/shared';

/** Page d'accueil : présentation et légende des statuts (source : packages/shared). */
export function HomePage() {
  const { t } = useTranslation();

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <section aria-labelledby="home-title" className="space-y-3">
        <h1 id="home-title" className="text-3xl font-semibold tracking-tight">
          {t('home.title')}
        </h1>
        <p className="text-lg">{t('home.intro')}</p>
        <p className="rounded-md border bg-muted p-3 text-sm text-muted-foreground" role="note">
          {t('home.notice')}
        </p>
      </section>

      <section aria-labelledby="status-title" className="space-y-3">
        <h2 id="status-title" className="text-xl font-semibold">
          {t('home.statusTitle')}
        </h2>
        <p className="text-muted-foreground">{t('home.statusIntro')}</p>
        <ul className="flex flex-wrap gap-2">
          {Object.values(UiStatus).map((status) => (
            <li
              key={status}
              className="rounded-full border border-input px-3 py-1 text-sm font-medium"
            >
              {t(`status.${status}`)}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
