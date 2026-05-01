/**
 * Compute the WCAG-compliant contrast colour (either white or dark navy)
 * for a given hex background colour.
 */
export function getContrastColor(hex: string): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '#ffffff';
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const toLinear = (c: number) =>
    c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  const L = 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
  return L > 0.179 ? '#111827' : '#ffffff';
}

/** Lighten a hex colour by mixing it with white by `amount` (0–1). */
export function lightenColor(hex: string, amount: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const r = Math.round(parseInt(clean.slice(0, 2), 16) + (255 - parseInt(clean.slice(0, 2), 16)) * amount);
  const g = Math.round(parseInt(clean.slice(2, 4), 16) + (255 - parseInt(clean.slice(2, 4), 16)) * amount);
  const b = Math.round(parseInt(clean.slice(4, 6), 16) + (255 - parseInt(clean.slice(4, 6), 16)) * amount);
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

/**
 * Apply school brand colours as CSS custom properties on :root so that
 * the entire public site picks them up automatically.
 *
 * Variables set:
 *   --school-primary          navbar/hero/card backgrounds
 *   --school-primary-light    15% lighter primary (for gradients)
 *   --school-secondary        accent / CTA / icon colour
 *   --school-font             WCAG-compliant text on primary bg
 *   --school-secondary-font   WCAG-compliant text on secondary bg
 */
export function applyBrandingVars(primary: string, secondary: string): void {
  const font = getContrastColor(primary);
  const secondaryFont = getContrastColor(secondary);
  const primaryLight = lightenColor(primary, 0.25);

  const root = document.documentElement;
  root.style.setProperty('--school-primary', primary);
  root.style.setProperty('--school-primary-light', primaryLight);
  root.style.setProperty('--school-secondary', secondary);
  root.style.setProperty('--school-font', font);
  root.style.setProperty('--school-secondary-font', secondaryFont);
}

export const DEFAULT_PRIMARY = '#012a4a';
export const DEFAULT_SECONDARY = '#c8960c';
