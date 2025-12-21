import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Palette } from '../models/color.model';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class PaletteService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/palettes';

  getAll(): Observable<Palette[]> {
    return this.http.get<Palette[]>(this.apiUrl);
  }

  getOne(id: string): Observable<Palette> {
    return this.http.get<Palette>(`${this.apiUrl}/${id}`);
  }

  create(palette: Omit<Palette, 'id'>): Observable<Palette> {
    return this.http.post<Palette>(this.apiUrl, palette);
  }

  update(id: string, palette: Palette): Observable<Palette> {
    return this.http.put<Palette>(`${this.apiUrl}/${id}`, palette);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
