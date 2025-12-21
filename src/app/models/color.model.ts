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

export interface Palette {
  id: string;
  name: string;
  colors: Color[];
}

export type ColorFormat = 'hex' | 'rgb' | 'hsl';
