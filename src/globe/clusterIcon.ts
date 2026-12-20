const iconCache = new Map<string, HTMLCanvasElement>();

export function parseCssColor(css: string): { r: number; g: number; b: number } {
  const hex = css.trim();
  if (hex.startsWith('#') && (hex.length === 7 || hex.length === 4)) {
    if (hex.length === 4) {
      return {
        r: parseInt(hex[1]! + hex[1], 16),
        g: parseInt(hex[2]! + hex[2], 16),
        b: parseInt(hex[3]! + hex[3], 16),
      };
    }
    return {
      r: parseInt(hex.slice(1, 3), 16),
      g: parseInt(hex.slice(3, 5), 16),
      b: parseInt(hex.slice(5, 7), 16),
    };
  }
  return { r: 255, g: 107, b: 44 };
}

export function heatBloomSize(count: number): number {
  const t = Math.log10(Math.max(count, 1) + 1);
  return Math.round(Math.min(56, Math.max(22, 18 + t * 16)));
}

export function createHeatBloomIcon(count: number, accentColor: string): HTMLCanvasElement {
  const size = heatBloomSize(count);
  const cacheKey = `bloom|${size}|${accentColor}|${count}`;
  const cached = iconCache.get(cacheKey);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const { r, g, b } = parseCssColor(accentColor);
  const cx = size / 2;
  const cy = size / 2;
  const outer = size / 2;

  const glow = ctx.createRadialGradient(cx, cy, outer * 0.08, cx, cy, outer);
  glow.addColorStop(0, `rgba(255, 250, 220, 0.95)`);
  glow.addColorStop(0.18, `rgba(${r}, ${g}, ${b}, 0.75)`);
  glow.addColorStop(0.45, `rgba(${r}, ${g}, ${b}, 0.35)`);
  glow.addColorStop(0.75, `rgba(${r}, ${g}, ${b}, 0.12)`);
  glow.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, outer, 0, Math.PI * 2);
  ctx.fill();

  const coreR = Math.max(7, size * 0.22);
  ctx.beginPath();
  ctx.arc(cx, cy, coreR, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(8, 14, 22, 0.72)`;
  ctx.fill();
  ctx.lineWidth = 1.25;
  ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.9)`;
  ctx.stroke();

  const text = count >= 1000 ? `${(count / 1000).toFixed(1)}k` : String(count);
  const fontSize = Math.max(9, Math.min(13, size * 0.26));
  ctx.font = `700 ${fontSize}px JetBrains Mono, ui-monospace, monospace`;
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, cx, cy + 0.5);

  if (iconCache.size > 240) iconCache.clear();
  iconCache.set(cacheKey, canvas);
  return canvas;
}

export function createEmberIcon(accentColor: string, pixelSize: number): HTMLCanvasElement {
  const size = Math.max(10, Math.round(pixelSize * 2.2));
  const cacheKey = `ember|${size}|${accentColor}`;
  const cached = iconCache.get(cacheKey);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const { r, g, b } = parseCssColor(accentColor);
  const cx = size / 2;
  const cy = size / 2;
  const outer = size / 2;

  const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, outer);
  glow.addColorStop(0, `rgba(255, 255, 240, 0.95)`);
  glow.addColorStop(0.25, `rgba(${r}, ${g}, ${b}, 0.85)`);
  glow.addColorStop(0.55, `rgba(${r}, ${g}, ${b}, 0.35)`);
  glow.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, outer, 0, Math.PI * 2);
  ctx.fill();

  if (iconCache.size > 240) iconCache.clear();
  iconCache.set(cacheKey, canvas);
  return canvas;
}

export function createSoftClusterIcon(count: number, accentColor: string): HTMLCanvasElement {
  const size = heatBloomSize(count);
  const cacheKey = `soft|${size}|${accentColor}|${count}`;
  const cached = iconCache.get(cacheKey);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const { r, g, b } = parseCssColor(accentColor);
  const cx = size / 2;
  const cy = size / 2;
  const ringR = size / 2 - 3;

  ctx.beginPath();
  ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.18)`;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.85)`;
  ctx.stroke();

  const text = count >= 1000 ? `${(count / 1000).toFixed(1)}k` : String(count);
  ctx.font = `700 ${Math.max(10, size * 0.28)}px JetBrains Mono, ui-monospace, monospace`;
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = 'rgba(5, 20, 36, 0.85)';
  ctx.lineWidth = 3;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.strokeText(text, cx, cy + 0.5);
  ctx.fillText(text, cx, cy + 0.5);

  if (iconCache.size > 240) iconCache.clear();
  iconCache.set(cacheKey, canvas);
  return canvas;
}
