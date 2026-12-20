import type { PontoGloboV1 } from '../../api/types/globe';
import { formatGridLabel, formatInteger, formatNumber } from '../../lib/format';

export interface FireRegion {
  lat: number;
  lon: number;
  count: number;
}

export interface FireInsights {
  count: number;
  maxFrp: number | null;
  avgFrp: number | null;
  highConfidencePct: number | null;
  topRegion: FireRegion | null;
}

function confidenceBucket(raw: unknown): 'high' | 'nominal' | 'low' | 'other' {
  const code = String(raw ?? '').trim().toLowerCase();
  if (code === 'h' || code === 'high') return 'high';
  if (code === 'n' || code === 'nominal') return 'nominal';
  if (code === 'l' || code === 'low') return 'low';
  const n = Number(raw);
  if (Number.isFinite(n)) {
    if (n >= 80) return 'high';
    if (n >= 30) return 'nominal';
    return 'low';
  }
  return 'other';
}

export function computeFireInsights(pontos: PontoGloboV1[]): FireInsights {
  let maxFrp: number | null = null;
  let frpSum = 0;
  let frpCount = 0;
  let high = 0;
  let confKnown = 0;
  const regions = new Map<string, FireRegion>();

  for (const p of pontos) {
    if (p.tipo !== 'incendio') continue;

    const frpRaw = p.detalhes?.frp;
    const frp = typeof frpRaw === 'number' ? frpRaw : Number(frpRaw);
    if (Number.isFinite(frp)) {
      frpSum += frp;
      frpCount += 1;
      if (maxFrp == null || frp > maxFrp) maxFrp = frp;
    }

    const bucket = confidenceBucket(p.detalhes?.confidence ?? p.severidade);
    if (bucket !== 'other') {
      confKnown += 1;
      if (bucket === 'high') high += 1;
    }

    const lat = Math.round(p.lat / 2) * 2;
    const lon = Math.round(p.lon / 2) * 2;
    const key = `${lat}_${lon}`;
    const region = regions.get(key) ?? { lat, lon, count: 0 };
    region.count += 1;
    regions.set(key, region);
  }

  let topRegion: FireRegion | null = null;
  for (const region of regions.values()) {
    if (!topRegion || region.count > topRegion.count) topRegion = region;
  }

  return {
    count: pontos.length,
    maxFrp,
    avgFrp: frpCount > 0 ? frpSum / frpCount : null,
    highConfidencePct: confKnown > 0 ? Math.round((high / confKnown) * 100) : null,
    topRegion,
  };
}

export function formatFireRegion({ lat, lon, count }: FireRegion): string {
  return `${formatGridLabel(lat, lon)} (${formatInteger(count)})`;
}

export function formatFrp(value: number): string {
  return `${formatNumber(value, value >= 100 ? 0 : 1)} MW`;
}
