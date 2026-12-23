import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ENSO_VIEWS, type EnsoViewId } from '../../lib/ensoViews';
import { BrazilOutlookGrid } from './BrazilOutlookGrid';
import { EnsoAlertsList } from './EnsoAlertsList';
import { EnsoEpisodesCard } from './EnsoEpisodesCard';
import { EnsoExplainer } from './EnsoExplainer';
import { EnsoForecastCard } from './EnsoForecastCard';
import { EnsoIndicesChart } from './EnsoIndicesChart';
import { EnsoNewsList } from './EnsoNewsList';
import { EnsoShortcutCard } from './EnsoShortcutCard';
import { EnsoSignalsCard } from './EnsoSignalsCard';
import { EnsoStatusCard } from './EnsoStatusCard';

interface EnsoDetailViewProps {
  view: EnsoViewId;
  onOpen: (view: EnsoViewId) => void;
  onBack: () => void;
}

function EnsoDetailBody({ view }: { view: EnsoViewId }) {
  if (view === 'status') return <EnsoStatusCard detailed />;
  if (view === 'forecast') return <EnsoForecastCard detailed />;
  if (view === 'brazil') return <BrazilOutlookGrid detailed />;
  if (view === 'alerts') return <EnsoAlertsList detailed />;
  if (view === 'signals') return <EnsoSignalsCard detailed />;
  if (view === 'news') return <EnsoNewsList detailed />;
  if (view === 'explainer') return <EnsoExplainer detailed />;
  if (view === 'history') return <EnsoIndicesChart />;
  return <EnsoEpisodesCard detailed />;
}

export function EnsoDetailView({ view, onOpen, onBack }: EnsoDetailViewProps) {
  const { t } = useTranslation();

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-start">
      <div className="space-y-4 min-w-0">
        <button
          type="button"
          onClick={onBack}
          className="min-h-11 flex items-center gap-2 text-sm text-secondary-container hover:text-secondary"
        >
          <ArrowLeft className="w-4 h-4" />
          {t('enso.views.back')}
        </button>
        <p className="text-sm text-on-surface-variant leading-relaxed">{t(`enso.views.${view}.detail`)}</p>
        <EnsoDetailBody view={view} />
      </div>
      <aside className="glass-panel rounded-xl p-4 space-y-3 lg:sticky lg:top-0">
        <h3 className="text-sm font-medium">{t('enso.views.shortcuts')}</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
          {ENSO_VIEWS.filter((id) => id !== view).map((id) => (
            <EnsoShortcutCard
              key={id}
              view={id}
              title={t(`enso.views.${id}.title`)}
              hint={t(`enso.views.${id}.hint`)}
              onOpen={onOpen}
            />
          ))}
        </div>
      </aside>
    </div>
  );
}
