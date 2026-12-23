import type { ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { GlassCard } from '../ui/GlassCard';
import type { EnsoViewId } from '../../lib/ensoViews';

interface EnsoSummaryCardProps {
  view: EnsoViewId;
  title: string;
  subtitle: string;
  onOpen: (view: EnsoViewId) => void;
  children?: ReactNode;
}

export function EnsoSummaryCard({ view, title, subtitle, onOpen, children }: EnsoSummaryCardProps) {
  const { t } = useTranslation();

  return (
    <GlassCard active className="w-full pointer-events-auto p-0 overflow-hidden">
      <button
        type="button"
        onClick={() => onOpen(view)}
        className="w-full text-left p-4 min-h-11 hover:bg-white/5 transition-colors"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-lg font-medium">{title}</h3>
            <p className="font-label text-on-surface-variant">{subtitle}</p>
          </div>
          <ChevronRight className="w-4 h-4 mt-1 text-outline shrink-0" aria-hidden />
        </div>
        {children && <div className="mt-3 space-y-1">{children}</div>}
        <p className="mt-3 text-[11px] text-secondary-container">{t('enso.views.open')}</p>
      </button>
    </GlassCard>
  );
}
