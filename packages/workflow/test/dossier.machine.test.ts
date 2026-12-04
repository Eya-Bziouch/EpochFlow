import { describe, expect, it } from '@jest/globals';
import { createActor } from 'xstate';
import { ALL_STATES, DossierEvent as E, DossierState as S } from '@epochflow/shared';
import {
  ForbiddenTransitionError,
  allowedEvents,
  dossierMachine,
  isTransitionAllowed,
  nextState,
} from '../src/index.js';

/** Les 12 transitions de <machine_a_etats>, recopiées du cadrage. */
const TRANSITIONS_DU_CADRAGE: ReadonlyArray<[S, E, S]> = [
  [S.INITIALISE, E.DEMANDE_SOUMISE, S.VERIFICATION_MATERIEL],
  [S.VERIFICATION_MATERIEL, E.MATERIEL_DISPONIBLE, S.COMPTE_EN_CREATION],
  [S.VERIFICATION_MATERIEL, E.MATERIEL_INDISPONIBLE, S.EN_PAUSE],
  [S.EN_PAUSE, E.MATERIEL_TOUJOURS_MANQUANT, S.EN_PAUSE],
  [S.EN_PAUSE, E.MATERIEL_RECU, S.COMPTE_EN_CREATION],
  [S.COMPTE_EN_CREATION, E.COMPTE_ACTIVE, S.ACTIF],
  [S.ACTIF, E.DEPART_NOTIFIE, S.DESACTIVATION_ARCHIVAGE],
  [S.DESACTIVATION_ARCHIVAGE, E.PLANIFICATION_EFFECTUEE, S.BOITE_MAIL_SURVEILLEE],
  [S.BOITE_MAIL_SURVEILLEE, E.SURVEILLANCE_TICK, S.BOITE_MAIL_SURVEILLEE],
  [S.BOITE_MAIL_SURVEILLEE, E.LIMITE_ATTEINTE, S.RELANCES_ALERTES],
  [S.RELANCES_ALERTES, E.CLOTURE_CONFIRMEE, S.COMPTE_CLOTURE],
  [S.COMPTE_CLOTURE, E.ARCHIVAGE_TERMINE, S.FIN],
];

describe('dossierMachine : conformité au cadrage', () => {
  it('démarre en INITIALISE et contient exactement les 10 états du cadrage', () => {
    const actor = createActor(dossierMachine, { input: {} }).start();
    expect(actor.getSnapshot().value).toBe(S.INITIALISE);
    expect(Object.keys(dossierMachine.states).sort()).toEqual([...ALL_STATES].sort());
    actor.stop();
  });

  it.each(TRANSITIONS_DU_CADRAGE)('%s --%s--> %s est autorisée', (from, event, to) => {
    expect(isTransitionAllowed(from, event)).toBe(true);
    expect(nextState(from, event)).toBe(to);
  });

  it("n'autorise aucune transition hors cadrage (12 au total)", () => {
    const total = ALL_STATES.reduce((n, state) => n + allowedEvents(state).length, 0);
    expect(total).toBe(TRANSITIONS_DU_CADRAGE.length);
  });

  it('FIN est un état final sans transition sortante', () => {
    expect(allowedEvents(S.FIN)).toEqual([]);
  });
});

describe('dossierMachine : transitions interdites', () => {
  it('rejette COMPTE_ACTIVE depuis INITIALISE (on ne saute pas la vérification du matériel)', () => {
    expect(isTransitionAllowed(S.INITIALISE, E.COMPTE_ACTIVE)).toBe(false);
    expect(() => nextState(S.INITIALISE, E.COMPTE_ACTIVE)).toThrow(ForbiddenTransitionError);
  });

  it('rejette une clôture anticipée depuis BOITE_MAIL_SURVEILLEE (relances obligatoires)', () => {
    expect(() => nextState(S.BOITE_MAIL_SURVEILLEE, E.CLOTURE_CONFIRMEE)).toThrow(
      ForbiddenTransitionError,
    );
  });

  it("un acteur XState ignore l'événement interdit et reste dans son état", () => {
    const actor = createActor(dossierMachine, { input: {} }).start();
    actor.send({ type: E.DEPART_NOTIFIE });
    expect(actor.getSnapshot().value).toBe(S.INITIALISE);
    actor.stop();
  });
});
