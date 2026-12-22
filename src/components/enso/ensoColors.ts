import type { ComponentProps } from 'react';
import type { AlertSeverity, EnsoPhase, ForecastAgreement } from '../../api/types/enso';
import type { DataChip } from '../ui/DataChip';

type ChipVariant = NonNullable<ComponentProps<typeof DataChip>['variant']>;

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

export const AGREEMENT_CHIP: Record<ForecastAgreement, ChipVariant> = {
  confirms: 'warning',
  diverges: 'info',
  neutral: 'default',
};

export const SEVERITY_CHIP: Record<AlertSeverity, ChipVariant> = {
  potential_danger: 'warning',
  danger: 'warning',
  great_danger: 'critical',
};
