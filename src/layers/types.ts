import type { RespostaCamadaGloboV1 } from '../api/types/globe';

export type LayerDataMode = 'pontoGloboV1' | 'geoJson' | 'series';
export type LayerStatus = 'idle' | 'loading' | 'success' | 'error' | 'empty';
export type AppDomain = 'fire' | 'ocean' | 'climate' | 'forests';
export type ReportLayerId = 'incendio' | 'ameacada_gbif' | 'sismo' | 'lixo_marinho' | 'geleira';
export type ReportLanguage =
  | 'en'
  | 'zh'
  | 'hi'
  | 'es'
  | 'fr'
  | 'ar'
  | 'bn'
  | 'pt'
  | 'ru'
  | 'ur'
  | 'id'
  | 'de'
  | 'ja';

export interface GlobeLayerDefinition {
  id: string;
  dominio: AppDomain | 'outros';
  nomeExibicao: string;
  descricaoCurta: string;
  mode: LayerDataMode;
  endpoint: string;
  defaultQuery?: Record<string, string | number>;
  corAccent: string;
  disponivel: boolean;
  requiresMongo?: boolean;
  requiresOpenAq?: boolean;
  supportsTimeFilter?: boolean;
  supportsViewportFilter?: boolean;
  reportId?: ReportLayerId;
  fetchFn: (query?: Record<string, string | number>) => Promise<RespostaCamadaGloboV1>;
}

export type SidebarTab = 'layers' | 'analysis' | 'monitoring';
