import { useTranslation } from 'react-i18next';
import { GlassCard } from '../ui/GlassCard';
import { useAppStore } from '../../store/useAppStore';
import { getLayerById } from '../../layers/registry';
import { getLayerVisualMeta } from '../../layers/visualMeta';

export function LayerLegend() {
  const { t } = useTranslation();
  const activeDomain = useAppStore((s) => s.activeDomain);
  const activeLayerIds = useAppStore((s) => s.activeLayerIds);
  const visibleLayerIds = activeLayerIds.filter((id) => getLayerById(id)?.dominio === activeDomain);

  if (visibleLayerIds.length === 0) return null;

  return (
    <div className="absolute bottom-[15.5rem] lg:bottom-52 left-3 lg:left-[calc(20rem+1rem)] z-30 pointer-events-none max-w-[min(17rem,calc(100%-1.5rem))] [@media(max-height:640px)]:hidden">
      <div className="pointer-events-auto flex flex-col gap-2 max-h-[22vh] lg:max-h-[40vh] overflow-y-auto">
        {visibleLayerIds.map((id) => {
          const layer = getLayerById(id);
          const meta = getLayerVisualMeta(id);
          if (!layer || !meta) return null;

          return (
            <GlassCard key={id} className="p-3 text-xs">
              <div className="flex items-center gap-2 mb-2">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: layer.corAccent }}
                />
                <span className="font-medium text-on-surface">{t(`layers.${id}.name`)}</span>
              </div>

              <p className="hidden lg:block text-on-surface-variant leading-snug mb-2">{t(`layers.${id}.point`)}</p>

              {meta.sizeScale && meta.sizeScale.length > 0 && (
                <div className="mb-2">
                  <p className="font-label text-outline uppercase mb-1.5">{t('legend.density')}</p>
                  <div className="flex items-end gap-3">
                    {meta.sizeScale.map((item) => (
                      <div key={item.labelKey} className="flex flex-col items-center gap-1">
                        <span
                          className="rounded-full"
                          style={{
                            width: item.size,
                            height: item.size,
                            background: `radial-gradient(circle, rgba(255,250,220,0.95) 0%, ${layer.corAccent}aa 35%, ${layer.corAccent}22 70%, transparent 100%)`,
                          }}
                        />
                        <span className="text-[10px] text-outline text-center leading-tight">
                          {t(item.labelKey)}
                        </span>
                      </div>
                    ))}
                  </div>
                  <p className="hidden lg:block text-[10px] text-outline mt-1.5">{t(`layers.${id}.cluster`)}</p>
                </div>
              )}

              {meta.colorScale && meta.colorScale.length > 0 && (
                <div>
                  <p className="font-label text-outline uppercase mb-1.5">{t('legend.intensity')}</p>
                  <ul className="space-y-1">
                    {meta.colorScale.map((item) => (
                      <li key={item.labelKey} className="flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0 border border-white/20"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="text-on-surface-variant leading-snug">{t(item.labelKey)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {!meta.colorScale && !meta.sizeScale && (
                <p className="text-outline">{t(`layers.${id}.zoomHint`)}</p>
              )}

              {(meta.colorScale || meta.sizeScale) && (
                <p className="hidden lg:block text-[10px] text-outline mt-2">{t(`layers.${id}.zoomHint`)}</p>
              )}
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
}
