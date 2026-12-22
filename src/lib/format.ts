import type { PontoGloboV1 } from '../api/types/globe';
import type { EnsoFrequency, EnsoIndexName } from '../api/types/enso';
import { formatLocale, i18n } from '../i18n';

function hemispheres(lat: number, lon: number): { latDir: string; lonDir: string } {
  return {
    latDir: i18n.t(lat >= 0 ? 'coords.north' : 'coords.south'),
    lonDir: i18n.t(lon >= 0 ? 'coords.east' : 'coords.west'),
  };
}

export function formatCoordinates(lat: number, lon: number): string {
  const { latDir, lonDir } = hemispheres(lat, lon);
  return `${Math.abs(lat).toFixed(2)}° ${latDir}, ${Math.abs(lon).toFixed(2)}° ${lonDir}`;
}

export function formatGridLabel(lat: number, lon: number): string {
  const { latDir, lonDir } = hemispheres(lat, lon);
  return `${Math.abs(lat)}°${latDir}, ${Math.abs(lon)}°${lonDir}`;
}

export function formatDate(iso: string | null): string {
  if (!iso) return '—';
  return new Intl.DateTimeFormat(formatLocale(), {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(iso));
}

export function formatDateShort(iso: string | null): string {
  if (!iso) return '—';
  return new Intl.DateTimeFormat(formatLocale(), {
    day: '2-digit',
    month: 'short',
  }).format(new Date(iso));
}

export function formatDateMedium(value: string, timeZone?: string): string {
  return new Intl.DateTimeFormat(formatLocale(), { dateStyle: 'medium', timeZone }).format(new Date(value));
}

const ENSO_PERIOD_MONTHS: Record<Exclude<EnsoFrequency, 'weekly'>, [number, number]> = {
  seasonal: [-1, 1],
  bimonthly: [-1, 0],
  monthly: [0, 0],
};

const UNITLESS_ENSO_INDICES = new Set<EnsoIndexName>([
  'mei',
  'soi',
  'soi_eq',
  'trade_cpac',
  'trade_epac',
  'trade_wpac',
  'olr',
  'u200',
]);

export function formatEnsoPeriod(iso: string, frequency: EnsoFrequency): string {
  if (frequency === 'weekly') return formatDateMedium(iso, 'UTC');
  const center = new Date(iso);
  const monthAt = (offset: number) =>
    new Date(Date.UTC(center.getUTCFullYear(), center.getUTCMonth() + offset, 1));
  const month = new Intl.DateTimeFormat(formatLocale(), { month: 'short', timeZone: 'UTC' });
  const year = new Intl.DateTimeFormat(formatLocale(), { year: 'numeric', timeZone: 'UTC' });
  const [first, last] = ENSO_PERIOD_MONTHS[frequency];
  const months = first === last ? month.format(monthAt(first)) : `${month.format(monthAt(first))}–${month.format(monthAt(last))}`;
  return `${months} ${year.format(monthAt(last))}`;
}

export function formatAnomaly(value: number, celsius = true): string {
  const formatted = value.toLocaleString(formatLocale(), {
    minimumFractionDigits: 1,
    maximumFractionDigits: 2,
    signDisplay: 'exceptZero',
  });
  return celsius ? `${formatted} °C` : formatted;
}

export function formatRainAnomaly(value: number): string {
  const formatted = value.toLocaleString(formatLocale(), {
    maximumFractionDigits: 0,
    signDisplay: 'exceptZero',
  });
  return `${formatted} mm`;
}

export function isCelsiusEnsoIndex(index: EnsoIndexName): boolean {
  return !UNITLESS_ENSO_INDICES.has(index);
}

export function formatEnsoValue(value: number, index: EnsoIndexName): string {
  return formatAnomaly(value, isCelsiusEnsoIndex(index));
}

export function formatPercent(value: number): string {
  return new Intl.NumberFormat(formatLocale(), { style: 'percent', maximumFractionDigits: 0 }).format(value / 100);
}

export function formatRelativeTime(iso: string | null): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';

  const diffSec = Math.round((date.getTime() - Date.now()) / 1000);
  const abs = Math.abs(diffSec);
  const rtf = new Intl.RelativeTimeFormat(formatLocale(), { numeric: 'auto' });

  if (abs < 60) return rtf.format(diffSec, 'second');
  if (abs < 3600) return rtf.format(Math.round(diffSec / 60), 'minute');
  if (abs < 86400) return rtf.format(Math.round(diffSec / 3600), 'hour');
  if (abs < 86400 * 30) return rtf.format(Math.round(diffSec / 86400), 'day');
  return formatDate(iso);
}

export function formatNumber(value: number, decimals = 1): string {
  return value.toLocaleString(formatLocale(), {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatInteger(value: number): string {
  return value.toLocaleString(formatLocale());
}

export function formatDecimal(value: number, maximumFractionDigits = 2): string {
  return value.toLocaleString(formatLocale(), { maximumFractionDigits });
}

export function formatCompact(value: number): string {
  return new Intl.NumberFormat(formatLocale(), {
    notation: 'compact',
    compactDisplay: 'long',
    maximumFractionDigits: 2,
  }).format(value);
}

export function pointKey(p: PontoGloboV1): string {
  return `${p.idFonte}-${p.lat}-${p.lon}`;
}

export function parseCoordinates(input: string): { lat: number; lon: number } | null {
  const cleaned = input.trim().replace(/,/g, ' ').replace(/\s+/g, ' ');
  const parts = cleaned.split(' ');
  if (parts.length !== 2) return null;

  const lat = Number(parts[0]);
  const lon = Number(parts[1]);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  if (lat < -90 || lat > 90 || lon < -180 || lon > 180) return null;

  return { lat, lon };
}

export function archiveDateRange(days = 7): { startDate: string; endDate: string } {
  const end = new Date();
  const start = new Date();
  start.setDate(end.getDate() - days);
  const fmt = (d: Date) => d.toISOString().slice(0, 10);
  return { startDate: fmt(start), endDate: fmt(end) };
}

export function formatLayerCount(count: number, totalMatching?: number): string {
  if (totalMatching != null && totalMatching > count) {
    return i18n.t('layers.count.showing', {
      count: formatInteger(count),
      total: formatInteger(totalMatching),
    });
  }
  return i18n.t('layers.count.onMap', { count: formatInteger(count) });
}
