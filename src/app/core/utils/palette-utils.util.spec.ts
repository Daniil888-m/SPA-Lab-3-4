import {
  createColorFromHex,
  updateColorInPalette,
  addColorToPalette,
  removeColorFromPalette,
  generateHarmonies,
} from './palette-utils.util';
import { ColorPalette } from '../models/types';

describe('Palette Utilities', () => {
  describe('createColorFromHex', () => {
    it('should create a color object from hex value', () => {
      const color = createColorFromHex('test-id', '#ff0000');

      expect(color.id).toBe('test-id');
      expect(color.hex).toBe('#ff0000');
      expect(color.rgb).toEqual({ r: 255, g: 0, b: 0 });
      expect(color.hsl).toEqual({ h: 0, s: 100, l: 50 });
    });

    it('should normalize 3-digit hex to 6-digit', () => {
      const color = createColorFromHex('test-id', '#f00');

      expect(color.hex).toBe('#ff0000');
      expect(color.rgb).toEqual({ r: 255, g: 0, b: 0 });
    });
  });

  describe('updateColorInPalette', () => {
    it('should update a color in the palette', () => {
      const palette: ColorPalette = {
        id: '1',
        name: 'Test Palette',
        colors: [
          {
            id: 'color1',
            hex: '#ff0000',
            rgb: { r: 255, g: 0, b: 0 },
            hsl: { h: 0, s: 100, l: 50 },
          },
          {
            id: 'color2',
            hex: '#00ff00',
            rgb: { r: 0, g: 255, b: 0 },
            hsl: { h: 120, s: 100, l: 50 },
          },
        ],
      };

      const newColor = {
        id: 'color1',
        hex: '#0000ff',
        rgb: { r: 0, g: 0, b: 255 },
        hsl: { h: 240, s: 100, l: 50 },
      };
      const updatedPalette = updateColorInPalette(palette, 'color1', newColor);

      expect(updatedPalette.colors[0].hex).toBe('#0000ff');
      expect(updatedPalette.colors[0].rgb).toEqual({ r: 0, g: 0, b: 255 });
      expect(updatedPalette.colors[1].hex).toBe('#00ff00'); // unchanged
    });
  });

  describe('addColorToPalette', () => {
    it('should add a color to the palette', () => {
      const palette: ColorPalette = {
        id: '1',
        name: 'Test Palette',
        colors: [
          {
            id: 'color1',
            hex: '#ff0000',
            rgb: { r: 255, g: 0, b: 0 },
            hsl: { h: 0, s: 100, l: 50 },
          },
        ],
      };

      const newColor = {
        id: 'color2',
        hex: '#00ff00',
        rgb: { r: 0, g: 255, b: 0 },
        hsl: { h: 120, s: 100, l: 50 },
      };
      const updatedPalette = addColorToPalette(palette, newColor);

      expect(updatedPalette.colors.length).toBe(2);
      expect(updatedPalette.colors[1]).toEqual(newColor);
    });
  });

  describe('removeColorFromPalette', () => {
    it('should remove a color from the palette', () => {
      const palette: ColorPalette = {
        id: '1',
        name: 'Test Palette',
        colors: [
          {
            id: 'color1',
            hex: '#ff0000',
            rgb: { r: 255, g: 0, b: 0 },
            hsl: { h: 0, s: 100, l: 50 },
          },
          {
            id: 'color2',
            hex: '#00ff00',
            rgb: { r: 0, g: 255, b: 0 },
            hsl: { h: 120, s: 100, l: 50 },
          },
        ],
      };

      const updatedPalette = removeColorFromPalette(palette, 'color1');

      expect(updatedPalette.colors.length).toBe(1);
      expect(updatedPalette.colors[0].id).toBe('color2');
    });
  });

  describe('generateHarmonies', () => {
    it('should generate analogous colors', () => {
      const baseHsl = { h: 0, s: 100, l: 50 }; // Red
      const harmonies = generateHarmonies(baseHsl, 'analogous');

      expect(harmonies.length).toBe(3);
      // Should have base color and colors 30 degrees apart
      expect(harmonies[0].h).toBe(330); // -30 degrees (with 360 added to avoid negative)
      expect(harmonies[1]).toEqual(baseHsl); // base color
      expect(harmonies[2].h).toBe(30); // +30 degrees
    });

    it('should generate triad colors', () => {
      const baseHsl = { h: 0, s: 100, l: 50 }; // Red
      const harmonies = generateHarmonies(baseHsl, 'triad');

      expect(harmonies.length).toBe(3);
      expect(harmonies[0]).toEqual(baseHsl); // base color
      expect(harmonies[1].h).toBe(120); // +120 degrees
      expect(harmonies[2].h).toBe(240); // +240 degrees
    });

    it('should generate complementary colors', () => {
      const baseHsl = { h: 0, s: 100, l: 50 }; // Red
      const harmonies = generateHarmonies(baseHsl, 'complementary');

      expect(harmonies.length).toBe(2);
      expect(harmonies[0]).toEqual(baseHsl); // base color
      expect(harmonies[1].h).toBe(180); // +180 degrees (complementary)
    });
  });
});
