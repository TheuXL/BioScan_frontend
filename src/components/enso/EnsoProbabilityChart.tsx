import { useTranslation } from 'react-i18next';
import type { EnsoPhase, EnsoProbability } from '../../api/types/enso';
import { formatEnsoPeriod, formatPercent } from '../../lib/format';
import { PHASE_BAR_CLASS } from './ensoColors';

const WIDTH = 360;
const HEIGHT = 176;
const PAD = { top: 12, right: 8, bottom: 28, left: 28 };
const PHASES: EnsoPhase[] = ['la_nina', 'neutral', 'el_nino'];

const PHASE_FILL: Record<EnsoPhase, string> = {
  la_nina: 'var(--color-secondary-container)',
  neutral: 'rgba(255,255,255,0.35)',
  el_nino: 'var(--color-alert-orange)',
};

export function EnsoProbabilityChart({ probabilities }: { probabilities: EnsoProbability[] }) {
  const { t } = useTranslation();
  const plotWidth = WIDTH - PAD.left - PAD.right;
  const plotHeight = HEIGHT - PAD.top - PAD.bottom;
  const groupWidth = plotWidth / Math.max(probabilities.length, 1);
  const barWidth = Math.min(9, groupWidth / 4);
  const y = (value: number) => PAD.top + plotHeight - (value / 100) * plotHeight;

  return (
    <div dir="ltr" className="space-y-2">
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={t('enso.forecast.probabilityChart')} className="w-full h-48">
        {[0, 50, 100].map((tick) => (
          <g key={tick}>
            <line x1={PAD.left} x2={WIDTH - PAD.right} y1={y(tick)} y2={y(tick)} className="stroke-white/15" />
            <text x={PAD.left - 4} y={y(tick) + 3} textAnchor="end" className="fill-outline text-[9px]">{tick}</text>
          </g>
        ))}
        {probabilities.map((probability, index) => {
          const shares: Record<EnsoPhase, number> = {
            la_nina: probability.laNina,
            neutral: probability.neutral,
            el_nino: probability.elNino,
          };
          const origin = PAD.left + index * groupWidth + groupWidth / 2 - barWidth * 1.5;
          return (
            <g key={probability.date}>
              {PHASES.map((phase, phaseIndex) => {
                const height = (shares[phase] / 100) * plotHeight;
                return (
                  <rect
                    key={phase}
                    x={origin + phaseIndex * barWidth}
                    y={y(shares[phase])}
                    width={barWidth - 1}
                    height={height}
                    fill={PHASE_FILL[phase]}
                  >
                    <title>{`${formatEnsoPeriod(probability.date, 'seasonal')}: ${t(`enso.phase.${phase}`)} ${formatPercent(shares[phase])}`}</title>
                  </rect>
                );
              })}
              <text
                x={PAD.left + index * groupWidth + groupWidth / 2}
                y={HEIGHT - 8}
                textAnchor="middle"
                className="fill-outline text-[8px]"
              >
                {probability.season}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="flex flex-wrap gap-3 text-[10px] text-on-surface-variant">
        {PHASES.map((phase) => (
          <span key={phase} className="flex items-center gap-1">
            <span className={`w-2 h-2 rounded-full ${PHASE_BAR_CLASS[phase]}`} aria-hidden />
            {t(`enso.phase.${phase}`)}
          </span>
        ))}
      </div>
    </div>
  );
}
