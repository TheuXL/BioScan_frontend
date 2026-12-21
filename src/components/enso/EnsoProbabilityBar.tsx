import { useTranslation } from 'react-i18next';
import type { EnsoPhase, EnsoProbability } from '../../api/types/enso';
import { formatEnsoPeriod, formatPercent } from '../../lib/format';
import { PHASE_BAR_CLASS, PHASE_TEXT_CLASS } from './ensoColors';

export function EnsoProbabilityBar({ probability }: { probability: EnsoProbability }) {
  const { t } = useTranslation();
  const period = formatEnsoPeriod(probability.date, 'seasonal');
  const shares: [EnsoPhase, number][] = [
    ['la_nina', probability.laNina],
    ['neutral', probability.neutral],
    ['el_nino', probability.elNino],
  ];
  const [leader, leaderShare] = shares.reduce((best, share) => (share[1] > best[1] ? share : best));

  return (
    <div
      className="flex items-center gap-2 text-[11px]"
      role="img"
      aria-label={t('enso.forecast.probabilityAria', {
        period,
        laNina: formatPercent(probability.laNina),
        neutral: formatPercent(probability.neutral),
        elNino: formatPercent(probability.elNino),
      })}
    >
      <span className="w-24 shrink-0 text-on-surface-variant">{period}</span>
      <div className="flex flex-1 h-2.5 overflow-hidden rounded-full bg-white/5" dir="ltr">
        {shares.map(([phase, share]) => (
          <div key={phase} className={PHASE_BAR_CLASS[phase]} style={{ width: `${share}%` }} />
        ))}
      </div>
      <span className={`w-10 shrink-0 text-end font-medium ${PHASE_TEXT_CLASS[leader]}`}>{formatPercent(leaderShare)}</span>
    </div>
  );
}
