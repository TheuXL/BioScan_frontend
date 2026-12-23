export const ENSO_VIEWS = [
  'status',
  'forecast',
  'brazil',
  'alerts',
  'signals',
  'news',
  'explainer',
  'history',
  'episodes',
] as const;

export type EnsoViewId = (typeof ENSO_VIEWS)[number];

const VIEW_PARAM = 'view';

export function isEnsoViewId(value: string | null): value is EnsoViewId {
  return ENSO_VIEWS.includes(value as EnsoViewId);
}

export function readEnsoViewFromUrl(search = window.location.search): EnsoViewId | null {
  const value = new URLSearchParams(search).get(VIEW_PARAM);
  return isEnsoViewId(value) ? value : null;
}

export function writeEnsoViewToUrl(view: EnsoViewId | null, mode: 'push' | 'replace' = 'push'): void {
  const url = new URL(window.location.href);
  if (view) url.searchParams.set(VIEW_PARAM, view);
  else url.searchParams.delete(VIEW_PARAM);
  const next = `${url.pathname}${url.search}${url.hash}`;
  if (mode === 'replace') window.history.replaceState({}, '', next);
  else window.history.pushState({}, '', next);
}
