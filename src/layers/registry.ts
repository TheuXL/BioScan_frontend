import { fetchEnsoAlertGeometry } from '../api/endpoints/enso';
import { fetchFireNasa } from '../api/endpoints/fire';
import { fetchSismos, fetchEspeciesAmeacadas } from '../api/endpoints/globe';
import { fetchOceanEpa } from '../api/endpoints/ocean';
import { fetchGeleiras } from '../api/endpoints/glaciers';
import { fetchEonetLayer } from './adapters/eonet';
import { fetchOpenAqLayer } from './adapters/openaq';
import {
  fetchAllGlobePages,
  GLOBE_DEFAULT_LIMIT,
  GLOBE_PAGE_SIZE,
} from '../lib/globeLimits';
import {
  SST_ANOMALY_CREDIT,
  SST_ANOMALY_LAYER_ID,
  SST_ANOMALY_MAX_LEVEL,
  sstAnomalyTileUrl,
} from './anomalia-sst-gibs/sstAnomaly';
import type { GlobeLayerDefinition, AppDomain } from './types';
import type { RespostaCamadaGloboV1 } from '../api/types/globe';

async function fetchFireLayer(
  query?: Record<string, string | number>,
): Promise<RespostaCamadaGloboV1> {
  return fetchAllGlobePages(
    (offset, limit) => fetchFireNasa(limit, { ...query, offset }),
    GLOBE_PAGE_SIZE,
  );
}

async function fetchOceanLayer(
  query?: Record<string, string | number>,
): Promise<RespostaCamadaGloboV1> {
  return fetchAllGlobePages(
    (offset, limit) => fetchOceanEpa(limit, { ...query, offset }),
    GLOBE_PAGE_SIZE,
  );
}

export const LAYER_REGISTRY: GlobeLayerDefinition[] = [
  {
    id: 'sismos',
    dominio: 'fire',
    mode: 'pontoGloboV1',
    endpoint: '/api/globe/sismos',
    defaultQuery: { limit: GLOBE_DEFAULT_LIMIT },
    corAccent: '#FFD166',
    disponivel: true,
    supportsViewportFilter: true,
    reportId: 'sismo',
    fetchFn: (q) => fetchSismos(Number(q?.limit ?? GLOBE_DEFAULT_LIMIT), q),
  },
  {
    id: 'incendio-nasa',
    dominio: 'fire',
    mode: 'pontoGloboV1',
    endpoint: '/api/fire/nasa',
    defaultQuery: {},
    corAccent: '#FF6B2C',
    disponivel: true,
    supportsTimeFilter: true,
    reportId: 'incendio',
    fetchFn: (q) => fetchFireLayer(q),
  },
  {
    id: 'eventos-naturais',
    dominio: 'fire',
    mode: 'pontoGloboV1',
    endpoint: '/api/events',
    defaultQuery: { limit: GLOBE_DEFAULT_LIMIT, status: 'open' },
    corAccent: '#F97316',
    disponivel: true,
    fetchFn: (q) => fetchEonetLayer(q),
  },
  {
    id: 'lixo-marinho-epa',
    dominio: 'ocean',
    mode: 'pontoGloboV1',
    endpoint: '/api/ocean/epa',
    defaultQuery: {},
    corAccent: '#43D8F2',
    disponivel: true,
    reportId: 'lixo_marinho',
    fetchFn: (q) => fetchOceanLayer(q),
  },
  {
    id: 'geleiras-glims',
    dominio: 'ocean',
    mode: 'pontoGloboV1',
    endpoint: '/api/globe/geleiras',
    defaultQuery: { limit: GLOBE_DEFAULT_LIMIT, layer: 'outlines' },
    corAccent: '#B8ECFF',
    disponivel: true,
    supportsViewportFilter: true,
    reportId: 'geleira',
    fetchFn: (q) => fetchGeleiras(Number(q?.limit ?? GLOBE_DEFAULT_LIMIT), q),
  },
  {
    id: 'estacoes-openaq',
    dominio: 'climate',
    mode: 'pontoGloboV1',
    endpoint: '/api/openaq/locations',
    defaultQuery: { limit: GLOBE_DEFAULT_LIMIT },
    corAccent: '#A78BFA',
    disponivel: false,
    requiresOpenAq: true,
    fetchFn: (q) => fetchOpenAqLayer(q),
  },
  {
    id: 'especies-ameacadas',
    dominio: 'forests',
    mode: 'pontoGloboV1',
    endpoint: '/api/globe/especies-ameacadas',
    defaultQuery: { limit: GLOBE_DEFAULT_LIMIT },
    corAccent: '#4ADE80',
    disponivel: true,
    requiresMongo: true,
    supportsViewportFilter: true,
    reportId: 'ameacada_gbif',
    fetchFn: (q) => fetchEspeciesAmeacadas(Number(q?.limit ?? GLOBE_DEFAULT_LIMIT), q),
  },
  {
    id: SST_ANOMALY_LAYER_ID,
    dominio: 'enso',
    mode: 'imagery',
    endpoint: 'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/GHRSST_L4_MUR_Sea_Surface_Temperature_Anomalies',
    corAccent: '#FF6B4A',
    disponivel: true,
    supportsTimeFilter: true,
    reportId: 'anomalia_sst',
    imagery: {
      maximumLevel: SST_ANOMALY_MAX_LEVEL,
      credit: SST_ANOMALY_CREDIT,
      urlForDate: sstAnomalyTileUrl,
    },
  },
  {
    id: 'avisos-inmet',
    dominio: 'enso',
    mode: 'geoJson',
    endpoint: '/api/enso/alerts/geometry',
    corAccent: '#FFFE00',
    disponivel: true,
    requiresMongo: true,
    reportId: 'aviso_inmet',
    fetchGeoJsonFn: () => fetchEnsoAlertGeometry(),
  },
];

export function getLayerById(id: string): GlobeLayerDefinition | undefined {
  return LAYER_REGISTRY.find((layer) => layer.id === id);
}

export function getLayersByDomain(domain: AppDomain): GlobeLayerDefinition[] {
  return LAYER_REGISTRY.filter((layer) => layer.dominio === domain);
}
