import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { hexToRgb, rgbToHex, isValidHex } from '../../core/utils/color-conversions.util';
import { checkContrast } from '../../core/utils/contrast.util';
import { ContrastResult } from '../../core/models/types';

@Component({
  selector: 'app-accessibility',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="a11y-container">
      <h2>Проверка доступности (WCAG)</h2>

      <div class="inputs">
        <!-- Группа для цвета текста -->
        <div class="input-group">
          <label>Цвет текста</label>
          <div class="input-row">
            <!-- Пикер: привязан к нормализованному значению -->
            <input
              type="color"
              [ngModel]="normalizedFg"
              (ngModelChange)="onColorPickerChange($event, 'fg')"
            />

            <!-- Текст: привязан к raw значению -->
            <input
              type="text"
              [ngModel]="fgColorRaw"
              (ngModelChange)="onTextInputChange($event, 'fg')"
              class="hex-input"
              maxlength="7"
            />
          </div>
        </div>

        <!-- Группа для цвета фона -->
        <div class="input-group">
          <label>Цвет фона</label>
          <div class="input-row">
            <input
              type="color"
              [ngModel]="normalizedBg"
              (ngModelChange)="onColorPickerChange($event, 'bg')"
            />

            <input
              type="text"
              [ngModel]="bgColorRaw"
              (ngModelChange)="onTextInputChange($event, 'bg')"
              class="hex-input"
              maxlength="7"
            />
          </div>
        </div>
      </div>

      <!-- Превью использует нормализованные цвета, чтобы всегда показывать правильный оттенок -->
      <div class="preview" [style.background-color]="normalizedBg" [style.color]="normalizedFg">
        <p class="large-text">Заголовок 24px</p>
        <p class="small-text">Обычный текст 16px. Это пример того, как текст выглядит на фоне.</p>
      </div>

      <div class="results" *ngIf="result">
        <div class="metric">
          <span class="label">Контрастность:</span>
          <span class="value" [class.good]="result.ratio >= 4.5" [class.bad]="result.ratio < 3">
            {{ result.ratio }}:1
          </span>
        </div>
        <div class="badges">
          <span class="badge" [class.pass]="result.wcagAA" [class.fail]="!result.wcagAA"
            >AA {{ result.wcagAA ? 'Pass' : 'Fail' }}</span
          >
          <span class="badge" [class.pass]="result.wcagAAA" [class.fail]="!result.wcagAAA"
            >AAA {{ result.wcagAAA ? 'Pass' : 'Fail' }}</span
          >
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .a11y-container {
        max-width: 600px;
        padding: 20px;
      }
      .inputs {
        display: flex;
        gap: 30px;
        margin-bottom: 20px;
      }
      .input-group {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .input-row {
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
      .preview {
        padding: 30px;
        border: 1px solid #ccc;
        border-radius: 8px;
        margin-bottom: 20px;
        text-align: center;
        transition: background 0.2s, color 0.2s;
      }
      .large-text {
        font-size: 24px;
        font-weight: bold;
        margin: 0 0 10px 0;
      }
      .results {
        background: #f8fafc;
        padding: 15px;
        border-radius: 8px;
        border: 1px solid #e2e8f0;
      }
      .metric {
        margin-bottom: 10px;
        font-size: 1.2rem;
      }
      .value {
        font-weight: bold;
        margin-left: 10px;
      }
      .value.good {
        color: #16a34a;
      }
      .value.bad {
        color: #dc2626;
      }
      .badges {
        display: flex;
        gap: 10px;
      }
      .badge {
        padding: 4px 10px;
        border-radius: 4px;
        color: white;
        font-size: 0.9rem;
        font-weight: bold;
      }
      .pass {
        background: #16a34a;
      }
      .fail {
        background: #dc2626;
        opacity: 0.8;
      }
    `,
  ],
})
export class AccessibilityComponent {
  // Храним то, что ввел пользователь (может быть "f00", "#FFF" или "invalid")
  fgColorRaw = '000000';
  bgColorRaw = 'ffffff';

  // Храним нормализованный 6-значный HEX для <input type="color"> и стилей
  normalizedFg = '#000000';
  normalizedBg = '#ffffff';

  result: ContrastResult | null = null;

  constructor() {
    this.calculate();
  }

  // Метод превращает любой валидный ввод в #RRGGBB
  private normalize(input: string): string | null {
    // Добавляем решетку, если её нет
    const hex = input.startsWith('#') ? input : '#' + input;

    if (isValidHex(hex)) {
      return rgbToHex(hexToRgb(hex));
    }
    return null;
  }

  // Обработчик ввода текста
  onTextInputChange(val: string, type: 'fg' | 'bg') {
    if (type === 'fg') {
      this.fgColorRaw = val;
      const norm = this.normalize(val);
      if (norm) {
        this.normalizedFg = norm; // Обновляем цвет пикера и превью
        this.calculate();
      }
    } else {
      this.bgColorRaw = val;
      const norm = this.normalize(val);
      if (norm) {
        this.normalizedBg = norm;
        this.calculate();
      }
    }
  }

  // Обработчик выбора цвета в пикере
  onColorPickerChange(val: string, type: 'fg' | 'bg') {
    if (type === 'fg') {
      this.normalizedFg = val;
      this.fgColorRaw = val; // Синхронизируем текст
    } else {
      this.normalizedBg = val;
      this.bgColorRaw = val;
    }
    this.calculate();
  }

  calculate() {
    // Расчет всегда идет от нормализованных (валидных) значений
    this.result = checkContrast(hexToRgb(this.normalizedFg), hexToRgb(this.normalizedBg));
  }
}
