import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { PaletteService } from '../../core/services/palette.service';
import { createColorFromHex, generateHarmonies } from '../../core/utils/palette-utils.util';
import { hslToRgb, rgbToHex, hexToRgb, isValidHex } from '../../core/utils/color-conversions.util';
import { HSL, ColorPalette } from '../../core/models/types';

@Component({
  selector: 'app-harmonies',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="harmonies-page">
      <h2>Цветовые схемы</h2>

      <div class="controls">
        <label>Выберите базовый цвет:</label>

        <!--
          Связываем color-input с отдельным геттером normalizedHex
          (ngModelChange) обновляет основной hex
        -->
        <input
          type="color"
          [ngModel]="normalizedHex"
          (ngModelChange)="onColorPickerChange($event)"
        />

        <!-- Текстовый ввод работает напрямую с baseHex -->
        <input
          type="text"
          [ngModel]="baseHex"
          (ngModelChange)="onTextInputChange($event)"
          class="hex-input"
          maxlength="7"
        />
      </div>

      <div class="schemes">
        <section class="scheme-section">
          <div class="section-header">
            <h3>Аналогичная (Analogous)</h3>
            <button (click)="saveAsPalette('Аналогичная палитра', analogous)" class="btn-save">
              Сохранить
            </button>
          </div>
          <div class="swatch-row">
            <div *ngFor="let c of analogous" [style.background]="hslToHex(c)" class="swatch">
              <span>{{ hslToHex(c) }}</span>
            </div>
          </div>
        </section>

        <section class="scheme-section">
          <div class="section-header">
            <h3>Триада (Triad)</h3>
            <button (click)="saveAsPalette('Триадная палитра', triad)" class="btn-save">
              Сохранить
            </button>
          </div>
          <div class="swatch-row">
            <div *ngFor="let c of triad" [style.background]="hslToHex(c)" class="swatch">
              <span>{{ hslToHex(c) }}</span>
            </div>
          </div>
        </section>

        <section class="scheme-section">
          <div class="section-header">
            <h3>Комплементарная (Complementary)</h3>
            <button
              (click)="saveAsPalette('Комплементарная палитра', complementary)"
              class="btn-save"
            >
              Сохранить
            </button>
          </div>
          <div class="swatch-row">
            <div *ngFor="let c of complementary" [style.background]="hslToHex(c)" class="swatch">
              <span>{{ hslToHex(c) }}</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  `,
  styles: [
    `
      .harmonies-page {
        padding: 20px;
        max-width: 900px;
      }
      .scheme-section {
        margin-bottom: 30px;
        background: #f8fafc;
        padding: 15px;
        border-radius: 8px;
        border: 1px solid #e2e8f0;
      }
      .section-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 15px;
      }
      .swatch-row {
        display: flex;
        gap: 10px;
        height: 100px;
      }
      .swatch {
        flex: 1;
        display: flex;
        align-items: flex-end;
        justify-content: center;
        padding-bottom: 10px;
        border-radius: 6px;
        color: #fff;
        text-shadow: 0 1px 3px rgba(0, 0, 0, 0.5);
        font-family: monospace;
        transition: background 0.2s;
      }
      .controls {
        margin-bottom: 30px;
        display: flex;
        gap: 10px;
        align-items: center;
      }
      .hex-input {
        padding: 5px;
        border: 1px solid #ccc;
        border-radius: 4px;
        width: 80px;
        text-transform: uppercase;
      }
      .btn-save {
        background: #3b82f6;
        color: white;
        border: none;
        padding: 6px 12px;
        border-radius: 4px;
        cursor: pointer;
        font-size: 0.9rem;
      }
      .btn-save:hover {
        background: #2563eb;
      }
    `,
  ],
})
export class HarmoniesComponent {
  baseHex = '3b82f6'; // Храним без решетки для удобства, или с решеткой - неважно, главное обрабатывать

  analogous: HSL[] = [];
  triad: HSL[] = [];
  complementary: HSL[] = [];

  constructor(private paletteService: PaletteService, private router: Router) {
    this.updateHarmonies();
  }

  // Геттер для <input type="color">
  // Всегда возвращает валидный 6-значный HEX с решеткой
  get normalizedHex(): string {
    let hex = this.baseHex;
    if (!hex.startsWith('#')) hex = '#' + hex;

    if (isValidHex(hex)) {
      // Если валидный (даже 3 символа), конвертируем в полный
      return rgbToHex(hexToRgb(hex));
    }
    return '#000000'; // Fallback если введен бред
  }

  // Когда выбираем цвет в пикере
  onColorPickerChange(val: string) {
    this.baseHex = val;
    this.updateHarmonies();
  }

  // Когда печатаем руками
  onTextInputChange(val: string) {
    this.baseHex = val;
    this.updateHarmonies();
  }

  updateHarmonies() {
    let hex = this.baseHex;
    if (!hex.startsWith('#')) hex = '#' + hex;

    // Проверка валидности (функция isValidHex теперь поддерживает и 3 и 6 символов)
    if (isValidHex(hex)) {
      const baseColor = createColorFromHex('temp', hex);
      this.analogous = generateHarmonies(baseColor.hsl, 'analogous');
      this.triad = generateHarmonies(baseColor.hsl, 'triad');
      this.complementary = generateHarmonies(baseColor.hsl, 'complementary');
    }
  }

  hslToHex(hsl: HSL): string {
    return rgbToHex(hslToRgb(hsl));
  }

  saveAsPalette(namePrefix: string, hslColors: HSL[]) {
    const newPalette: ColorPalette = {
      id: crypto.randomUUID(),
      name: `${namePrefix}`,
      colors: hslColors.map((hsl) => {
        const hex = this.hslToHex(hsl);
        return createColorFromHex(crypto.randomUUID(), hex);
      }),
    };

    this.paletteService.create(newPalette).subscribe({
      next: () => this.router.navigate(['/palettes']),
      error: (err) => console.error(err),
    });
  }
}
