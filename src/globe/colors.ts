import { Color, ConstantProperty, VerticalOrigin, HorizontalOrigin } from 'cesium';
import type { PontoGloboV1 } from '../api/types/globe';
import { createEmberIcon } from './clusterIcon';

export const FIRE_FRP_SCALE = [
  { color: '#FFE066', labelKey: 'legend.fire.low', min: 0 },
  { color: '#FFB020', labelKey: 'legend.fire.moderate', min: 5 },
  { color: '#FF6B2C', labelKey: 'legend.fire.high', min: 20 },
  { color: '#E11D48', labelKey: 'legend.fire.intense', min: 50 },
] as const;

export const QUAKE_MAG_SCALE = [
  { color: '#FFD166', labelKey: 'legend.quake.low', min: 0 },
  { color: '#FB923C', labelKey: 'legend.quake.mid', min: 4.5 },
  { color: '#C026D3', labelKey: 'legend.quake.high', min: 6 },
] as const;

export const SPECIES_IUCN_SCALE = [
  { color: '#E11D48', labelKey: 'legend.species.cr' },
  { color: '#FB923C', labelKey: 'legend.species.en' },
  { color: '#FFD166', labelKey: 'legend.species.vu' },
  { color: '#4ADE80', labelKey: 'legend.species.other' },
] as const;

const COLORS = {
  fireLow: '#FFE066',
  fireMid: '#FFB020',
  fireHigh: '#FF6B2C',
  firePeak: '#E11D48',
  earthquake: '#FFD166',
  earthquakeMid: '#FB923C',
  earthquakeHigh: '#C026D3',
  ocean: '#43D8F2',
  glacier: '#B8ECFF',
  speciesCR: '#E11D48',
  speciesEN: '#FB923C',
  speciesVU: '#FFD166',
  speciesDefault: '#4ADE80',
  event: '#F97316',
  air: '#A78BFA',
  uiActive: '#00F1FE',
};

function readFrp(p: PontoGloboV1): number | null {
  const raw = p.detalhes?.frp;
  const n = typeof raw === 'number' ? raw : Number(raw);
  return Number.isFinite(n) ? n : null;
}

export function fireColorFromFrp(frp: number | null, confidence?: unknown): string {
  if (frp != null) {
    if (frp >= 50) return COLORS.firePeak;
    if (frp >= 20) return COLORS.fireHigh;
    if (frp >= 5) return COLORS.fireMid;
    return COLORS.fireLow;
  }

  const code = String(confidence ?? '').trim().toLowerCase();
  if (code === 'h' || code === 'high') return COLORS.fireHigh;
  if (code === 'l' || code === 'low') return COLORS.fireLow;
  return COLORS.fireMid;
}

export function severityToColor(
  tipo: string,
  severidade: string | number | null,
  point?: PontoGloboV1,
): string {
  if (tipo === 'incendio') {
    return fireColorFromFrp(
      point ? readFrp(point) : null,
      point?.detalhes?.confidence ?? severidade,
    );
  }
  if (tipo === 'sismo') {
    const mag = typeof severidade === 'number' ? severidade : parseFloat(String(severidade));
    if (mag >= 6) return COLORS.earthquakeHigh;
    if (mag >= 4.5) return COLORS.earthquakeMid;
    return COLORS.earthquake;
  }
  if (tipo === 'lixo_marinho') return COLORS.ocean;
  if (tipo === 'geleira') return COLORS.glacier;
  if (tipo === 'evento_natural') return COLORS.event;
  if (tipo === 'estacao_ar') return COLORS.air;
  if (tipo === 'ameacada_gbif') {
    const cat = String(severidade ?? '').toUpperCase();
    if (cat === 'CR') return COLORS.speciesCR;
    if (cat === 'EN') return COLORS.speciesEN;
    if (cat === 'VU') return COLORS.speciesVU;
    return COLORS.speciesDefault;
  }
  return COLORS.uiActive;
}

export function magnitudeToPixelSize(
  severidade: string | number | null,
  tipo: string,
  point?: PontoGloboV1,
): number {
  if (tipo === 'sismo') {
    const mag = typeof severidade === 'number' ? severidade : parseFloat(String(severidade)) || 3;
    return Math.min(18, Math.max(6, mag * 2.5));
  }
  if (tipo === 'incendio') {
    const frp = point ? readFrp(point) : null;
    if (frp != null) {
      return Math.min(14, Math.max(5, 4 + Math.log10(frp + 1) * 3.8));
    }
    return 6;
  }
  if (tipo === 'lixo_marinho') return 7;
  if (tipo === 'geleira') return 7;
  return 6;
}

export function cssColorToCesium(css: string): Color {
  return Color.fromCssColorString(css);
}

export function entityFromPoint(p: PontoGloboV1, layerId: string) {
  const color = severityToColor(p.tipo, p.severidade, p);
  const size = magnitudeToPixelSize(p.severidade, p.tipo, p);

  if (p.tipo === 'incendio') {
    const emberSize = Math.round(size * 2.4);
    return {
      id: `${layerId}:${p.idFonte}`,
      position: undefined as never,
      billboard: {
        image: createEmberIcon(color, size),
        width: emberSize,
        height: emberSize,
        color: Color.WHITE,
        disableDepthTestDistance: Number.POSITIVE_INFINITY,
        verticalOrigin: VerticalOrigin.CENTER,
        horizontalOrigin: HorizontalOrigin.CENTER,
      },
      properties: {
        bioscanPoint: new ConstantProperty(p),
        bioscanLayerId: new ConstantProperty(layerId),
      },
    };
  }

  return {
    id: `${layerId}:${p.idFonte}`,
    position: undefined as never,
    point: {
      pixelSize: size,
      color: cssColorToCesium(color),
      outlineColor: Color.WHITE.withAlpha(0.35),
      outlineWidth: 1,
      disableDepthTestDistance: Number.POSITIVE_INFINITY,
    },
    properties: {
      bioscanPoint: new ConstantProperty(p),
      bioscanLayerId: new ConstantProperty(layerId),
    },
  };
}
