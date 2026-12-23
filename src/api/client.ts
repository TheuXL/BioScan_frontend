import { i18n } from '../i18n';
import type { BioscanMeta } from './types/globe';

export class ApiError extends Error {
  status: number;
  body: { message?: string; hint?: string };

  constructor(status: number, body: { message?: string; hint?: string }) {
    super(body.message ?? `HTTP ${status}`);
    this.name = 'ApiError';
    this.status = status;
    this.body = body;
  }
}

const base = import.meta.env.VITE_API_BASE_URL ?? '';

export function humanApiError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 503) return i18n.t('errors.unavailable');
    if (error.status === 502) return i18n.t('errors.upstreamOffline');
    if (error.status === 404) return i18n.t('errors.noData');
    if (error.status === 400) return i18n.t('errors.badRequest');
    const msg = error.body.message ?? '';
    if (/api[_-]?key|mongodb|\.env/i.test(msg)) return i18n.t('errors.unavailable');
    return msg || i18n.t('errors.loadFailed');
  }
  if (error instanceof Error) return i18n.t('errors.loadFailed');
  return i18n.t('errors.unknown');
}

function buildUrl(path: string, params?: Record<string, string | number | undefined>): URL {
  const url = new URL(path, base || window.location.origin);
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== '') url.searchParams.set(k, String(v));
    });
  }
  return url;
}

export async function apiGet<T>(
  path: string,
  params?: Record<string, string | number | undefined>,
): Promise<T> {
  const url = buildUrl(path, params);
  const res = await fetch(url.toString());
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, body);
  return body as T;
}

export async function apiGetBlob(
  path: string,
  params?: Record<string, string | number | undefined>,
): Promise<{ blob: Blob; fileName: string | undefined }> {
  const url = buildUrl(path, params);
  const res = await fetch(url.toString());
  if (!res.ok) throw new ApiError(res.status, await res.json().catch(() => ({})));
  const disposition = res.headers.get('Content-Disposition') ?? '';
  const encodedName = /filename\*=UTF-8''([^;]+)/i.exec(disposition)?.[1];
  const fileName = encodedName
    ? decodeURIComponent(encodedName)
    : /filename="?([^";]+)"?/i.exec(disposition)?.[1];
  return { blob: await res.blob(), fileName };
}

export async function apiPost<T>(
  path: string,
  params?: Record<string, string | number | undefined>,
  body?: Record<string, unknown>,
): Promise<T> {
  const url = buildUrl(path, params);
  const res = await fetch(url.toString(), {
    method: 'POST',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const resBody = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, resBody);
  return resBody as T;
}

export function hasCacheMeta(data: unknown): BioscanMeta | undefined {
  if (data && typeof data === 'object' && 'bioscan_meta' in data) {
    return (data as { bioscan_meta: BioscanMeta }).bioscan_meta;
  }
  return undefined;
}
