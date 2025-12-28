import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  FormArray,
  Validators,
  AbstractControl,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { PaletteService } from '../../core/services/palette.service';
import { createColorFromHex } from '../../core/utils/palette-utils.util';
import { ColorPalette } from '../../core/models/types';
import { isValidHex } from '../../core/utils/color-conversions.util';

function hexValidator(control: AbstractControl) {
  return isValidHex(control.value) ? null : { invalidHex: true };
}

@Component({
  selector: 'app-palette-editor',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="editor-container">
      <h2>{{ isEditMode ? 'Редактирование' : 'Создание' }} палитры</h2>

      <form [formGroup]="form" (ngSubmit)="save()">
        <div class="form-group">
          <label>Название палитры</label>
          <input formControlName="name" class="input-text" placeholder="Моя палитра" />
        </div>

        <div formArrayName="colors" class="colors-list">
          <div
            *ngFor="let colorGroup of colors.controls; let i = index"
            [formGroupName]="i"
            class="color-row"
          >
            <!-- ВАЖНО: используем (input) вместо (change) для мгновенной реакции -->
            <input type="color" formControlName="hex" (input)="updateColorData(i)" />

            <input
              type="text"
              formControlName="hex"
              (input)="updateColorData(i)"
              class="hex-input"
              maxlength="7"
            />

            <!-- Квадрат предпросмотра, который берет значение прямо из формы -->
            <div class="preview-box" [style.background-color]="colorGroup.get('hex')?.value"></div>

            <div class="color-info" *ngIf="!colorGroup.get('hex')?.invalid">
              <div class="info-col">
                <small>RGB</small>
                <span
                  >{{ colorGroup.value.rgb?.r }}, {{ colorGroup.value.rgb?.g }},
                  {{ colorGroup.value.rgb?.b }}</span
                >
              </div>
              <div class="info-col">
                <small>HSL</small>
                <span
                  >{{ colorGroup.value.hsl?.h }}°, {{ colorGroup.value.hsl?.s }}%,
                  {{ colorGroup.value.hsl?.l }}%</span
                >
              </div>
            </div>

            <button type="button" (click)="removeColor(i)" class="btn-remove" title="Удалить цвет">
              &times;
            </button>
          </div>
        </div>

        <button type="button" (click)="addColor()" class="btn btn-secondary">
          + Добавить цвет
        </button>

        <div class="form-actions">
          <button type="submit" [disabled]="form.invalid || loading" class="btn btn-primary">
            Сохранить
          </button>
          <a routerLink="/palettes" class="btn btn-text">Отмена</a>
        </div>
      </form>
    </div>
  `,
  styles: [
    `
      .editor-container {
        max-width: 800px;
        margin: 0 auto;
        padding: 20px;
      }
      .color-row {
        display: flex;
        align-items: center;
        gap: 15px;
        margin-bottom: 12px;
        padding: 12px;
        background: white;
        border: 1px solid #e2e8f0;
        border-radius: 8px;
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
      }
      .hex-input {
        width: 85px;
        text-transform: uppercase;
        font-family: monospace;
        padding: 6px;
        border: 1px solid #cbd5e1;
        border-radius: 4px;
      }
      .preview-box {
        width: 40px;
        height: 40px;
        border-radius: 6px;
        border: 1px solid #e2e8f0;
        flex-shrink: 0;
      }
      .color-info {
        display: flex;
        gap: 20px;
        font-size: 0.85rem;
        color: #64748b;
        flex-grow: 1;
      }
      .info-col {
        display: flex;
        flex-direction: column;
      }
      .btn-remove {
        background: none;
        border: none;
        font-size: 1.5rem;
        color: #94a3b8;
        cursor: pointer;
        padding: 0 10px;
      }
      .btn-remove:hover {
        color: #ef4444;
      }
      .form-group {
        margin-bottom: 20px;
      }
      .input-text {
        width: 100%;
        padding: 8px;
        border: 1px solid #cbd5e1;
        border-radius: 6px;
        font-size: 1rem;
      }
      .form-actions {
        margin-top: 30px;
        display: flex;
        gap: 15px;
      }
      .btn {
        padding: 8px 16px;
        border-radius: 6px;
        border: none;
        cursor: pointer;
        font-size: 0.95rem;
        text-decoration: none;
        display: inline-block;
      }
      .btn-primary {
        background: #3b82f6;
        color: white;
      }
      .btn-primary:disabled {
        background: #93c5fd;
        cursor: not-allowed;
      }
      .btn-secondary {
        background: #f1f5f9;
        color: #334155;
        border: 1px solid #cbd5e1;
      }
      .btn-text {
        background: transparent;
        color: #64748b;
      }
    `,
  ],
})
export class PaletteEditorComponent implements OnInit {
  // Логика компонента осталась прежней, изменился только шаблон (события input)
  form: FormGroup;
  isEditMode = false;
  paletteId: string | null = null;
  loading = false;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private paletteService: PaletteService
  ) {
    this.form = this.fb.group({
      name: ['', Validators.required],
      colors: this.fb.array([]),
    });
  }

  get colors() {
    return this.form.get('colors') as FormArray;
  }

  ngOnInit() {
    this.paletteId = this.route.snapshot.paramMap.get('id');
    if (this.paletteId && this.paletteId !== 'new') {
      this.isEditMode = true;
      this.loadPalette(this.paletteId);
    } else {
      this.addColor('#3b82f6');
    }
  }

  loadPalette(id: string) {
    this.paletteService.getOne(id).subscribe((palette) => {
      this.form.patchValue({ name: palette.name });
      palette.colors.forEach((c) => this.addColor(c.hex, c.id));
    });
  }

  addColor(hexValue = '#000000', id?: string) {
    const colorId = id || crypto.randomUUID();
    const colorData = createColorFromHex(colorId, hexValue);

    const group = this.fb.group({
      id: [colorId],
      hex: [colorData.hex, [Validators.required, hexValidator]],
      rgb: [colorData.rgb],
      hsl: [colorData.hsl],
    });

    this.colors.push(group);
  }

  removeColor(index: number) {
    this.colors.removeAt(index);
  }

  // Этот метод теперь вызывается при каждом нажатии клавиши или движении мыши (input)
  updateColorData(index: number) {
    const group = this.colors.at(index);
    let hex = group.get('hex')?.value;

    if (!hex.startsWith('#')) {
      hex = '#' + hex;
    }

    // Пересчитываем только если HEX валиден
    if (isValidHex(hex)) {
      const newData = createColorFromHex(group.value.id, hex);
      // emitEvent: false чтобы не зациклить обновление формы, если мы меняем hex внутри
      group.patchValue(
        {
          hex: newData.hex, // нормализуем hex
          rgb: newData.rgb,
          hsl: newData.hsl,
        },
        { emitEvent: false }
      );
    }
  }

  save() {
    if (this.form.invalid) return;
    this.loading = true;

    const formVal = this.form.value;
    const palette: ColorPalette = {
      id: this.paletteId || crypto.randomUUID(),
      name: formVal.name,
      colors: formVal.colors,
    };

    const req$ = this.isEditMode
      ? this.paletteService.update(palette)
      : this.paletteService.create(palette);

    req$.subscribe({
      next: () => this.router.navigate(['/palettes']),
      error: () => (this.loading = false),
    });
  }
}
