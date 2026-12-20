import {
  FIRE_FRP_SCALE,
  QUAKE_MAG_SCALE,
  SPECIES_IUCN_SCALE,
} from '../globe/colors';

export interface LayerVisualMeta {
  unidadePonto: string;
  unidadeCluster: string;
  legendaCluster: string;
  dicaZoom: string;
  colorScale?: { color: string; label: string }[];
  sizeScale?: { size: number; label: string }[];
}

export const LAYER_VISUAL_META: Record<string, LayerVisualMeta> = {
  'lixo-marinho-epa': {
    unidadePonto: 'Cada ponto = 1 registro de detrito marinho (item observado ou recolhido)',
    unidadeCluster: 'registros',
    legendaCluster: 'Bolhas maiores = mais registros agrupados na área',
    dicaZoom: 'Aproxime o zoom para ver cada registro individualmente',
    sizeScale: [
      { size: 10, label: 'Poucos' },
      { size: 16, label: 'Dezenas' },
      { size: 24, label: 'Centenas+' },
    ],
  },
  'incendio-nasa': {
    unidadePonto: 'Brasa = 1 foco de calor (NASA FIRMS). Brilho/cor = intensidade (FRP).',
    unidadeCluster: 'focos',
    legendaCluster: 'Mancha luminosa = grupo de focos; cor = FRP médio do grupo',
    dicaZoom: 'Aproxime o zoom para ver brasas individuais',
    colorScale: FIRE_FRP_SCALE.map(({ color, label }) => ({ color, label })),
    sizeScale: [
      { size: 10, label: 'Poucos' },
      { size: 16, label: 'Dezenas' },
      { size: 22, label: 'Muitos' },
    ],
  },
  sismos: {
    unidadePonto: 'Cada ponto = 1 evento sísmico (tamanho e cor = magnitude)',
    unidadeCluster: 'sismos',
    legendaCluster: 'Bolhas agrupam sismos; cor individual = magnitude',
    dicaZoom: 'Aproxime o zoom para ver sismos individuais',
    colorScale: QUAKE_MAG_SCALE.map(({ color, label }) => ({ color, label })),
  },
  'especies-ameacadas': {
    unidadePonto: 'Cada ponto = 1 ocorrência de espécie ameaçada (GBIF / IUCN)',
    unidadeCluster: 'ocorrências',
    legendaCluster: 'Bolhas agrupam ocorrências; cor = categoria IUCN',
    dicaZoom: 'Aproxime o zoom para ver cada ocorrência',
    colorScale: SPECIES_IUCN_SCALE.map(({ color, label }) => ({ color, label })),
  },
  'eventos-naturais': {
    unidadePonto: 'Cada ponto = 1 evento natural NASA EONET (tempestades, vulcões, incêndios…)',
    unidadeCluster: 'eventos',
    legendaCluster: 'Bolhas maiores = mais eventos agrupados',
    dicaZoom: 'Aproxime o zoom para ver eventos individuais',
  },
  'estacoes-openaq': {
    unidadePonto: 'Cada ponto = 1 estação de qualidade do ar (OpenAQ)',
    unidadeCluster: 'estações',
    legendaCluster: 'Bolhas maiores = mais estações agrupadas',
    dicaZoom: 'Aproxime o zoom para ver cada estação',
  },
  'geleiras-glims': {
    unidadePonto: 'Cada ponto = 1 geleira catalogada (GLIMS)',
    unidadeCluster: 'geleiras',
    legendaCluster: 'Bolhas maiores = mais geleiras agrupadas',
    dicaZoom: 'Aproxime o zoom numa região glaciar para carregar mais contornos',
  },
};

export function getLayerVisualMeta(layerId: string): LayerVisualMeta | undefined {
  return LAYER_VISUAL_META[layerId];
}

export function formatClusterLabel(layerId: string, count: number): string {
  const meta = getLayerVisualMeta(layerId);
  const unit = meta?.unidadeCluster ?? 'pontos';
  return `${count} ${unit}`;
}
