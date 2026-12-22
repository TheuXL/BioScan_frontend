export const SST_ANOMALY_LAYER_ID = 'anomalia-sst-gibs';
export const SST_ANOMALY_MAX_LEVEL = 7;
export const SST_ANOMALY_DAYS = 30;
export const SST_ANOMALY_CREDIT = 'NASA GIBS / GHRSST MUR';
export const PACIFIC_SOUTH_AMERICA_BBOX: [number, number, number, number] = [-170, -20, -70, 15];

const SST_ANOMALY_URL =
  'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/GHRSST_L4_MUR_Sea_Surface_Temperature_Anomalies/default/{date}/GoogleMapsCompatible_Level7/{z}/{y}/{x}.png';

export function formatUtcDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function defaultSstDate(now = new Date()): string {
  const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  date.setUTCDate(date.getUTCDate() - 1);
  return formatUtcDate(date);
}

export function sstDateOffset(endDate: string, daysBack: number): string {
  const date = new Date(`${endDate}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() - daysBack);
  return formatUtcDate(date);
}

export function sstAnomalyTileUrl(date: string): string {
  return SST_ANOMALY_URL.replace('{date}', date);
}
