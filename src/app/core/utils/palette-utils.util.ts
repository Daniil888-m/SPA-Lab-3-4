import { Color, ColorPalette, HSL } from '../models/types';
import { hexToRgb, rgbToHsl, rgbToHex } from './color-conversions.util';

export function createColorFromHex(id: string, hex: string): Color {
  // 1. Конвертируем HEX (даже 3-значный) в RGB
  const rgb = hexToRgb(hex);

  // 2. Конвертируем обратно в полный 6-значный HEX для нормализации
  // Это нужно, чтобы <input type="color"> корректно отображал значение
  const normalizedHex = rgbToHex(rgb);

  // 3. Считаем HSL
  const hsl = rgbToHsl(rgb);

  return {
    id,
    hex: normalizedHex,
    rgb,
    hsl,
  };
}

export function updateColorInPalette(
  palette: ColorPalette,
  colorId: string,
  newColor: Color
): ColorPalette {
  return {
    ...palette,
    colors: palette.colors.map((c) => (c.id === colorId ? newColor : c)),
  };
}

export function addColorToPalette(palette: ColorPalette, color: Color): ColorPalette {
  return { ...palette, colors: [...palette.colors, color] };
}

export function removeColorFromPalette(palette: ColorPalette, colorId: string): ColorPalette {
  return { ...palette, colors: palette.colors.filter((c) => c.id !== colorId) };
}

// Функция генерации гармоний
export function generateHarmonies(base: HSL, type: 'analogous' | 'triad' | 'complementary'): HSL[] {
  const { h, s, l } = base;

  // Вспомогательная функция для безопасного вращения hue
  const rotateHue = (rotation: number) => (h + rotation) % 360;

  switch (type) {
    case 'analogous':
      return [
        { h: rotateHue(-30 + 360), s, l }, // +360 чтобы избежать отрицательных чисел
        { ...base },
        { h: rotateHue(30), s, l },
      ];

    case 'triad':
      return [{ ...base }, { h: rotateHue(120), s, l }, { h: rotateHue(240), s, l }];

    case 'complementary':
      return [{ ...base }, { h: rotateHue(180), s, l }];

    default:
      return [base];
  }
}
