import { useTranslation } from 'react-i18next';
import type { EnsoNewsItem as NewsItem } from '../../api/types/enso';
import { formatDateMedium } from '../../lib/format';

export function EnsoNewsItem({ item }: { item: NewsItem }) {
  const { t } = useTranslation();

  return (
    <li className="rounded-lg border border-white/10 bg-white/5 px-3 py-2">
      <a
        href={item.link}
        target="_blank"
        rel="noreferrer"
        className="text-sm text-on-surface hover:text-secondary transition-colors"
      >
        {item.title}
      </a>
      <p className="mt-1 text-[11px] text-outline">
        {t('enso.news.meta', {
          source: item.sourceName,
          date: formatDateMedium(item.publishedAt),
        })}
      </p>
    </li>
  );
}
