import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { debounceTime, filter, distinctUntilChanged } from 'rxjs/operators';

import { PaletteService } from '../../services/palette.service';
import { Palette } from '../../models/color.model';
import { hexToRgb, rgbToHsl, rgbToHex, hslToRgb, generateHarmony } from '../../utils/color-math';
import { hexValidator } from '../../utils/validators';

@Component({
  selector: 'app-palette-editor',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="p-6 max-w-4xl mx-auto bg-white rounded-xl shadow-md space-y-6">
      <div class="flex justify-between items-center">
        <h2 class="text-2xl font-bold text-gray-800">
          {{ isEditMode ? 'Редактировать палитру' : 'Новая палитра' }}
        </h2>
        <button
          (click)="savePalette()"
          [disabled]="paletteForm.invalid"
          class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          Сохранить
        </button>
      </div>

      <form [formGroup]="paletteForm" class="space-y-6">
        <!-- Название палитры -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Название палитры</label>
          <input
            type="text"
            formControlName="name"
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
            placeholder="Например: Летний закат"
          />
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- Базовый цвет -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Главный цвет (HEX)</label>
            <div class="flex items-center space-x-3">
              <input
                type="color"
                [value]="paletteForm.get('baseColor')?.value"
                (input)="updateBaseColor($event)"
                class="h-10 w-10 rounded cursor-pointer border-0 p-0"
              />
              <input
                type="text"
                formControlName="baseColor"
                class="flex-1 px-4 py-2 border border-gray-300 rounded-lg uppercase focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="#000000"
                maxlength="7"
              />
            </div>
            <!-- Ошибка валидации -->
            <div
              *ngIf="
                paletteForm.get('baseColor')?.invalid &&
                (paletteForm.get('baseColor')?.dirty || paletteForm.get('baseColor')?.touched)
              "
              class="text-red-500 text-xs mt-1"
            >
              Введите корректный HEX код (например #FF0055)
            </div>
          </div>

          <!-- Тип гармонии -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Тип гармонии</label>
            <select
              formControlName="type"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
            >
              <option value="analogous">Аналоговая (Соседние)</option>
              <option value="triadic">Триада (Треугольник)</option>
              <option value="complementary">Комплементарная (Напротив)</option>
            </select>
          </div>
        </div>

        <!-- Секция предпросмотра и редактирования цветов -->
        <div class="space-y-4">
          <div class="flex justify-between items-center">
            <h3 class="text-lg font-medium text-gray-700">Цвета палитры</h3>
            <button
              type="button"
              (click)="regenerateColors()"
              class="text-sm text-blue-600 hover:text-blue-800 font-medium"
            >
              🔄 Перегенерировать
            </button>
          </div>

          <div formArrayName="colors" class="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div
              *ngFor="let colorCtrl of colorsArray.controls; let i = index"
              [formGroupName]="i"
              class="group relative"
            >
              <!-- Карточка цвета -->
              <div
                class="aspect-square rounded-xl shadow-sm border border-gray-100 flex flex-col items-center justify-end p-2 transition-transform hover:scale-105"
                [style.background-color]="colorCtrl.get('hex')?.value"
              >
                <div
                  class="bg-white/90 backdrop-blur-sm px-2 py-1 rounded text-xs font-mono font-bold shadow-sm"
                >
                  {{ colorCtrl.get('hex')?.value }}
                </div>
              </div>

              <!-- Скрытый инпут для ручного редактирования каждого цвета -->
              <input
                type="color"
                formControlName="hex"
                class="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                title="Нажмите, чтобы изменить этот цвет"
              />
            </div>
          </div>
        </div>
      </form>
    </div>
  `,
})
export class PaletteEditorComponent implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  private paletteService = inject(PaletteService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  private subs = new Subscription();

  isEditMode = false;
  paletteId: string | null = null;

  paletteForm = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    baseColor: ['#3B82F6', [Validators.required, hexValidator()]],
    type: ['analogous', Validators.required],
    colors: this.fb.array([]),
  });

  get colorsArray() {
    return this.paletteForm.get('colors') as FormArray;
  }

  ngOnInit() {
    // 1. Инициализируем начальные цвета
    this.regenerateColors();

    // 2. Слушаем изменения базового цвета (с задержкой, чтобы не моргало при вводе)
    const colorSub = this.paletteForm
      .get('baseColor')
      ?.valueChanges.pipe(
        debounceTime(300), // Ждем 300мс после остановки ввода
        distinctUntilChanged(), // Только если значение реально поменялось
        filter((value) => this.isValidHex(value)) // Только если HEX валидный
      )
      .subscribe(() => {
        this.regenerateColors();
      });

    // 3. Слушаем изменение типа гармонии
    const typeSub = this.paletteForm.get('type')?.valueChanges.subscribe(() => {
      this.regenerateColors();
    });

    if (colorSub) this.subs.add(colorSub);
    if (typeSub) this.subs.add(typeSub);

    // Логика загрузки для редактирования (если есть ID)
    this.paletteId = this.route.snapshot.paramMap.get('id');
    if (this.paletteId) {
      this.isEditMode = true;
      this.paletteService.getOne(this.paletteId).subscribe((palette) => {
        this.paletteForm.patchValue({
          name: palette.name,
          baseColor: palette.colors[0].hex, // Берем первый как базовый
          type: 'analogous', // Или сохраняйте тип в модели, если есть
        });
        // Заполняем массив цветов из сохраненного
        this.colorsArray.clear();
        palette.colors.forEach((colorHex) => {
          this.colorsArray.push(this.createColorGroup(colorHex.hex));
        });
      });
    }
  }

  ngOnDestroy() {
    this.subs.unsubscribe();
  }

  // Обновление инпута при выборе через color picker
  updateBaseColor(event: Event) {
    const input = event.target as HTMLInputElement;
    this.paletteForm.patchValue({ baseColor: input.value });
    // valueChanges сработает сам и запустит перегенерацию
  }

  // Главная функция генерации
  regenerateColors() {
    const baseColorHex = this.paletteForm.get('baseColor')?.value;
    const type = (this.paletteForm.get('type')?.value || 'analogous') as
      | 'analogous'
      | 'triadic'
      | 'complementary';

    if (!baseColorHex || !this.isValidHex(baseColorHex)) return;

    // 1. Конвертация
    const rgb = hexToRgb(baseColorHex);
    const hsl = rgbToHsl(rgb);

    // 2. Математика гармонии
    const harmonyHsls = generateHarmony(hsl, type);

    // 3. Обратная конвертация в HEX
    const newColors = harmonyHsls.map((h) => rgbToHex(hslToRgb(h)));

    // 4. Обновление FormArray
    this.colorsArray.clear();
    newColors.forEach((hex) => {
      this.colorsArray.push(this.createColorGroup(hex));
    });
  }

  private createColorGroup(hex: string): FormGroup {
    return this.fb.group({
      hex: [hex, [Validators.required, hexValidator()]],
    });
  }

  private isValidHex(hex: string | null | undefined): boolean {
    return !!hex && /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(hex);
  }

  savePalette() {
    if (this.paletteForm.invalid) return;

    const formValue = this.paletteForm.value;
    // Собираем массив строк из FormArray объектов
    const colors = formValue.colors?.map((c: any) => c.hex) || [];

    const paletteData: any = {
      name: formValue.name,
      colors: colors,
      // Можно добавить дату, лайки и т.д.
    };

    if (this.isEditMode && this.paletteId) {
      this.paletteService.update(this.paletteId, paletteData).subscribe(() => {
        this.router.navigate(['/']);
      });
    } else {
      this.paletteService.create(paletteData).subscribe(() => {
        this.router.navigate(['/']);
      });
    }
  }
}
