import { useState } from 'react';
import { TriangleAlert } from 'lucide-react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { fetchEnsoAlerts } from '../../api/endpoints/enso';
import type { AlertGroup, AlertSeverity, BrazilRegion } from '../../api/types/enso';
import { formatRelativeTime } from '../../lib/format';
import { GlassCard } from '../ui/GlassCard';
import { PanelEmpty, PanelError, PanelLoading } from '../ui/PanelState';
import { EnsoAlertItem } from './EnsoAlertItem';
import { EnsoExternalLink } from './EnsoExternalLink';
import { EnsoOptionButton } from './EnsoOptionButton';

const REGIONS: BrazilRegion[] = ['north', 'northeast', 'midwest', 'southeast', 'south'];
const GROUPS: AlertGroup[] = ['rain', 'dry', 'other'];
const SEVERITIES: AlertSeverity[] = ['potential_danger', 'danger', 'great_danger'];

export function EnsoAlertsList({ detailed = false }: { detailed?: boolean }) {
  const { t } = useTranslation();
  const [region, setRegion] = useState<BrazilRegion | undefined>();
  const [group, setGroup] = useState<AlertGroup | undefined>();
  const [severity, setSeverity] = useState<AlertSeverity | undefined>();

  const alerts = useQuery({
    queryKey: ['enso', 'alerts', region, group, detailed ? severity : undefined],
    queryFn: () => fetchEnsoAlerts({ region, group, severity: detailed ? severity : undefined }),
    staleTime: 10 * 60_000,
    placeholderData: keepPreviousData,
  });

  return (
    <GlassCard active className="w-full pointer-events-auto">
      <div className="flex items-center justify-between mb-3 border-b border-white/10 pb-2">
        <div>
          <h3 className="text-lg font-medium">{t('enso.alerts.title')}</h3>
          <p className="font-label text-on-surface-variant">{t('enso.alerts.subtitle')}</p>
        </div>
        <TriangleAlert className="w-5 h-5 text-alert-orange opacity-80" />
      </div>
      <div className="flex flex-wrap gap-1 mb-2">
        <EnsoOptionButton active={!region} label={t('enso.alerts.allRegions')} onClick={() => setRegion(undefined)} />
        {REGIONS.map((id) => (
          <EnsoOptionButton key={id} active={region === id} label={t(`enso.brazil.region.${id}`)} onClick={() => setRegion(id)} />
        ))}
      </div>
      <div className="flex flex-wrap gap-1 mb-3">
        <EnsoOptionButton active={!group} label={t('enso.alerts.allGroups')} onClick={() => setGroup(undefined)} />
        {GROUPS.map((id) => (
          <EnsoOptionButton key={id} active={group === id} label={t(`enso.alerts.group.${id}`)} onClick={() => setGroup(id)} />
        ))}
      </div>
      {detailed && (
        <div className="flex flex-wrap gap-1 mb-3">
          <EnsoOptionButton active={!severity} label={t('enso.alerts.allSeverities')} onClick={() => setSeverity(undefined)} />
          {SEVERITIES.map((id) => (
            <EnsoOptionButton
              key={id}
              active={severity === id}
              label={t(`enso.alerts.severity.${id}`)}
              onClick={() => setSeverity(id)}
            />
          ))}
        </div>
      )}
      {alerts.isLoading && <PanelLoading />}
      {alerts.isError && <PanelError error={alerts.error} />}
      {alerts.data && (
        <div className="space-y-3">
          {alerts.data.stale && (
            <p className="text-xs text-alert-orange">
              {t('enso.alerts.stale', { time: formatRelativeTime(alerts.data.fetchedAt) })}
            </p>
          )}
          {alerts.data.count === 0 ? (
            <PanelEmpty message={t('enso.alerts.empty')} />
          ) : (
            <ul className="space-y-2">
              {alerts.data.alerts.map((alert) => (
                <EnsoAlertItem key={alert.alertId} alert={alert} />
              ))}
            </ul>
          )}
          <div className="space-y-1">
            <EnsoExternalLink
              href={alerts.data.sourceUrl}
              label={t('enso.alerts.source', {
                source: alerts.data.source,
                time: formatRelativeTime(alerts.data.fetchedAt),
              })}
            />
            <EnsoExternalLink href={alerts.data.cemadenUrl} label={t('enso.alerts.cemaden')} />
          </div>
        </div>
      )}
    </GlassCard>
  );
}
