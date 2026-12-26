export interface OklchColor {
  readonly l: number;
  readonly c: number;
  readonly h: number;
  readonly alpha: number;
}

export type SrgbTriple = readonly [r: number, g: number, b: number];

const OKLCH_PATTERN = /^oklch\(\s*([^\s/]+)\s+([^\s/]+)\s+([^\s/]+)(?:\s*\/\s*([^\s)]+))?\s*\)$/i;

function clamp01(value: number): number {
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

function parseUnitOrPercent(token: string, label: string): number {
  if (token.endsWith('%')) {
    const parsed = Number.parseFloat(token.slice(0, -1));
    if (!Number.isFinite(parsed)) {
      throw new Error(`Invalid OKLCH ${label}: "${token}"`);
    }
    return parsed / 100;
  }
  const parsed = Number.parseFloat(token);
  if (!Number.isFinite(parsed)) {
    throw new Error(`Invalid OKLCH ${label}: "${token}"`);
  }
  return parsed;
}

function parseHue(token: string): number {
  if (token.toLowerCase() === 'none') return 0;
  const parsed = Number.parseFloat(token.endsWith('deg') ? token.slice(0, -3) : token);
  if (!Number.isFinite(parsed)) {
    throw new Error(`Invalid OKLCH hue: "${token}"`);
  }
  return parsed;
}

function linearToSrgb(channel: number): number {
  const clamped = clamp01(channel);
  return clamped <= 0.0031308 ? 12.92 * clamped : 1.055 * clamped ** (1 / 2.4) - 0.055;
}

function srgbToLinear(channel: number): number {
  const clamped = clamp01(channel);
  return clamped <= 0.04045 ? clamped / 12.92 : ((clamped + 0.055) / 1.055) ** 2.4;
}

function relativeLuminance(rgb: SrgbTriple): number {
  return (
    0.2126 * srgbToLinear(rgb[0]) + 0.7152 * srgbToLinear(rgb[1]) + 0.0722 * srgbToLinear(rgb[2])
  );
}

export function parseOklch(value: string): OklchColor {
  const match = OKLCH_PATTERN.exec(value.trim());
  if (match === null) {
    throw new Error(`Invalid OKLCH color string: "${value}"`);
  }
  const l = parseUnitOrPercent(match[1] ?? '', 'lightness');
  const c = parseUnitOrPercent(match[2] ?? '', 'chroma');
  const h = parseHue(match[3] ?? '');
  const alpha = match[4] !== undefined ? clamp01(parseUnitOrPercent(match[4], 'alpha')) : 1;
  return { l, c, h, alpha };
}

export function oklchToSrgb(color: OklchColor): SrgbTriple {
  const hueRad = (color.h * Math.PI) / 180;
  const a = color.c * Math.cos(hueRad);
  const b = color.c * Math.sin(hueRad);

  const lPrime = color.l + 0.3963377774 * a + 0.2158037573 * b;
  const mPrime = color.l - 0.1055613458 * a - 0.0638541728 * b;
  const sPrime = color.l - 0.0894841775 * a - 1.291485548 * b;

  const l3 = lPrime * lPrime * lPrime;
  const m3 = mPrime * mPrime * mPrime;
  const s3 = sPrime * sPrime * sPrime;

  const linearR = 4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3;
  const linearG = -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3;
  const linearB = -0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3;

  return [linearToSrgb(linearR), linearToSrgb(linearG), linearToSrgb(linearB)];
}

export function compositeOver(top: OklchColor, bottom: OklchColor): SrgbTriple {
  const topRgb = oklchToSrgb(top);
  const bottomRgb = oklchToSrgb(bottom);
  const alpha = clamp01(top.alpha);
  return [
    alpha * topRgb[0] + (1 - alpha) * bottomRgb[0],
    alpha * topRgb[1] + (1 - alpha) * bottomRgb[1],
    alpha * topRgb[2] + (1 - alpha) * bottomRgb[2],
  ];
}

export function contrastRatio(a: SrgbTriple, b: SrgbTriple): number {
  const lumA = relativeLuminance(a);
  const lumB = relativeLuminance(b);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}
