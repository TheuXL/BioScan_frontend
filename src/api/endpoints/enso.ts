import { apiGet } from '../client';
import type { EnsoIndexName, EnsoSeries, EnsoStatus } from '../types/enso';

export function fetchEnsoStatus() {
  return apiGet<EnsoStatus>('/api/enso');
}

export function fetchEnsoIndex(name: EnsoIndexName, from?: string) {
  return apiGet<EnsoSeries>(`/api/enso/indices/${name}`, { from });
}
