import { Plus } from 'lucide-react';
import { useCallback } from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Role } from '@epochflow/shared';
import { dossiersApi } from '@/api/dossiers';
import { useAuth } from '@/auth/AuthContext';
import { EmptyState, ErrorState, Loading } from '@/components/States';
import { StatusBadge } from '@/components/StatusBadge';
import { Button } from '@/components/ui/button';
import { countryName, formatDate, formatDateTime } from '@/lib/format';
import { useAsync } from '@/lib/useAsync';
import { usePageHeading } from '@/lib/usePageHeading';

/** Liste des dossiers visibles selon le rôle. Tableau navigable au clavier, défilable sur mobile. */
export function DossiersPage() {
  const { t, i18n } = useTranslation();
  const { getAccessToken, hasRole } = useAuth();
  const heading = usePageHeading();
  const load = useCallback(async () => dossiersApi.list(await getAccessToken()), [getAccessToken]);
  const dossiers = useAsync(load);
  const locale = i18n.resolvedLanguage ?? 'fr';

  return (
    <section aria-labelledby="dossiers-title" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 id="dossiers-title" ref={heading} tabIndex={-1} className="text-2xl font-bold">
            {t('dossiers.title')}
          </h1>
          <p className="text-graphite">
            {t(hasRole(Role.IT) ? 'dossiers.introIt' : 'dossiers.intro')}
          </p>
        </div>
        {hasRole(Role.RH) && (
          <Button asChild>
            <Link to="/dossiers/nouveau">
              <Plus aria-hidden="true" className="size-4" />
              {t('nav.newRequest')}
            </Link>
          </Button>
        )}
      </div>

      {dossiers.status === 'loading' && <Loading />}
      {dossiers.status === 'error' && <ErrorState error={dossiers.error} />}
      {dossiers.status === 'ready' &&
        (dossiers.data.length === 0 ? (
          <EmptyState title={t('dossiers.emptyTitle')}>
            {hasRole(Role.RH) ? t('dossiers.emptyRh') : t('dossiers.emptyOther')}
          </EmptyState>
        ) : (
          // Région défilable focalisable : le clavier peut faire défiler le tableau sur petit écran.
          <div
            role="region"
            aria-labelledby="dossiers-caption"
            tabIndex={0}
            className="overflow-x-auto rounded-lg border bg-white"
          >
            <table className="w-full min-w-[56rem] text-left text-sm">
              <caption id="dossiers-caption" className="sr-only">
                {t('dossiers.caption', { count: dossiers.data.length })}
              </caption>
              <thead className="border-b bg-fond text-graphite">
                <tr>
                  {[
                    'reference',
                    'collaborator',
                    'country',
                    'startDate',
                    'status',
                    'step',
                    'owner',
                    'lastAction',
                  ].map((col) => (
                    <th key={col} scope="col" className="px-4 py-3 font-semibold">
                      {t(`dossiers.col.${col}`)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {dossiers.data.map((d) => (
                  <tr key={d.id} className="border-b last:border-0">
                    <th scope="row" className="px-4 py-3 font-semibold">
                      <Link
                        to={`/dossiers/${d.id}`}
                        className="text-action underline underline-offset-4"
                        aria-label={t('dossiers.openLabel', {
                          reference: d.reference,
                          name: d.collaboratorName,
                        })}
                      >
                        {d.reference}
                      </Link>
                    </th>
                    <td className="px-4 py-3">
                      <span className="block font-medium text-encre">{d.collaboratorName}</span>
                      <span className="text-graphite">{d.jobTitle}</span>
                    </td>
                    <td className="px-4 py-3">{countryName(d.countryCode, locale)}</td>
                    <td className="px-4 py-3">{formatDate(d.startDate, locale)}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={d.status} />
                    </td>
                    <td className="px-4 py-3">{t(`step.${d.step}`)}</td>
                    <td className="px-4 py-3">
                      {d.owner ? t(`role.${d.owner}`) : t('dossier.noOwner')}
                    </td>
                    <td className="px-4 py-3 text-graphite">
                      {formatDateTime(d.lastActionAt, locale)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
    </section>
  );
}
