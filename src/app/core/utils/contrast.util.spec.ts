import { checkContrast } from './contrast.util';

describe('Contrast Utilities', () => {
  describe('checkContrast', () => {
    it('should calculate contrast ratio correctly', () => {
      // White on black (high contrast)
      const result1 = checkContrast({ r: 255, g: 255, b: 255 }, { r: 0, g: 0, b: 0 });
      expect(result1.ratio).toBeCloseTo(21, 1);
      expect(result1.wcagAA).toBe(true);
      expect(result1.wcagAAA).toBe(true);

      // Black on white (high contrast)
      const result2 = checkContrast({ r: 0, g: 0, b: 0 }, { r: 255, g: 255, b: 255 });
      expect(result2.ratio).toBeCloseTo(21, 1);
      expect(result2.wcagAA).toBe(true);
      expect(result2.wcagAAA).toBe(true);

      // Similar colors (low contrast)
      const result3 = checkContrast({ r: 100, g: 100, b: 100 }, { r: 110, g: 110, b: 110 });
      expect(result3.ratio).toBeCloseTo(1.2, 1);
      expect(result3.wcagAA).toBe(false);
      expect(result3.wcagAAA).toBe(false);

      // Colors with moderate contrast
      const result4 = checkContrast({ r: 0, g: 0, b: 0 }, { r: 200, g: 200, b: 200 });
      expect(result4.ratio).toBeCloseTo(12.6, 1);
      expect(result4.wcagAA).toBe(true);
      expect(result4.wcagAAA).toBe(true);
    });
  });
});
