import { useEffect, useRef, type RefObject } from 'react';
import { Viewer, Ion, Color, UrlTemplateImageryProvider, createWorldImageryAsync } from 'cesium';

function isViewerAlive(viewer: Viewer | null | undefined): viewer is Viewer {
  return Boolean(viewer && !viewer.isDestroyed() && viewer.scene);
}

export function useCesiumViewer(
  containerRef: RefObject<HTMLDivElement | null>,
  onReady?: (viewer: Viewer | null) => void,
) {
  const viewerRef = useRef<Viewer | null>(null);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;
    const token = import.meta.env.VITE_CESIUM_ION_TOKEN as string | undefined;
    if (token) Ion.defaultAccessToken = token;

    const viewer = new Viewer(container, {
      animation: false,
      timeline: false,
      baseLayerPicker: false,
      geocoder: false,
      homeButton: false,
      sceneModePicker: false,
      navigationHelpButton: false,
      fullscreenButton: false,
      infoBox: false,
      selectionIndicator: false,
      baseLayer: false,
      terrain: undefined,
      skyAtmosphere: false,
      msaaSamples: 2,
    });

    viewer.scene.backgroundColor = Color.fromCssColorString('#05070A');
    viewer.scene.globe.baseColor = Color.fromCssColorString('#051424');
    viewer.scene.globe.enableLighting = true;
    viewer.scene.fog.enabled = false;

    if (token) {
      void createWorldImageryAsync()
        .then((provider) => {
          if (cancelled || !isViewerAlive(viewer)) return;
          viewer.imageryLayers.addImageryProvider(provider);
        })
        .catch(() => {
          if (cancelled || !isViewerAlive(viewer)) return;
          addCartoFallback(viewer);
        });
    } else {
      addCartoFallback(viewer);
    }

    viewerRef.current = viewer;
    onReadyRef.current?.(viewer);

    const ro = new ResizeObserver(() => {
      if (!isViewerAlive(viewer)) return;
      viewer.resize();
    });
    ro.observe(container);

    return () => {
      cancelled = true;
      ro.disconnect();
      onReadyRef.current?.(null);
      viewerRef.current = null;
      if (!viewer.isDestroyed()) {
        viewer.destroy();
      }
    };
  }, [containerRef]);

  return viewerRef;
}

function addCartoFallback(viewer: Viewer) {
  if (!isViewerAlive(viewer)) return;
  const cartoKey = import.meta.env.VITE_CARTO_API_KEY as string | undefined;
  const url = cartoKey
    ? `https://basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png?key=${cartoKey}`
    : 'https://basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png';

  viewer.imageryLayers.addImageryProvider(
    new UrlTemplateImageryProvider({
      url,
      credit: '© OpenStreetMap, © CARTO',
    }),
  );
}
