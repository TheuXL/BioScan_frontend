import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { fetchEnsoEpisodes } from '../../api/endpoints/enso';
import type { EnsoEpisode } from '../../api/types/enso';
import { GlassCard } from '../ui/GlassCard';
import { PanelEmpty, PanelError, PanelLoading } from '../ui/PanelState';
import { EnsoEpisodeBar } from './EnsoEpisodeBar';

const EPISODES_LIMIT = 100;
const COMPARE_COUNT = 3;

function selectEpisodes(episodes: EnsoEpisode[], compareCount: number): EnsoEpisode[] {
  const current = episodes.find((episode) => episode.ongoing);
  const phase = current?.phase ?? 'el_nino';
  const strongest = episodes
    .filter((episode) => !episode.ongoing && episode.phase === phase)
    .sort((a, b) => Math.abs(b.peak.value) - Math.abs(a.peak.value))
    .slice(0, compareCount);
  return current ? [current, ...strongest] : strongest;
}

export function EnsoEpisodesCard({ detailed = false }: { detailed?: boolean }) {
  const { t } = useTranslation();
  const episodes = useQuery({
    queryKey: ['enso', 'episodes', EPISODES_LIMIT],
    queryFn: () => fetchEnsoEpisodes(EPISODES_LIMIT),
    staleTime: 6 * 3_600_000,
  });

  const selected = selectEpisodes(episodes.data?.episodes ?? [], detailed ? 8 : COMPARE_COUNT);
  const maxPeak = Math.max(0, ...selected.map((episode) => Math.abs(episode.peak.value)));

  return (
    <GlassCard active className="w-full pointer-events-auto">
      <h3 className="text-lg font-medium">{t('enso.episodes.title')}</h3>
      <p className="font-label text-on-surface-variant mb-3">{t('enso.episodes.subtitle')}</p>
      {episodes.isLoading && <PanelLoading />}
      {episodes.isError && <PanelError error={episodes.error} />}
      {episodes.data && selected.length === 0 && <PanelEmpty message={t('errors.noData')} />}
      <div className="space-y-2">
        {selected.map((episode) => (
          <EnsoEpisodeBar key={episode.start.date} episode={episode} maxPeak={maxPeak} />
        ))}
      </div>
    </GlassCard>
  );
}
