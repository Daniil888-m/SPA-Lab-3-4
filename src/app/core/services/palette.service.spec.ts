import { TestBed } from '@angular/core/testing';
import { PaletteService } from './palette.service';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ColorPalette } from '../models/types';

describe('PaletteService', () => {
  let service: PaletteService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [PaletteService],
    });

    service = TestBed.inject(PaletteService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should fetch all palettes', () => {
    const mockPalettes: ColorPalette[] = [
      { id: '1', name: 'Palette 1', colors: [] },
      { id: '2', name: 'Palette 2', colors: [] },
    ];

    service.getAll().subscribe((palettes) => {
      expect(palettes.length).toBe(2);
      expect(palettes).toEqual(mockPalettes);
    });

    const req = httpMock.expectOne('http://localhost:3000/palettes');
    expect(req.request.method).toBe('GET');
    req.flush(mockPalettes);
  });

  it('should fetch a single palette', () => {
    const mockPalette: ColorPalette = { id: '1', name: 'Palette 1', colors: [] };

    service.getOne('1').subscribe((palette) => {
      expect(palette).toEqual(mockPalette);
    });

    const req = httpMock.expectOne('http://localhost:3000/palettes/1');
    expect(req.request.method).toBe('GET');
    req.flush(mockPalette);
  });

  it('should create a palette', () => {
    const newPalette: ColorPalette = { id: '1', name: 'New Palette', colors: [] };

    service.create(newPalette).subscribe((palette) => {
      expect(palette).toEqual(newPalette);
    });

    const req = httpMock.expectOne('http://localhost:3000/palettes');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(newPalette);
    req.flush(newPalette);
  });

  it('should update a palette', () => {
    const updatedPalette: ColorPalette = { id: '1', name: 'Updated Palette', colors: [] };

    service.update(updatedPalette).subscribe((palette) => {
      expect(palette).toEqual(updatedPalette);
    });

    const req = httpMock.expectOne('http://localhost:3000/palettes/1');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(updatedPalette);
    req.flush(updatedPalette);
  });

  it('should delete a palette', () => {
    service.delete('1').subscribe((response) => {
      expect(response).toBeNull();
    });

    const req = httpMock.expectOne('http://localhost:3000/palettes/1');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });
});
