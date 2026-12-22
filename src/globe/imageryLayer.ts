import { UrlTemplateImageryProvider, type ImageryLayer, type Viewer } from 'cesium';

const imageryByLayer = new Map<string, ImageryLayer>();

export function showImageryLayer(
  viewer: Viewer,
  layerId: string,
  url: string,
  maximumLevel: number,
  credit: string,
  alpha = 0.78,
) {
  removeImageryLayer(viewer, layerId);
  const provider = new UrlTemplateImageryProvider({
    url,
    maximumLevel,
    credit,
  });
  const imagery = viewer.imageryLayers.addImageryProvider(provider);
  imagery.alpha = alpha;
  imageryByLayer.set(layerId, imagery);
}

export function removeImageryLayer(viewer: Viewer, layerId: string) {
  const imagery = imageryByLayer.get(layerId);
  if (!imagery) return;
  if (!viewer.isDestroyed()) {
    viewer.imageryLayers.remove(imagery, true);
  }
  imageryByLayer.delete(layerId);
}
