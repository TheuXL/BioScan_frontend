import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { EnsoNewsItem as NewsItem } from '../../api/types/enso';
import { formatDateMedium } from '../../lib/format';

export function EnsoNewsItem({ item, detailed = false }: { item: NewsItem; detailed?: boolean }) {
  const { t } = useTranslation();
  const [coverVisible, setCoverVisible] = useState(Boolean(item.imageUrl));

  return (
    <li className="rounded-lg border border-white/10 bg-white/5 overflow-hidden">
      <a
        href={item.link}
        target="_blank"
        rel="noreferrer"
        className="block hover:bg-white/5 transition-colors"
      >
        {detailed && coverVisible && item.imageUrl && (
          <img
            src={item.imageUrl}
            alt=""
            className="w-full h-36 object-cover bg-white/5"
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setCoverVisible(false)}
          />
        )}
        <div className="px-3 py-2">
          <p className="text-sm text-on-surface">{item.title}</p>
          {detailed && item.description && (
            <p className="mt-1 text-xs text-on-surface-variant leading-relaxed">{item.description}</p>
          )}
          <p className="mt-1 text-[11px] text-outline">
            {t('enso.news.meta', {
              source: item.sourceName,
              date: formatDateMedium(item.publishedAt),
            })}
          </p>
        </div>
      </a>
    </li>
  );
}
