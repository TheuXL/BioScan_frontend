import { MapPinned } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { fetchEnsoBrazilOutlook } from '../../api/endpoints/enso';
import type { BrazilOutlook } from '../../api/types/enso';
import { formatDateMedium } from '../../lib/format';
import { GlassCard } from '../ui/GlassCard';
import { PanelError, PanelLoading } from '../ui/PanelState';
import { EnsoExternalLink } from './EnsoExternalLink';
import { EnsoRegionCard } from './EnsoRegionCard';

function BrazilOutlookBody({ outlook }: { outlook: BrazilOutlook }) {
  const { t } = useTranslation();

  return (
    <div className="space-y-3">
      <p className="text-xs text-on-surface-variant">
        {outlook.phase === 'neutral'
          ? t('enso.brazil.neutral')
          : t('enso.brazil.intro', {
            phase: t(`enso.phase.${outlook.phase}`),
            season: t(`enso.brazil.season.${outlook.season}`),
          })}
      </p>
      <div className="space-y-2">
        {outlook.regions.map((region) => (
          <EnsoRegionCard key={region.region} outlook={region} />
        ))}
      </div>
      <p className="text-[10px] text-outline">{t('enso.brazil.disclaimer')}</p>
      <div className="space-y-1">
        <EnsoExternalLink
          href={outlook.attribution.url}
          label={t('enso.brazil.attribution', {
            name: outlook.attribution.name,
            license: outlook.attribution.license,
            date: outlook.updatedAt ? formatDateMedium(outlook.updatedAt, 'UTC') : '—',
          })}
        />
        {outlook.sources.map((source) => (
          <EnsoExternalLink key={source.url} href={source.url} label={source.name} />
        ))}
      </div>
    </div>
  );
}

export function BrazilOutlookGrid() {
  const { t } = useTranslation();
  const outlook = useQuery({
    queryKey: ['enso', 'brazil-outlook'],
    queryFn: fetchEnsoBrazilOutlook,
    staleTime: 30 * 60_000,
  });

  return (
    <GlassCard active className="w-full pointer-events-auto">
      <div className="flex items-center justify-between mb-3 border-b border-white/10 pb-2">
        <div>
          <h3 className="text-lg font-medium">{t('enso.brazil.title')}</h3>
          <p className="font-label text-on-surface-variant">{t('enso.brazil.subtitle')}</p>
        </div>
        <MapPinned className="w-5 h-5 text-secondary-container opacity-80" />
      </div>
      {outlook.isLoading && <PanelLoading />}
      {outlook.isError && <PanelError error={outlook.error} />}
      {outlook.data && <BrazilOutlookBody outlook={outlook.data} />}
    </GlassCard>
  );
}
