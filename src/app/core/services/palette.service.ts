import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ColorPalette } from '../models/types';

@Injectable({ providedIn: 'root' })
export class PaletteService {
  private apiUrl = 'http://localhost:3000/palettes';

  constructor(private http: HttpClient) {}

  getAll(): Observable<ColorPalette[]> {
    return this.http.get<ColorPalette[]>(this.apiUrl);
  }

  getOne(id: string): Observable<ColorPalette> {
    return this.http.get<ColorPalette>(`${this.apiUrl}/${id}`);
  }

  create(palette: ColorPalette): Observable<ColorPalette> {
    return this.http.post<ColorPalette>(this.apiUrl, palette);
  }

  update(palette: ColorPalette): Observable<ColorPalette> {
    return this.http.put<ColorPalette>(`${this.apiUrl}/${palette.id}`, palette);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
