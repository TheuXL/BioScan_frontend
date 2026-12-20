import { useTranslation } from 'react-i18next';
import type { EnsoPhase } from '../../api/types/enso';

const PHASE_STYLES: Record<EnsoPhase, string> = {
  el_nino: 'bg-alert-orange/20 text-alert-orange border-alert-orange/40',
  la_nina: 'bg-secondary-container/15 text-secondary-container border-secondary-container/40',
  neutral: 'bg-white/5 text-on-surface-variant border-white/10',
};

export function EnsoPhaseBadge({ phase }: { phase: EnsoPhase }) {
  const { t } = useTranslation();
  return (
    <span className={`inline-flex items-center rounded-md border px-3 py-1 text-base font-semibold ${PHASE_STYLES[phase]}`}>
      {t(`enso.phase.${phase}`)}
    </span>
  );
}
