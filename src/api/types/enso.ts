export type EnsoIndexName =
  | 'roni'
  | 'oni'
  | 'nino12_weekly'
  | 'nino3_weekly'
  | 'nino34_weekly'
  | 'nino4_weekly'
  | 'mei'
  | 'soi'
  | 'soi_eq'
  | 'trade_cpac'
  | 'trade_epac'
  | 'trade_wpac'
  | 'olr'
  | 'u200';

export type EnsoFrequency = 'seasonal' | 'bimonthly' | 'monthly' | 'weekly';
export type EnsoPhase = 'el_nino' | 'neutral' | 'la_nina';
export type EnsoIntensity = 'weak' | 'moderate' | 'strong' | 'very_strong';
export type EnsoTrend = 'rising' | 'falling' | 'stable';
export type EnsoAlertStatus =
  | 'not_active'
  | 'el_nino_watch'
  | 'el_nino_advisory'
  | 'final_el_nino_advisory'
  | 'la_nina_watch'
  | 'la_nina_advisory'
  | 'final_la_nina_advisory';

export interface EnsoValue {
  date: string;
  label: string;
  value: number;
  total?: number;
}

export interface EnsoEpisode {
  phase: EnsoPhase;
  start: EnsoValue;
  end: EnsoValue;
  seasons: number;
  peak: EnsoValue;
  intensity: EnsoIntensity;
  established: boolean;
  ongoing: boolean;
}

export interface EnsoVote {
  index: EnsoIndexName;
  value: number;
  phase: EnsoPhase;
  agrees: boolean;
}

export interface EnsoAgreement {
  agreeing: number;
  total: number;
  votes: EnsoVote[];
}

export interface EnsoStatus {
  phase: EnsoPhase;
  intensity: EnsoIntensity | null;
  established: boolean;
  trend: EnsoTrend | null;
  agreement: EnsoAgreement;
  officialStatus: EnsoAlertStatus | null;
  nextOutlookAt: string | null;
  primaryIndex: EnsoIndexName;
  episode: EnsoEpisode | null;
  latest: {
    roni: EnsoValue | null;
    oni: EnsoValue | null;
    nino34Weekly: EnsoValue | null;
    mei: EnsoValue | null;
    soi: EnsoValue | null;
  };
  source: string;
  sourceUrl: string;
  updatedAt: string | null;
}

export interface EnsoSeries {
  index: EnsoIndexName;
  frequency: EnsoFrequency | null;
  source: string;
  sourceUrl: string | null;
  count: number;
  points: EnsoValue[];
}

export interface EnsoEpisodesResponse {
  count: number;
  episodes: EnsoEpisode[];
}

export interface EnsoProbability {
  season: string;
  date: string;
  laNina: number;
  neutral: number;
  elNino: number;
}

export type BrazilRegion = 'north' | 'northeast' | 'midwest' | 'southeast' | 'south';
export type ClimateSeason = 'DJF' | 'MAM' | 'JJA' | 'SON';
export type ImpactLevel = 'above' | 'below' | 'normal' | 'irregular';
export type ImpactRisk = 'drought' | 'low_rivers' | 'fire' | 'smoke' | 'heat' | 'heavy_rain' | 'flood';
export type ForecastAgreement = 'confirms' | 'diverges' | 'neutral';
export type AlertGroup = 'rain' | 'dry' | 'other';
export type AlertSeverity = 'potential_danger' | 'danger' | 'great_danger';
export type SignalStatus = 'ok' | 'unavailable';
export type Bbox = [number, number, number, number];

export interface EnsoSourceLink {
  name: string;
  url: string;
}

export interface RegionalMonth {
  month: string;
  precipitationAnomaly: number | null;
  temperatureAnomaly: number | null;
}

export interface RegionOutlook {
  region: BrazilRegion;
  bbox: Bbox;
  pattern: {
    rain: ImpactLevel;
    temperature: ImpactLevel;
    risks: ImpactRisk[];
    suggestedLayers: string[];
    inSeason: boolean;
  } | null;
  forecast: {
    runDate: string;
    months: RegionalMonth[];
    meanPrecipitationAnomaly: number | null;
    meanTemperatureAnomaly: number | null;
  } | null;
  agreement: ForecastAgreement;
  alerts: {
    active: number;
    maxSeverity: AlertSeverity | null;
  };
}

