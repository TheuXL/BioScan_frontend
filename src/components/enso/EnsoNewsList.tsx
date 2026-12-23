import { useMemo, useState } from 'react';
import { Newspaper } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { fetchEnsoNews } from '../../api/endpoints/enso';
import { formatRelativeTime } from '../../lib/format';
import { GlassCard } from '../ui/GlassCard';
import { PanelEmpty, PanelError, PanelLoading } from '../ui/PanelState';
import { EnsoExternalLink } from './EnsoExternalLink';
import { EnsoNewsItem } from './EnsoNewsItem';
import { EnsoOptionButton } from './EnsoOptionButton';

const NEWS_LIMIT = 20;

export function EnsoNewsList({ detailed = false }: { detailed?: boolean }) {
  const { t } = useTranslation();
  const [source, setSource] = useState<string | undefined>();
  const news = useQuery({
    queryKey: ['enso', 'news', NEWS_LIMIT],
    queryFn: () => fetchEnsoNews(NEWS_LIMIT),
    staleTime: 15 * 60_000,
  });
  const sources = useMemo(
    () => [...new Set((news.data?.items ?? []).map((item) => item.sourceName))],
    [news.data],
  );
  const items = (news.data?.items ?? []).filter((item) => !source || item.sourceName === source);

  return (
    <GlassCard active className="w-full pointer-events-auto">
      <div className="flex items-center justify-between mb-3 border-b border-white/10 pb-2">
        <div>
          <h3 className="text-lg font-medium">{t('enso.news.title')}</h3>
          <p className="font-label text-on-surface-variant">{t('enso.news.subtitle')}</p>
        </div>
        <Newspaper className="w-5 h-5 text-secondary-container opacity-80" />
      </div>
      {news.isLoading && <PanelLoading />}
      {news.isError && <PanelError error={news.error} />}
      {news.data && (
        <div className="space-y-3">
          {news.data.stale && (
            <p className="text-xs text-alert-orange">
              {t('enso.news.stale', { time: formatRelativeTime(news.data.fetchedAt) })}
            </p>
          )}
          {detailed && sources.length > 1 && (
            <div className="flex flex-wrap gap-1">
              <EnsoOptionButton active={!source} label={t('enso.news.allSources')} onClick={() => setSource(undefined)} />
              {sources.map((name) => (
                <EnsoOptionButton key={name} active={source === name} label={name} onClick={() => setSource(name)} />
              ))}
            </div>
          )}
          {items.length === 0 ? (
            <PanelEmpty message={t('enso.news.empty')} />
          ) : (
            <ul className={detailed ? 'grid gap-3 md:grid-cols-2' : 'space-y-2'}>
              {items.map((item) => (
                <EnsoNewsItem key={item.link} item={item} detailed={detailed} />
              ))}
            </ul>
          )}
          <p className="text-[11px] text-outline">{t('enso.news.note')}</p>
          <EnsoExternalLink
            href={news.data.sourceUrl}
            label={t('enso.news.source', {
              source: news.data.source,
              time: formatRelativeTime(news.data.fetchedAt),
            })}
          />
        </div>
      )}
    </GlassCard>
  );
}
