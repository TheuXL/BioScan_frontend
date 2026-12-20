import type { PontoGloboV1 } from '../api/types/globe';
import { i18n } from '../i18n';
import { formatDecimal } from './format';

const SUMMARY_TYPES = new Set([
  'incendio',
  'lixo_marinho',
  'evento_natural',
  'estacao_ar',
  'geleira',
]);

export function humanPointSummary(p: PontoGloboV1): string {
  if (p.tipo === 'sismo') {
    const magnitude = p.severidade ?? '?';
    const depth = p.detalhes?.depthKm;
    return depth != null
      ? i18n.t('points.summary.sismoDepth', { magnitude, depth })
      : i18n.t('points.summary.sismo', { magnitude });
  }
  if (p.tipo === 'ameacada_gbif') {
    return i18n.t('points.summary.ameacada_gbif', { category: p.severidade ?? 'IUCN' });
  }
  if (SUMMARY_TYPES.has(p.tipo)) return i18n.t(`points.summary.${p.tipo}`);
  return p.titulo ?? i18n.t('points.summary.default');
}

export function severityLabel(p: PontoGloboV1): string {
  if (p.severidade == null) return '—';
  if (p.tipo === 'lixo_marinho') return p.titulo ?? i18n.t('points.debrisObserved');
  if (p.tipo === 'ameacada_gbif') return String(p.severidade);
  if (p.tipo === 'geleira') {
    const area = p.detalhes?.area ?? p.detalhes?.db_area;
    if (area != null) return `${formatDecimal(Number(area))} km²`;
    return p.titulo ?? i18n.t('points.glacier');
  }
  if (p.tipo === 'sismo' && typeof p.severidade === 'number') return `M ${p.severidade}`;
  if (typeof p.severidade === 'number') return String(p.severidade);
  return String(p.severidade);
}

export function pointTypeLabel(tipo: string): string {
  return i18n.t(`points.types.${tipo}`, { defaultValue: tipo.replace(/_/g, ' ') });
}
