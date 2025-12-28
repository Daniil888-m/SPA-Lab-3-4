import { Routes } from '@angular/router';
import { PaletteListComponent } from './features/palettes/palette-list.component';
import { PaletteEditorComponent } from './features/palettes/palette-editor.component';
import { HarmoniesComponent } from './features/harmonies/harmonies.component';
import { AccessibilityComponent } from './features/accessibility/accessibility.component';

export const routes: Routes = [
  { path: '', redirectTo: 'palettes', pathMatch: 'full' },
  { path: 'palettes', component: PaletteListComponent },
  { path: 'editor/new', component: PaletteEditorComponent },
  { path: 'editor/:id', component: PaletteEditorComponent },
  { path: 'harmonies', component: HarmoniesComponent },
  { path: 'accessibility', component: AccessibilityComponent },
];
