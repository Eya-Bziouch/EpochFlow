import { DossierState } from './states.js';

/**
 * Statuts visibles dans la timeline (source : <machine_a_etats>, « Statuts visibles »).
 * Envoyée = INITIALISE | En pause = EN_PAUSE | Validée = ACTIF | Clôturée = COMPTE_CLOTURE |
 * En cours = tous les autres états.
 * Les libellés affichés sont traduits côté front (clé i18n `status.<valeur>`).
 */
export const UiStatus = {
  ENVOYEE: 'ENVOYEE',
  EN_COURS: 'EN_COURS',
  EN_PAUSE: 'EN_PAUSE',
  VALIDEE: 'VALIDEE',
  CLOTUREE: 'CLOTUREE',
} as const;

export type UiStatus = (typeof UiStatus)[keyof typeof UiStatus];

export function toUiStatus(state: DossierState): UiStatus {
  switch (state) {
    case DossierState.INITIALISE:
      return UiStatus.ENVOYEE;
    case DossierState.EN_PAUSE:
      return UiStatus.EN_PAUSE;
    case DossierState.ACTIF:
      return UiStatus.VALIDEE;
    case DossierState.COMPTE_CLOTURE:
      return UiStatus.CLOTUREE;
    default:
      // FIN n'a pas de statut dédié dans le cadrage (ambiguïté A7, non tranchée).
      return UiStatus.EN_COURS;
  }
}
