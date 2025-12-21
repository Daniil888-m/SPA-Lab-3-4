import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PaletteService } from '../../services/palette.service';
import { Palette } from '../../models/color.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="container">
      <header>
        <h1>Мои палитры</h1>
        <a routerLink="/editor" class="btn btn-primary">Создать новую</a>
      </header>

      <div class="grid">
        @for (palette of palettes(); track palette.id) {
        <div class="card">
          <div class="palette-preview">
            @for (color of palette.colors; track color.id) {
            <div class="color-stripe" [style.background]="color.hex"></div>
            }
          </div>
          <div class="info">
            <h3>{{ palette.name }}</h3>
            <div class="actions">
              <a [routerLink]="['/editor', palette.id]" class="btn btn-sm">Ред.</a>
              <button (click)="deletePalette(palette.id)" class="btn btn-sm btn-danger">
                Удал.
              </button>
            </div>
          </div>
        </div>
        } @empty {
        <p>Нет сохраненных палитр.</p>
        }
      </div>
    </div>
  `,
  styles: [
    `
      .container {
        padding: 20px;
        max-width: 1000px;
        margin: 0 auto;
      }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
        gap: 20px;
      }
      .card {
        border: 1px solid #ddd;
        border-radius: 8px;
        overflow: hidden;
      }
      .palette-preview {
        height: 100px;
        display: flex;
      }
      .color-stripe {
        flex: 1;
        height: 100%;
      }
      .info {
        padding: 10px;
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      .btn {
        padding: 8px 16px;
        background: #333;
        color: #fff;
        text-decoration: none;
        border-radius: 4px;
        border: none;
        cursor: pointer;
      }
      .btn-danger {
        background: #d9534f;
      }
      .btn-sm {
        padding: 4px 8px;
        font-size: 0.8rem;
        margin-left: 5px;
      }
      header {
        display: flex;
        justify-content: space-between;
        margin-bottom: 20px;
      }
    `,
  ],
})
export class DashboardComponent implements OnInit {
  private service = inject(PaletteService);
  palettes = signal<Palette[]>([]);

  ngOnInit() {
    this.load();
  }

  load() {
    this.service.getAll().subscribe((data) => this.palettes.set(data));
  }

  deletePalette(id: string) {
    if (confirm('Удалить палитру?')) {
      this.service.delete(id).subscribe(() => {
        // Immutability update local state
        this.palettes.update((prev) => prev.filter((p) => p.id !== id));
      });
    }
  }
}
