export type EnsoIndexName =
  | 'roni'
  | 'oni'
  | 'nino12_weekly'
  | 'nino3_weekly'
  | 'nino34_weekly'
  | 'nino4_weekly';

export type EnsoFrequency = 'seasonal' | 'weekly';
export type EnsoPhase = 'el_nino' | 'neutral' | 'la_nina';
export type EnsoIntensity = 'weak' | 'moderate' | 'strong' | 'very_strong';
export type EnsoTrend = 'rising' | 'falling' | 'stable';

export interface EnsoValue {
  date: string;
  label: string;
  value: number;
  total?: number;
}

export interface EnsoEpisode {
  start: EnsoValue;
  seasons: number;
  peak: EnsoValue;
}

export interface EnsoStatus {
  phase: EnsoPhase;
  intensity: EnsoIntensity | null;
  established: boolean;
  trend: EnsoTrend | null;
  primaryIndex: EnsoIndexName;
  episode: EnsoEpisode | null;
  latest: {
    roni: EnsoValue | null;
    oni: EnsoValue | null;
    nino34Weekly: EnsoValue | null;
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
