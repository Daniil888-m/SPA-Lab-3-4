import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PaletteListComponent } from './palette-list.component';
import { PaletteService } from '../../core/services/palette.service';
import { RouterTestingModule } from '@angular/router/testing';
import { of, throwError } from 'rxjs';
import { ColorPalette } from '../../core/models/types';

describe('PaletteListComponent', () => {
  let component: PaletteListComponent;
  let fixture: ComponentFixture<PaletteListComponent>;
  let mockPaletteService: jasmine.SpyObj<PaletteService>;

  beforeEach(async () => {
    const paletteServiceSpy = jasmine.createSpyObj('PaletteService', ['getAll', 'delete']);

    await TestBed.configureTestingModule({
      imports: [RouterTestingModule, PaletteListComponent],
      providers: [{ provide: PaletteService, useValue: paletteServiceSpy }],
    }).compileComponents();

    mockPaletteService = TestBed.inject(PaletteService) as jasmine.SpyObj<PaletteService>;

    fixture = TestBed.createComponent(PaletteListComponent);
    component = fixture.componentInstance;
    // Mock the service call before initializing the component to prevent ngOnInit from making real calls
    mockPaletteService.getAll.and.returnValue(of([]));
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load palettes on init', () => {
    const mockPalettes: ColorPalette[] = [
      { id: '1', name: 'Palette 1', colors: [] },
      { id: '2', name: 'Palette 2', colors: [] },
    ];

    mockPaletteService.getAll.and.returnValue(of(mockPalettes));

    component.ngOnInit();

    expect(mockPaletteService.getAll).toHaveBeenCalled();
    expect(component.palettes).toEqual(mockPalettes);
  });

  it('should handle loading error', () => {
    mockPaletteService.getAll.and.returnValue(throwError(() => new Error('Error')));

    component.loadPalettes();

    expect(component.loading).toBeFalse();
    expect(component.error).toBe('Ошибка загрузки данных');
  });

  it('should delete a palette', () => {
    spyOn(window, 'confirm').and.returnValue(true);
    mockPaletteService.delete.and.returnValue(of(undefined));
    mockPaletteService.getAll.and.returnValue(of([]));

    component.deletePalette('1');

    expect(mockPaletteService.delete).toHaveBeenCalledWith('1');
    expect(mockPaletteService.getAll).toHaveBeenCalled();
  });

  it('should not delete a palette if user cancels', () => {
    spyOn(window, 'confirm').and.returnValue(false);

    component.deletePalette('1');

    expect(mockPaletteService.delete).not.toHaveBeenCalled();
  });
});
