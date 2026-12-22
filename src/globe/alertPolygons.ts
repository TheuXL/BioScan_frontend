import { Color, ColorMaterialProperty, GeoJsonDataSource, type Viewer } from 'cesium';
import type { EnsoAlertGeometryResponse } from '../api/types/enso';

function dataSourceName(layerId: string) {
  return `bioscan-${layerId}`;
}

export async function renderAlertPolygons(
  viewer: Viewer,
  layerId: string,
  collection: EnsoAlertGeometryResponse,
) {
  removeAlertPolygons(viewer, layerId);
  const source = await GeoJsonDataSource.load(collection, {
    clampToGround: true,
  });
  source.name = dataSourceName(layerId);

  source.entities.values.forEach((entity) => {
    const colorValue = entity.properties?.color?.getValue();
    const color = typeof colorValue === 'string' ? Color.fromCssColorString(colorValue) : Color.ORANGE;
    if (entity.polygon) {
      entity.polygon.material = new ColorMaterialProperty(color.withAlpha(0.35));
      entity.polygon.outline = true as never;
      entity.polygon.outlineColor = color as never;
    }
  });

  if (viewer.isDestroyed()) return;
  await viewer.dataSources.add(source);
}

export function removeAlertPolygons(viewer: Viewer, layerId: string) {
  if (viewer.isDestroyed()) return;
  const existing = viewer.dataSources.getByName(dataSourceName(layerId));
  existing.forEach((source) => {
    viewer.dataSources.remove(source, true);
  });
}
