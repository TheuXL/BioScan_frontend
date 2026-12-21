import type { EnsoPhase } from '../../api/types/enso';

export const PHASE_BAR_CLASS: Record<EnsoPhase, string> = {
  el_nino: 'bg-alert-orange',
  neutral: 'bg-white/30',
  la_nina: 'bg-secondary-container',
};

export const PHASE_TEXT_CLASS: Record<EnsoPhase, string> = {
  el_nino: 'text-alert-orange',
  neutral: 'text-on-surface-variant',
  la_nina: 'text-secondary-container',
};
