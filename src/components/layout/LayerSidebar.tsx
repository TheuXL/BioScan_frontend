import {
  Layers,
  BarChart3,
  Radio,
  Waves,
  Thermometer,
  TreePine,
  Flame,
  ThermometerSun,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { LayerToggle } from '../layers/LayerToggle';
import { AnalysisTab } from './AnalysisTab';
import { MonitoringTab } from './MonitoringTab';
import { getLayersByDomain } from '../../layers/registry';
import type { AppDomain, SidebarTab } from '../../layers/types';

const TAB_ICONS = {
  layers: Layers,
  analysis: BarChart3,
  monitoring: Radio,
};

const DOMAIN_ICONS: Record<AppDomain, typeof Flame> = {
  fire: Flame,
  ocean: Waves,
  climate: Thermometer,
  forests: TreePine,
  enso: ThermometerSun,
};

interface LayerSidebarProps {
  domain: AppDomain;
  activeTab: SidebarTab;
  onTabChange: (tab: SidebarTab) => void;
  mobile?: boolean;
}

export function LayerSidebar({ domain, activeTab, onTabChange, mobile = false }: LayerSidebarProps) {
  const { t } = useTranslation();
  const layers = getLayersByDomain(domain);
  const DomainIcon = DOMAIN_ICONS[domain];

  const sidebarClass = mobile
    ? 'flex flex-col flex-1 min-h-0 overflow-hidden px-3 pt-2 pb-3'
    : 'hidden lg:flex fixed left-0 top-[7.5rem] xl:top-16 bottom-0 w-80 z-40 flex-col p-4 bg-surface-container/80 backdrop-blur-xl border-r border-secondary/20';

  const headerClass = mobile
    ? 'flex items-center gap-3 px-1 mb-3 shrink-0 [@media(max-height:640px)]:hidden'
    : 'flex items-center gap-4 p-2 mb-4';

  const tabNavClass = mobile
    ? 'flex flex-row gap-1 mb-3 shrink-0'
    : 'flex flex-col gap-1 mb-4';

  const tabPanelClass = mobile ? 'flex-1 min-h-0 overflow-y-auto' : '';

  return (
    <aside className={sidebarClass}>
      <div className={headerClass}>
        <div className="w-10 h-10 rounded bg-secondary-container/10 flex items-center justify-center border border-secondary-container/30 shrink-0">
          <DomainIcon className="w-5 h-5 text-secondary-container" />
        </div>
        <div className="min-w-0">
          <h2 className={`font-medium text-on-surface ${mobile ? 'text-base' : 'text-lg'}`}>{t('sidebar.title')}</h2>
          <p className={`font-label text-on-surface-variant ${mobile ? 'leading-snug' : ''}`}>
            {t('sidebar.subtitle', { domain: t(`domains.${domain}.label`) })}
          </p>
        </div>
      </div>

      <nav className={tabNavClass}>
        {(['layers', 'analysis', 'monitoring'] as SidebarTab[]).map((tab) => {
          const Icon = TAB_ICONS[tab];
          return (
            <button
              key={tab}
              type="button"
              onClick={() => onTabChange(tab)}
              className={`rounded-lg transition-all ${
                mobile
                  ? `flex-1 min-w-0 min-h-11 flex items-center justify-center gap-1 px-1 text-xs border ${
                      activeTab === tab
                        ? 'bg-secondary-container/20 text-secondary-container border-secondary-container/40'
                        : 'text-on-surface-variant border-transparent hover:bg-surface-bright/50'
                    }`
                  : `font-label-md flex items-center gap-3 px-4 py-2 border-l-4 ${
                      activeTab === tab
                        ? 'bg-secondary-container/20 text-secondary-container border-secondary-container'
                        : 'text-on-surface-variant border-transparent hover:bg-surface-bright/50'
                    }`
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${mobile ? 'hidden' : ''}`} />
              <span>{t(`sidebar.tabs.${tab}`)}</span>
            </button>
          );
        })}
      </nav>

      {activeTab === 'layers' && (
        <div className={`flex-1 overflow-y-auto flex flex-col gap-2 min-h-0 ${tabPanelClass}`}>
          {layers.length === 0 ? (
            <p className="text-sm text-on-surface-variant px-2">
              {t('sidebar.noLayers')}
            </p>
          ) : (
            layers.map((layer) => <LayerToggle key={layer.id} layer={layer} />)
          )}
        </div>
      )}

      {activeTab === 'analysis' && (
        <div className={tabPanelClass}>
          <AnalysisTab domain={domain} />
        </div>
      )}

      {activeTab === 'monitoring' && (
        <div className={tabPanelClass}>
          <MonitoringTab />
        </div>
      )}
    </aside>
  );
}
