import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  template: `
    <!-- Глобальная шапка (опционально) -->
    <nav class="navbar">
      <div class="logo">🎨 Palette Manager</div>
    </nav>

    <!-- Сюда подгружаются страницы (Dashboard, Editor) -->
    <main>
      <router-outlet></router-outlet>
    </main>
  `,
  styles: [
    `
      :host {
        display: block;
        font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
        color: #333;
        background-color: #f9f9f9;
        min-height: 100vh;
      }

      .navbar {
        background: #2c3e50;
        color: white;
        padding: 1rem 2rem;
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        margin-bottom: 20px;
      }

      .logo {
        font-size: 1.5rem;
        font-weight: bold;
      }

      main {
        padding: 0 20px;
      }
    `,
  ],
})
export class AppComponent {
  title = 'color-palette-manager';
}
