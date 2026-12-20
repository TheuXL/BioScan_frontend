import { GlassCard } from '../ui/GlassCard';
import { useAppStore } from '../../store/useAppStore';
import { getLayerById } from '../../layers/registry';
import { getLayerVisualMeta } from '../../layers/visualMeta';

export function LayerLegend() {
  const activeLayerIds = useAppStore((s) => s.activeLayerIds);

  if (activeLayerIds.length === 0) return null;

  return (
    <div className="absolute bottom-36 left-4 md:left-[calc(20rem+1rem)] z-30 pointer-events-none max-w-[17rem]">
      <div className="pointer-events-auto flex flex-col gap-2 max-h-[40vh] overflow-y-auto">
        {activeLayerIds.map((id) => {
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
                <span className="font-medium text-on-surface">{layer.nomeExibicao}</span>
              </div>

              <p className="text-on-surface-variant leading-snug mb-2">{meta.unidadePonto}</p>

              {meta.sizeScale && meta.sizeScale.length > 0 && (
                <div className="mb-2">
                  <p className="font-label text-outline uppercase mb-1.5">Densidade</p>
                  <div className="flex items-end gap-3">
                    {meta.sizeScale.map((item) => (
                      <div key={item.label} className="flex flex-col items-center gap-1">
                        <span
                          className="rounded-full"
                          style={{
                            width: item.size,
                            height: item.size,
                            background: `radial-gradient(circle, rgba(255,250,220,0.95) 0%, ${layer.corAccent}aa 35%, ${layer.corAccent}22 70%, transparent 100%)`,
                          }}
                        />
                        <span className="text-[10px] text-outline text-center leading-tight">
                          {item.label}
                        </span>
                      </div>
                    ))}
                  </div>
                  <p className="text-[10px] text-outline mt-1.5">{meta.legendaCluster}</p>
                </div>
              )}

              {meta.colorScale && meta.colorScale.length > 0 && (
                <div>
                  <p className="font-label text-outline uppercase mb-1.5">Intensidade</p>
                  <ul className="space-y-1">
                    {meta.colorScale.map((item) => (
                      <li key={item.label} className="flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0 border border-white/20"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="text-on-surface-variant leading-snug">{item.label}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {!meta.colorScale && !meta.sizeScale && (
                <p className="text-outline">{meta.dicaZoom}</p>
              )}

              {(meta.colorScale || meta.sizeScale) && (
                <p className="text-[10px] text-outline mt-2">{meta.dicaZoom}</p>
              )}
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
}
