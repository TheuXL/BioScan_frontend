import {
  Color,
  Cartesian2,
  HorizontalOrigin,
  VerticalOrigin,
  type CustomDataSource,
  type Entity,
} from 'cesium';
import type { PontoGloboV1 } from '../api/types/globe';
import { fireColorFromFrp } from './colors';
import {
  createHeatBloomIcon,
  createSoftClusterIcon,
  heatBloomSize,
} from './clusterIcon';

const clusterCleanup = new Map<string, () => void>();

function readPoint(entity: Entity): PontoGloboV1 | null {
  try {
    const value = entity.properties?.bioscanPoint?.getValue() as PontoGloboV1 | undefined;
    return value ?? null;
  } catch {
    return null;
  }
}

function clusterAccentColor(layerId: string, entities: Entity[], fallback: string): string {
  if (layerId !== 'incendio-nasa') return fallback;

  let frpSum = 0;
  let frpCount = 0;
  for (const entity of entities) {
    const point = readPoint(entity);
    if (!point) continue;
    const raw = point.detalhes?.frp;
    const frp = typeof raw === 'number' ? raw : Number(raw);
    if (Number.isFinite(frp)) {
      frpSum += frp;
      frpCount += 1;
    }
  }

  const avg = frpCount > 0 ? frpSum / frpCount : null;
  return fireColorFromFrp(avg);
}

export function configureLayerClustering(
  ds: CustomDataSource,
  layerId: string,
  accentColor: string,
) {
  const existing = clusterCleanup.get(layerId);
  if (existing) {
    existing();
    clusterCleanup.delete(layerId);
  }

  const isFire = layerId === 'incendio-nasa';
  ds.clustering.enabled = true;
  ds.clustering.pixelRange = isFire ? 36 : 42;
  ds.clustering.minimumClusterSize = isFire ? 5 : 4;

  const removeListener = ds.clustering.clusterEvent.addEventListener((entities, cluster) => {
    try {
      const count = entities.length;
      const color = clusterAccentColor(layerId, entities, accentColor);
      const size = heatBloomSize(count);
      const icon = isFire
        ? createHeatBloomIcon(count, color)
        : createSoftClusterIcon(count, color);

      cluster.label.show = false;
      cluster.label.text = '';

      cluster.billboard.show = true;
      cluster.billboard.image = icon as unknown as string;
      cluster.billboard.width = size;
      cluster.billboard.height = size;
      cluster.billboard.color = Color.WHITE;
      cluster.billboard.disableDepthTestDistance = Number.POSITIVE_INFINITY;
      cluster.billboard.verticalOrigin = VerticalOrigin.CENTER;
      cluster.billboard.horizontalOrigin = HorizontalOrigin.CENTER;
      cluster.billboard.pixelOffset = new Cartesian2(0, 0);
    } catch {
      return;
    }
  });

  clusterCleanup.set(layerId, removeListener);
}

export function removeClusterListener(layerId: string) {
  const remove = clusterCleanup.get(layerId);
  if (remove) {
    remove();
    clusterCleanup.delete(layerId);
  }
}
