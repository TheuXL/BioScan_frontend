import { apiGet } from '../client';
import type { EnsoEpisodesResponse, EnsoForecast, EnsoIndexName, EnsoSeries, EnsoStatus } from '../types/enso';

export function fetchEnsoStatus() {
  return apiGet<EnsoStatus>('/api/enso');
}

export function fetchEnsoIndex(name: EnsoIndexName, from?: string) {
  return apiGet<EnsoSeries>(`/api/enso/indices/${name}`, { from });
}

export function fetchEnsoForecast() {
  return apiGet<EnsoForecast>('/api/enso/forecast');
}

export function fetchEnsoEpisodes(limit: number) {
  return apiGet<EnsoEpisodesResponse>('/api/enso/episodes', { limit });
}
