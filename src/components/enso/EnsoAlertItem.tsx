import { useTranslation } from 'react-i18next';
import type { EnsoAlert } from '../../api/types/enso';
import { formatDate } from '../../lib/format';
import { DataChip } from '../ui/DataChip';
import { SEVERITY_CHIP } from './ensoColors';

export function EnsoAlertItem({ alert }: { alert: EnsoAlert }) {
  const { t } = useTranslation();

  return (
    <li className="rounded-lg border border-white/10 bg-white/5 p-2.5 space-y-1">
      <div className="flex items-center gap-2">
        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: alert.color }} aria-hidden />
        <span lang="pt-BR" className="text-sm text-on-surface flex-1 min-w-0">{alert.event}</span>
        <DataChip variant={SEVERITY_CHIP[alert.severity]}>{t(`enso.alerts.severity.${alert.severity}`)}</DataChip>
      </div>
      <p className="text-[11px] text-on-surface-variant">
        {t(alert.active ? 'enso.alerts.activeUntil' : 'enso.alerts.startsAt', {
          start: formatDate(alert.start),
          end: formatDate(alert.end),
        })}
      </p>
      <p className="text-[11px] text-outline font-mono">{alert.states.join(' · ')}</p>
      {alert.risks[0] && (
        <p lang="pt-BR" className="text-[11px] text-on-surface-variant">{alert.risks[0]}</p>
      )}
      {alert.instructions[0] && (
        <p lang="pt-BR" className="text-[11px] text-outline">{alert.instructions[0]}</p>
      )}
    </li>
  );
}
