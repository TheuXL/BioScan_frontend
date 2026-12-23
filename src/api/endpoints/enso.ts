import { apiGet } from '../client';
import type {
  BrazilMapVariable,
  BrazilMapsResponse,
  BrazilOutlook,
  EnsoAlertFilters,
  EnsoAlertGeometryResponse,
  EnsoAlertsResponse,
  EnsoEpisodesResponse,
  EnsoForecast,
  EnsoIndexName,
  EnsoNewsResponse,
  EnsoPlume,
  EnsoSeries,
  EnsoSignals,
  EnsoStatus,
} from '../types/enso';

export function fetchEnsoStatus() {
  return apiGet<EnsoStatus>('/api/enso');
}

export function fetchEnsoIndex(name: EnsoIndexName, from?: string, to?: string) {
  return apiGet<EnsoSeries>(`/api/enso/indices/${name}`, { from, to });
}

export function fetchEnsoForecast() {
  return apiGet<EnsoForecast>('/api/enso/forecast');
}

export function fetchEnsoPlume() {
  return apiGet<EnsoPlume>('/api/enso/plume');
}

export function fetchEnsoBrazilMaps(params: { season?: string; year?: number; variable?: BrazilMapVariable } = {}) {
  return apiGet<BrazilMapsResponse>('/api/enso/brazil-maps', params);
}

export function fetchEnsoEpisodes(limit: number) {
  return apiGet<EnsoEpisodesResponse>('/api/enso/episodes', { limit });
}

export function fetchEnsoBrazilOutlook() {
  return apiGet<BrazilOutlook>('/api/enso/brazil-outlook');
}

export function fetchEnsoAlerts(filters: EnsoAlertFilters) {
  return apiGet<EnsoAlertsResponse>('/api/enso/alerts', { ...filters });
}

export function fetchEnsoAlertGeometry(filters: EnsoAlertFilters = {}) {
  return apiGet<EnsoAlertGeometryResponse>('/api/enso/alerts/geometry', { ...filters });
}

export function fetchEnsoSignals(days: number) {
  return apiGet<EnsoSignals>('/api/enso/signals', { days });
}

export function fetchEnsoNews(limit: number) {
  return apiGet<EnsoNewsResponse>('/api/enso/news', { limit });
}
