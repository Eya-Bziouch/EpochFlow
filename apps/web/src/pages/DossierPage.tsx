import { ArrowLeft, CirclePause, CircleX } from 'lucide-react';
import { useCallback, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import {
  DECISION_EVENTS,
  DossierState,
  type DossierEvent,
  type DossierDetail,
  type TransitionInput,
} from '@epochflow/shared';
import { ApiError } from '@/api/client';
import { dossiersApi } from '@/api/dossiers';
import { useAuth } from '@/auth/AuthContext';
import { useAnnounce } from '@/lib/announce';
import { ErrorState, Loading } from '@/components/States';
import { errorKey } from '@/lib/errors';
import { StatusBadge } from '@/components/StatusBadge';
import { Button } from '@/components/ui/button';
import { countryName, formatDate, formatDateTime } from '@/lib/format';
import { useAsync } from '@/lib/useAsync';
import { usePageHeading } from '@/lib/usePageHeading';
import { DecisionForm } from './DecisionForm';

const DECISION_SET = new Set<DossierEvent>(Object.values(DECISION_EVENTS));

/** Détail d'un dossier : informations, action attendue (selon les droits), journal d'audit. */
export function DossierPage() {
  const { id = '' } = useParams();
  const { t, i18n } = useTranslation();
  const { getAccessToken } = useAuth();
  const announce = useAnnounce();
  const location = useLocation();
  const flash = (location.state as { flash?: string } | null)?.flash;
  const [actionError, setActionError] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);
  const locale = i18n.resolvedLanguage ?? 'fr';

  const load = useCallback(
    async () => dossiersApi.get(await getAccessToken(), id),
    [getAccessToken, id],
  );
  const dossier = useAsync(load);
  const heading = usePageHeading(dossier.status);

  const apply = useCallback(
    async (input: TransitionInput) => {
      setActionError(null);
      try {
        const updated = await dossiersApi.transition(await getAccessToken(), id, input);
        dossier.setData(updated);
        announce(t('dossier.statusChanged', { status: t(`status.${updated.status}`) }));
        heading.current?.focus();
      } catch (error) {
        // Les erreurs de saisie (400) sont gérées par le formulaire ; le reste est affiché ici.
        if (error instanceof ApiError && error.status === 400) throw error;
        setActionError(error);
        if (error instanceof ApiError && error.status === 409) await dossier.reload();
      }
    },
    [announce, dossier, getAccessToken, heading, id, t],
  );

  async function fire(event: DossierEvent) {
    setBusy(true);
    try {
      await apply({ event });
    } finally {
      setBusy(false);
    }
  }

  if (dossier.status === 'loading') return <Loading />;
  if (dossier.status === 'error') {
    return (
      <section aria-labelledby="dossier-title" className="space-y-4">
        <h1 id="dossier-title" ref={heading} tabIndex={-1} className="text-2xl font-bold">
          {t('dossier.unavailable')}
        </h1>
        <ErrorState error={dossier.error} />
      </section>
    );
  }

  const d: DossierDetail = dossier.data;
  const decisionAllowed = d.allowedEvents.some((e) => DECISION_SET.has(e));
  const simpleActions = d.allowedEvents.filter((e) => !DECISION_SET.has(e));

  const facts: Array<[string, string]> = [
    ['collaborator', d.collaboratorName],
    ['jobTitle', d.jobTitle],
    ['country', countryName(d.countryCode, locale)],
    ['startDate', formatDate(d.startDate, locale)],
    ['manager', d.manager?.displayName ?? '—'],
    ['requester', d.createdBy.displayName],
    ['equipmentNeeds', d.equipmentNeeds],
    ['step', t(`step.${d.step}`)],
    ['owner', d.owner ? t(`role.${d.owner}`) : t('dossier.noOwner')],
    ['lastAction', formatDateTime(d.lastActionAt, locale)],
  ];

  return (
    <article aria-labelledby="dossier-title" className="space-y-6">
      <Link
        to="/dossiers"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-action underline underline-offset-4"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        {t('dossier.back')}
      </Link>

      <header className="flex flex-wrap items-center gap-3">
        <h1 id="dossier-title" ref={heading} tabIndex={-1} className="text-2xl font-bold">
          {t('dossier.title', { reference: d.reference })}
        </h1>
        <StatusBadge status={d.status} />
      </header>

      {flash === 'sent' && (
        <p className="rounded-lg border border-valide bg-valide-fond p-3 text-valide">
          {t('newRequest.sentLong', { reference: d.reference })}
        </p>
      )}

      {d.state === DossierState.REFUSE && (
        <section
          aria-labelledby="refused-title"
          className="flex gap-3 rounded-lg border-2 border-alerte bg-alerte-fond p-4"
        >
          <CircleX aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-alerte" />
          <div>
            <h2 id="refused-title" className="font-sans text-base font-semibold text-alerte">
              {t('dossier.refusedTitle')}
            </h2>
            <p className="text-encre">{t('dossier.refusedBody')}</p>
            <p className="mt-2 text-encre">
              <span className="font-semibold">{t('dossier.reason')} : </span>
              {d.lastReason}
            </p>
          </div>
        </section>
      )}

      {d.state === DossierState.EN_PAUSE && (
        <section
          aria-labelledby="paused-title"
          className="flex gap-3 rounded-lg border-2 border-pause bg-pause-fond p-4"
        >
          <CirclePause aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-pause" />
          <div>
            <h2 id="paused-title" className="font-sans text-base font-semibold text-pause">
              {t('dossier.pausedTitle')}
            </h2>
            <p className="text-encre">{t('dossier.pausedBody')}</p>
            {d.lastReason && (
              <p className="mt-2 text-encre">
                <span className="font-semibold">{t('dossier.reason')} : </span>
                {d.lastReason}
              </p>
            )}
          </div>
        </section>
      )}

      {actionError !== null && (
        <div
          role="alert"
          className="rounded-lg border border-alerte bg-alerte-fond p-4 text-alerte"
        >
          {t(`apiError.${errorKey(actionError)}`)}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <section aria-labelledby="facts-title" className="rounded-lg border bg-white p-6">
          <h2 id="facts-title" className="mb-4 text-lg font-semibold">
            {t('dossier.factsTitle')}
          </h2>
          <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
            {facts.map(([key, value]) => (
              <div key={key}>
                <dt className="text-sm font-semibold text-graphite">{t(`dossier.fact.${key}`)}</dt>
                <dd className="text-encre">{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section
          aria-labelledby="action-title"
          className="rounded-lg border-2 border-action bg-white p-6"
        >
          <h2 id="action-title" className="mb-1 text-lg font-semibold text-action">
            {t('dossier.actionTitle')}
          </h2>
          {d.allowedEvents.length === 0 ? (
            <p className="text-graphite">
              {d.owner
                ? t('dossier.waitingFor', { owner: t(`role.${d.owner}`) })
                : t('dossier.finished')}
            </p>
          ) : (
            <div className="mt-4 space-y-4">
              {simpleActions.map((event) => (
                <div key={event} className="space-y-2">
                  <p className="text-sm text-graphite">{t(`event.${event}.help`)}</p>
                  <Button type="button" disabled={busy} onClick={() => void fire(event)}>
                    {t(`event.${event}.action`)}
                  </Button>
                </div>
              ))}
              {decisionAllowed && <DecisionForm submit={apply} />}
            </div>
          )}
        </section>
      </div>

      <section aria-labelledby="audit-title" className="rounded-lg border bg-white p-6">
        <h2 id="audit-title" className="text-lg font-semibold text-graphite">
          {t('dossier.auditTitle')}
        </h2>
        <p className="mb-4 text-sm text-graphite">{t('dossier.auditIntro')}</p>
        <ol className="space-y-3 border-l-2 border-graphite pl-5">
          {d.audit.map((entry) => (
            <li key={entry.id} className="relative">
              <span
                aria-hidden="true"
                className="absolute top-1.5 -left-[1.6rem] size-2.5 rounded-full bg-graphite"
              />
              <p className="font-medium text-encre">{t(`event.${entry.event}.done`)}</p>
              <p className="text-sm text-graphite">
                <time dateTime={entry.occurredAt}>{formatDateTime(entry.occurredAt, locale)}</time>
                {' · '}
                {entry.actor
                  ? `${entry.actor.displayName}${entry.actorRole ? ` (${t(`role.${entry.actorRole}`)})` : ''}`
                  : t('role.SYSTEME')}
              </p>
              {entry.reason && (
                <p className="text-sm text-encre">
                  <span className="font-semibold">{t('dossier.reason')} : </span>
                  {entry.reason}
                </p>
              )}
            </li>
          ))}
        </ol>
      </section>
    </article>
  );
}
