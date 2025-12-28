export interface RGB {
  r: number;
  g: number;
  b: number;
}

export interface HSL {
  h: number;
  s: number;
  l: number;
}

export interface Color {
  id: string;
  hex: string;
  rgb: RGB;
  hsl: HSL;
}

export interface ColorPalette {
  id: string;
  name: string;
  colors: Color[];
}

export interface ContrastResult {
  ratio: number;
  wcagAA: boolean;
  wcagAAA: boolean;
}
