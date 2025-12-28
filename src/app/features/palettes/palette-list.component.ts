import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PaletteService } from '../../core/services/palette.service';
import { ColorPalette } from '../../core/models/types';

@Component({
  selector: 'app-palette-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="container">
      <header class="header">
        <h2>Сохраненные палитры</h2>
        <a routerLink="/editor/new" class="btn btn-primary">Создать новую</a>
      </header>

      <div *ngIf="loading" class="loading">Загрузка...</div>
      <div *ngIf="error" class="error">{{ error }}</div>

      <div class="grid" *ngIf="!loading">
        <div *ngFor="let p of palettes" class="card">
          <div class="card-header">
            <h3>{{ p.name }}</h3>
            <div class="actions">
              <a [routerLink]="['/editor', p.id]" class="btn btn-sm">Ред.</a>
              <button (click)="deletePalette(p.id)" class="btn btn-sm btn-danger">Уд.</button>
            </div>
          </div>
          <div class="colors-preview">
            <div
              *ngFor="let c of p.colors"
              [style.background-color]="c.hex"
              class="color-swatch"
              [title]="c.hex"
            ></div>
          </div>
        </div>
      </div>

      <div *ngIf="!loading && palettes.length === 0" class="empty">Нет сохраненных палитр</div>
    </div>
  `,
  styles: [
    `
      .container {
        padding: 20px;
      }
      .header {
        display: flex;
        justify-content: space-between;
        margin-bottom: 20px;
      }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
        gap: 20px;
      }
      .card {
        border: 1px solid #ddd;
        padding: 15px;
        border-radius: 8px;
      }
      .colors-preview {
        display: flex;
        gap: 5px;
        margin-top: 10px;
      }
      .color-swatch {
        width: 30px;
        height: 30px;
        border-radius: 50%;
        border: 1px solid #eee;
      }
      .card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
    `,
  ],
})
export class PaletteListComponent implements OnInit {
  palettes: ColorPalette[] = [];
  loading = false;
  error = '';

  constructor(private paletteService: PaletteService) {}

  ngOnInit() {
    this.loadPalettes();
  }

  loadPalettes() {
    this.loading = true;
    this.paletteService.getAll().subscribe({
      next: (data) => {
        this.palettes = data;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Ошибка загрузки данных';
        this.loading = false;
      },
    });
  }

  deletePalette(id: string) {
    if (!confirm('Удалить эту палитру?')) return;
    this.paletteService.delete(id).subscribe(() => this.loadPalettes());
  }
}
