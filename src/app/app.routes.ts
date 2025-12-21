import { Routes } from '@angular/router';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { PaletteEditorComponent } from './pages/palette/palette-editor.component';

export const routes: Routes = [
  { path: '', component: DashboardComponent },
  { path: 'editor', component: PaletteEditorComponent },
  { path: 'editor/:id', component: PaletteEditorComponent },
];
