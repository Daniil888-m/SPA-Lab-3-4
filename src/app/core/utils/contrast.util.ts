import { RGB, ContrastResult } from '../models/types';

function luminance({ r, g, b }: RGB): number {
  const a = [r, g, b].map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
}

export function checkContrast(fg: RGB, bg: RGB): ContrastResult {
  const l1 = luminance(fg);
  const l2 = luminance(bg);
  const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  const roundedRatio = Math.floor(ratio * 100) / 100;

  return {
    ratio: roundedRatio,
    wcagAA: roundedRatio >= 4.5,
    wcagAAA: roundedRatio >= 7,
  };
}
