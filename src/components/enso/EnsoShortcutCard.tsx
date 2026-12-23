import { useTranslation } from 'react-i18next';
import type { EnsoViewId } from '../../lib/ensoViews';

interface EnsoShortcutCardProps {
  view: EnsoViewId;
  title: string;
  hint: string;
  onOpen: (view: EnsoViewId) => void;
}

export function EnsoShortcutCard({ view, title, hint, onOpen }: EnsoShortcutCardProps) {
  const { t } = useTranslation();

  return (
    <button
      type="button"
      onClick={() => onOpen(view)}
      className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 min-h-11 text-left hover:border-secondary-container/40 transition-colors"
    >
      <p className="text-sm text-on-surface">{title}</p>
      <p className="text-[11px] text-on-surface-variant line-clamp-2">{hint}</p>
      <p className="mt-1 text-[11px] text-secondary-container">{t('enso.views.open')}</p>
    </button>
  );
}
