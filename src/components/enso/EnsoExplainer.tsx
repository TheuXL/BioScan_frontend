import { useState } from 'react';
import { BookOpen, ChevronDown } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { GlassCard } from '../ui/GlassCard';

const SECTIONS = ['what', 'ocean', 'brazil', 'reading'] as const;

export function EnsoExplainer({ detailed = false }: { detailed?: boolean }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(detailed);

  return (
    <GlassCard active className="w-full pointer-events-auto">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 text-left"
      >
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-secondary-container opacity-80" />
          <div>
            <h3 className="text-lg font-medium">{t('enso.explainer.title')}</h3>
            <p className="font-label text-on-surface-variant">{t('enso.explainer.subtitle')}</p>
          </div>
        </div>
        <ChevronDown className={`w-4 h-4 text-outline transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="mt-3 space-y-3 border-t border-white/10 pt-3">
          {SECTIONS.map((section) => (
            <div key={section}>
              <h4 className="text-sm font-medium mb-1">{t(`enso.explainer.${section}.title`)}</h4>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                {t(`enso.explainer.${section}.body`)}
              </p>
            </div>
          ))}
        </div>
      )}
    </GlassCard>
  );
}
