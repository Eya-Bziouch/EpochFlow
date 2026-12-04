import { useTranslation } from 'react-i18next';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { HomePage } from '@/pages/HomePage';

/**
 * Gabarit accessible : lien d'évitement, puis repères banner / main / contentinfo.
 * Le <main> reçoit le focus via le lien d'évitement (tabIndex -1, sans anneau visible).
 */
export function App() {
  const { t } = useTranslation();

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        {t('skipLink')}
      </a>

      <header className="border-b">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
          <p className="font-semibold">
            {t('app.name')}{' '}
            <span className="font-normal text-muted-foreground">· {t('app.tagline')}</span>
          </p>
          <LanguageSwitcher />
        </div>
      </header>

      <main id="main" tabIndex={-1} className="flex-1 px-4 py-10 focus:outline-none">
        <HomePage />
      </main>

      <footer className="border-t">
        <p className="mx-auto max-w-5xl px-4 py-4 text-sm text-muted-foreground">
          {t('footer.data')}
        </p>
      </footer>
    </div>
  );
}
