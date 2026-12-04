import type { JourneyStep } from './journey.js';
import type { EventActor } from './permissions.js';
import type { Role } from './roles.js';
import type { DossierEvent, DossierState } from './states.js';
import type { DisplayStatus } from './ui-status.js';

/**
 * Contrat JSON entre l'API et la SPA. Dates : chaînes ISO 8601 en UTC, sauf `startDate`
 * (date calendaire AAAA-MM-JJ, sans heure). Aucun mot de passe ni secret n'y figure.
 */

export interface PersonRef {
  id: string;
  displayName: string;
}

/** Utilisateur connecté, tel que l'API le reconnaît (rôles issus du jeton OIDC). */
export interface MeResponse extends PersonRef {
  email: string;
  roles: Role[];
}

export interface DossierSummary {
  id: string;
  reference: string;
  state: DossierState;
  status: DisplayStatus;
  step: JourneyStep;
  /** Acteur dont on attend la prochaine action (null : dossier terminé). */
  owner: EventActor | null;
  collaboratorName: string;
  jobTitle: string;
  countryCode: string;
  startDate: string;
  createdBy: PersonRef;
  manager: PersonRef | null;
  /** Date de la dernière action (dernière ligne d'audit, ou création). */
  lastActionAt: string;
  createdAt: string;
}

/** Ligne d'audit de la création du dossier (avant toute transition). */
export const DOSSIER_CREATED_EVENT = 'DOSSIER_CREE' as const;

export interface AuditEntry {
  id: string;
  event: DossierEvent | typeof DOSSIER_CREATED_EVENT;
  fromState: DossierState;
  toState: DossierState;
  actorType: 'USER' | 'SYSTEM';
  actor: PersonRef | null;
  actorRole: Role | null;
  occurredAt: string;
  reason: string | null;
}

export interface DossierDetail extends DossierSummary {
  equipmentNeeds: string;
  /** Actions que l'utilisateur connecté peut déclencher maintenant (machine + rôle + séparation). */
  allowedEvents: DossierEvent[];
  /** Motif de la dernière décision de refus ou de mise en attente, s'il y en a un. */
  lastReason: string | null;
  audit: AuditEntry[];
}

export interface CreateDossierInput {
  collaboratorFirstName: string;
  collaboratorLastName: string;
  jobTitle: string;
  countryCode: string;
  /** AAAA-MM-JJ, aujourd'hui ou plus tard. */
  startDate: string;
  managerId: string;
  equipmentNeeds: string;
}

export interface TransitionInput {
  event: DossierEvent;
  reason?: string;
}

/** Codes d'erreur de validation, traduits côté front (clé i18n `errors.<code>`). */
export type ValidationCode =
  'required' | 'tooShort' | 'tooLong' | 'invalid' | 'pastDate' | 'unknownManager' | 'notAllowed';

/** Corps d'une réponse 400 : un code par champ en erreur. */
export interface ValidationErrorBody {
  statusCode: 400;
  message: string;
  errors: Record<string, ValidationCode>;
}
