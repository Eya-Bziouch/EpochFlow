import type {
  CreateDossierInput,
  DossierDetail,
  DossierSummary,
  PersonRef,
  TransitionInput,
} from '@epochflow/shared';
import { apiFetch } from './client';

export const dossiersApi = {
  list: (token: string, mine = false) =>
    apiFetch<DossierSummary[]>(`/dossiers${mine ? '?mine=true' : ''}`, token),
  get: (token: string, id: string) => apiFetch<DossierDetail>(`/dossiers/${id}`, token),
  create: (token: string, input: CreateDossierInput) =>
    apiFetch<DossierDetail>('/dossiers', token, { method: 'POST', body: input }),
  transition: (token: string, id: string, input: TransitionInput) =>
    apiFetch<DossierDetail>(`/dossiers/${id}/transitions`, token, { method: 'POST', body: input }),
  managers: (token: string) => apiFetch<PersonRef[]>('/dossiers/managers', token),
};