export interface BrazilOutlook {
  phase: EnsoPhase;
  intensity: EnsoIntensity | null;
  season: ClimateSeason;
  regions: RegionOutlook[];
  sources: EnsoSourceLink[];
  attribution: EnsoSourceLink & { license: string };
  updatedAt: string | null;
}

export interface EnsoAlert {
  alertId: number;
  event: string;
  group: AlertGroup;
  severity: AlertSeverity;
  severityLevel: number;
  color: string;
  start: string;
  end: string;
  states: string[];
  regions: BrazilRegion[];
  risks: string[];
  instructions: string[];
  source: string;
  fetchedAt: string;
  active: boolean;
}

export interface EnsoAlertFilters {
  region?: BrazilRegion;
  group?: AlertGroup;
  severity?: AlertSeverity;
}

export interface EnsoAlertsResponse {
  count: number;
  stale: boolean;
  fetchedAt: string | null;
  source: string;
  sourceUrl: string;
  cemadenUrl: string;
  alerts: EnsoAlert[];
}

export interface RegionCount {
  region: BrazilRegion;
  count: number;
}

export interface EnsoSignals {
  days: number;
  fires: {
    status: SignalStatus;
    total: number;
    byRegion: RegionCount[];
    latestDate: string | null;
    source: string;
  };
  events: {
    status: SignalStatus;
    total: number;
    byRegion: RegionCount[];
    fetchedAt: string | null;
    source: string;
    sourceUrl: string;
  };
  alerts: {
    total: number;
    byRegion: RegionCount[];
    bySeverity: { severity: AlertSeverity; count: number }[];
    stale: boolean;
    fetchedAt: string | null;
  };
  globalTemperature: {
    year: number;
    month: string;
    anomaly: number;
    source: string;
  } | null;
}

export interface EnsoNewsItem {
  title: string;
  sourceName: string;
  publishedAt: string;
  link: string;
  description?: string | null;
  imageUrl?: string | null;
}

export interface EnsoAlertGeometryFeature {
  type: 'Feature';
  geometry: {
    type: string;
    coordinates: unknown;
  };
  properties: {
    alertId: number;
    event: string;
    severity: AlertSeverity;
    severityLevel: number;
    color: string;
    start: string;
    end: string;
    states: string[];
    regions: BrazilRegion[];
    active: boolean;
  };
}

export interface EnsoAlertGeometryResponse {
  type: 'FeatureCollection';
  count: number;
  stale: boolean;
  fetchedAt: string | null;
  source: string;
  sourceUrl: string;
  features: EnsoAlertGeometryFeature[];
}

export interface EnsoNewsResponse {
  count: number;
  limit: number;
  stale: boolean;
  fetchedAt: string | null;
  source: string;
  sourceUrl: string;
  items: EnsoNewsItem[];
}

export interface EnsoForecast {
  issuedAt: string;
  alertStatus: string;
  officialStatus: EnsoAlertStatus | null;
  synopsis: string;
  discussionText: string;
  nextIssue: string | null;
  probabilitiesIssuedAt: string;
  probabilities: EnsoProbability[];
  sources: EnsoSourceLink[];
  iriUrl: string;
  updatedAt: string | null;
}

export interface EnsoPlumePoint {
  date: string;
  value: number;
}

export interface EnsoPlumeModel {
  id: string;
  name: string;
  points: EnsoPlumePoint[];
}

export interface EnsoPlume {
  issuedAt: string;
  source: EnsoSourceLink;
  models: EnsoPlumeModel[];
  updatedAt: string | null;
}

export type BrazilMapVariable = 'precipitation' | 'temperature';

export interface BrazilMapSeason {
  season: string;
  year: number;
  start: string;
}

export interface BrazilMapGrid {
  season: string;
  year: number;
  start: string;
  variable: BrazilMapVariable;
  unit: 'mm' | 'C';
  lonStart: number;
  latStart: number;
  step: number;
  columns: number;
  rows: number;
  values: Array<number | null>;
}

export interface BrazilMapsResponse {
  source: EnsoSourceLink & { license: string };
  updatedAt: string | null;
  seasons: BrazilMapSeason[];
  map: BrazilMapGrid | null;
}
