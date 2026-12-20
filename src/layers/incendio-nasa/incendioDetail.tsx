import { useTranslation } from 'react-i18next';
import type { PontoGloboV1 } from '../../api/types/globe';
import { formatNumber } from '../../lib/format';
import { i18n } from '../../i18n';

function confidenceLabel(raw: unknown): string {
  const code = String(raw).trim().toLowerCase();
  if (code === 'h' || code === 'high') return i18n.t('details.incendio.high');
  if (code === 'n' || code === 'nominal') return i18n.t('details.incendio.nominal');
  if (code === 'l' || code === 'low') return i18n.t('details.incendio.low');
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    if (raw >= 80) return i18n.t('details.incendio.high');
    if (raw >= 30) return i18n.t('details.incendio.nominal');
    return i18n.t('details.incendio.low');
  }
  return String(raw);
}

export function IncendioDetail({ point }: { point: PontoGloboV1 }) {
  const { t } = useTranslation();
  const frp = point.detalhes?.frp;
  const confidence = point.detalhes?.confidence ?? point.severidade;

  return (
    <div className="mt-4 space-y-2 text-sm border-t border-white/10 pt-4">
      {confidence != null && (
        <p>
          <span className="font-label text-outline uppercase">{t('details.incendio.confidence')}</span>{' '}
          <span className="font-label-md">{confidenceLabel(confidence)}</span>
        </p>
      )}
      {frp != null && Number.isFinite(Number(frp)) && (
        <p>
          <span className="font-label text-outline">FRP</span>{' '}
          <span className="font-label-md">{formatNumber(Number(frp), 1)} MW</span>
        </p>
      )}
    </div>
  );
}
