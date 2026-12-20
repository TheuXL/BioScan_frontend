import type { PontoGloboV1 } from '../../api/types/globe';
import { formatInteger, formatNumber } from '../../lib/format';

export interface FireInsights {
  count: number;
  maxFrp: number | null;
  avgFrp: number | null;
  highConfidencePct: number | null;
  topRegionLabel: string | null;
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

function regionKey(lat: number, lon: number): string {
  const latKey = Math.round(lat / 2) * 2;
  const lonKey = Math.round(lon / 2) * 2;
  const latDir = latKey >= 0 ? 'N' : 'S';
  const lonDir = lonKey >= 0 ? 'L' : 'O';
  return `${Math.abs(latKey)}°${latDir}, ${Math.abs(lonKey)}°${lonDir}`;
}

export function computeFireInsights(pontos: PontoGloboV1[]): FireInsights {
  let maxFrp: number | null = null;
  let frpSum = 0;
  let frpCount = 0;
  let high = 0;
  let confKnown = 0;
  const regions = new Map<string, number>();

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

    const key = regionKey(p.lat, p.lon);
    regions.set(key, (regions.get(key) ?? 0) + 1);
  }

  let topRegionLabel: string | null = null;
  let topCount = 0;
  for (const [label, count] of regions) {
    if (count > topCount) {
      topCount = count;
      topRegionLabel = `${label} (${formatInteger(count)})`;
    }
  }

  return {
    count: pontos.length,
    maxFrp,
    avgFrp: frpCount > 0 ? frpSum / frpCount : null,
    highConfidencePct: confKnown > 0 ? Math.round((high / confKnown) * 100) : null,
    topRegionLabel,
  };
}

export function formatFrp(value: number): string {
  return `${formatNumber(value, value >= 100 ? 0 : 1)} MW`;
}
