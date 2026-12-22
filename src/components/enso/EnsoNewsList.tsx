import { Newspaper } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { fetchEnsoNews } from '../../api/endpoints/enso';
import { formatRelativeTime } from '../../lib/format';
import { GlassCard } from '../ui/GlassCard';
import { PanelEmpty, PanelError, PanelLoading } from '../ui/PanelState';
import { EnsoExternalLink } from './EnsoExternalLink';
import { EnsoNewsItem } from './EnsoNewsItem';

const NEWS_LIMIT = 20;

export function EnsoNewsList() {
  const { t } = useTranslation();
  const news = useQuery({
    queryKey: ['enso', 'news', NEWS_LIMIT],
    queryFn: () => fetchEnsoNews(NEWS_LIMIT),
    staleTime: 15 * 60_000,
  });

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
          {news.data.count === 0 ? (
            <PanelEmpty message={t('enso.news.empty')} />
          ) : (
            <ul className="space-y-2">
              {news.data.items.map((item) => (
                <EnsoNewsItem key={item.link} item={item} />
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
