import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <nav class="main-nav">
      <h1>ColorTool</h1>
      <div class="links">
        <a routerLink="/palettes" routerLinkActive="active">Палитры</a>
        <a routerLink="/harmonies" routerLinkActive="active">Гармонии</a>
        <a routerLink="/accessibility" routerLinkActive="active">Доступность</a>
      </div>
    </nav>
    <main>
      <router-outlet></router-outlet>
    </main>
  `,
  styles: [
    `
      .main-nav {
        background: #1e293b;
        color: white;
        padding: 1rem 2rem;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .links a {
        color: #cbd5e1;
        margin-left: 20px;
        text-decoration: none;
        font-weight: 500;
      }
      .links a.active {
        color: white;
        border-bottom: 2px solid #3b82f6;
      }
      main {
        padding: 20px;
        max-width: 1200px;
        margin: 0 auto;
      }
    `,
  ],
})
export class AppComponent {}
