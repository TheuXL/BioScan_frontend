import { useTranslation } from 'react-i18next';
import type { EnsoEpisode } from '../../api/types/enso';
import { formatAnomaly } from '../../lib/format';
import { PHASE_BAR_CLASS } from './ensoColors';

function episodeYears(episode: EnsoEpisode): string {
  const startYear = new Date(episode.start.date).getUTCFullYear();
  const endYear = new Date(episode.end.date).getUTCFullYear();
  return startYear === endYear ? `${startYear}` : `${startYear}–${String(endYear).slice(-2)}`;
}

export function EnsoEpisodeBar({ episode, maxPeak }: { episode: EnsoEpisode; maxPeak: number }) {
  const { t } = useTranslation();
  const width = maxPeak > 0 ? (Math.abs(episode.peak.value) / maxPeak) * 100 : 0;

  return (
    <div className="space-y-0.5">
      <div className="flex items-center gap-2 text-[11px]">
        <span className={`w-14 shrink-0 ${episode.ongoing ? 'text-on-surface font-medium' : 'text-on-surface-variant'}`}>
          {episodeYears(episode)}
        </span>
        <div className="flex-1 h-2 rounded-full bg-white/5 overflow-hidden">
          <div
            className={`h-full rounded-full ${PHASE_BAR_CLASS[episode.phase]} ${episode.ongoing ? '' : 'opacity-60'}`}
            style={{ width: `${width}%` }}
          />
        </div>
        <span className="w-16 shrink-0 text-end text-on-surface">{formatAnomaly(episode.peak.value)}</span>
      </div>
      <p className="ps-16 text-[10px] text-outline">
        {[
          t('enso.intensityLabel', { intensity: t(`enso.intensity.${episode.intensity}`) }),
          t('enso.episodes.seasons', { seasons: episode.seasons }),
          ...(episode.ongoing ? [t('enso.episodes.current')] : []),
        ].join(' · ')}
      </p>
    </div>
  );
}
