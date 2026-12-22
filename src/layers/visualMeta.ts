import {
  FIRE_FRP_SCALE,
  QUAKE_MAG_SCALE,
  SPECIES_IUCN_SCALE,
} from '../globe/colors';

export interface LayerVisualMeta {
  colorScale?: { color: string; labelKey: string }[];
  sizeScale?: { size: number; labelKey: string }[];
}

export const LAYER_VISUAL_META: Record<string, LayerVisualMeta> = {
  'lixo-marinho-epa': {
    sizeScale: [
      { size: 10, labelKey: 'legend.size.few' },
      { size: 16, labelKey: 'legend.size.dozens' },
      { size: 24, labelKey: 'legend.size.hundreds' },
    ],
  },
  'incendio-nasa': {
    colorScale: FIRE_FRP_SCALE.map(({ color, labelKey }) => ({ color, labelKey })),
    sizeScale: [
      { size: 10, labelKey: 'legend.size.few' },
      { size: 16, labelKey: 'legend.size.dozens' },
      { size: 22, labelKey: 'legend.size.many' },
    ],
  },
  sismos: {
    colorScale: QUAKE_MAG_SCALE.map(({ color, labelKey }) => ({ color, labelKey })),
  },
  'especies-ameacadas': {
    colorScale: SPECIES_IUCN_SCALE.map(({ color, labelKey }) => ({ color, labelKey })),
  },
  'eventos-naturais': {},
  'estacoes-openaq': {},
  'geleiras-glims': {},
  'anomalia-sst-gibs': {
    colorScale: [
      { color: '#2B6CB0', labelKey: 'layers.anomalia-sst-gibs.cool' },
      { color: '#E2E8F0', labelKey: 'layers.anomalia-sst-gibs.neutral' },
      { color: '#E53E3E', labelKey: 'layers.anomalia-sst-gibs.warm' },
    ],
  },
  'avisos-inmet': {
    colorScale: [
      { color: '#FFFE00', labelKey: 'enso.alerts.severity.potential_danger' },
      { color: '#FF8C00', labelKey: 'enso.alerts.severity.danger' },
      { color: '#FF0000', labelKey: 'enso.alerts.severity.great_danger' },
    ],
  },
};

export function getLayerVisualMeta(layerId: string): LayerVisualMeta | undefined {
  return LAYER_VISUAL_META[layerId];
}
