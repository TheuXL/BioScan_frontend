import { Globe2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Bbox } from '../../api/types/enso';
import { flyToBbox } from '../../globe/camera';
import { useGlobeContext } from '../../globe/GlobeContext';
import { useAppStore } from '../../store/useAppStore';
import { EnsoOptionButton } from './EnsoOptionButton';

const ALERTS_LAYER_ID = 'avisos-inmet';

interface EnsoRegionGlobeActionsProps {
  bbox: Bbox;
  layers: string[];
}

export function EnsoRegionGlobeActions({ bbox, layers }: EnsoRegionGlobeActionsProps) {
  const { t } = useTranslation();
  const { viewer } = useGlobeContext();
  const activeLayerIds = useAppStore((s) => s.activeLayerIds);
  const toggleLayer = useAppStore((s) => s.toggleLayer);

  const globeLayers = [...layers, ALERTS_LAYER_ID];

  const showOnGlobe = () => {
    if (!viewer) return;
    flyToBbox(viewer, bbox);
    globeLayers.filter((id) => !activeLayerIds.includes(id)).forEach((id) => toggleLayer(id));
  };

  return (
    <div className="flex flex-wrap items-center gap-1 pt-1">
      <button
        type="button"
        onClick={showOnGlobe}
        disabled={!viewer}
        className="flex items-center gap-1 rounded px-2 py-1 text-xs border border-secondary-container/40 text-secondary-container hover:bg-secondary-container/10 transition-colors disabled:opacity-50"
      >
        <Globe2 className="w-3 h-3" aria-hidden />
        {t('enso.brazil.showOnGlobe')}
      </button>
      {globeLayers.map((id) => (
        <EnsoOptionButton
          key={id}
          active={activeLayerIds.includes(id)}
          label={t(`layers.${id}.name`)}
          onClick={() => toggleLayer(id)}
        />
      ))}
    </div>
  );
}
