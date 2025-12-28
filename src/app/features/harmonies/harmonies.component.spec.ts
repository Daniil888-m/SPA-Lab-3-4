import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HarmoniesComponent } from './harmonies.component';
import { PaletteService } from '../../core/services/palette.service';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { of } from 'rxjs';

describe('HarmoniesComponent', () => {
  let component: HarmoniesComponent;
  let fixture: ComponentFixture<HarmoniesComponent>;
  let mockPaletteService: jasmine.SpyObj<PaletteService>;
  let mockRouter: jasmine.SpyObj<Router>;

  beforeEach(async () => {
    const paletteServiceSpy = jasmine.createSpyObj('PaletteService', ['create']);
    const routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    await TestBed.configureTestingModule({
      imports: [FormsModule, HarmoniesComponent],
      providers: [
        { provide: PaletteService, useValue: paletteServiceSpy },
        { provide: Router, useValue: routerSpy },
      ],
    }).compileComponents();

    mockPaletteService = TestBed.inject(PaletteService) as jasmine.SpyObj<PaletteService>;
    mockRouter = TestBed.inject(Router) as jasmine.SpyObj<Router>;

    fixture = TestBed.createComponent(HarmoniesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with default values', () => {
    expect(component.baseHex).toBe('3b82f6');
    expect(component.analogous).toBeDefined();
    expect(component.triad).toBeDefined();
    expect(component.complementary).toBeDefined();
  });

  it('should return normalized hex value', () => {
    component.baseHex = 'f00';
    expect(component.normalizedHex).toBe('#ff0000');

    component.baseHex = '#0f0';
    expect(component.normalizedHex).toBe('#00ff00');

    component.baseHex = 'invalid';
    expect(component.normalizedHex).toBe('#000000');
  });

  it('should handle color picker changes', () => {
    const initialAnalogous = [...component.analogous];
    component.onColorPickerChange('#ff0000');
    expect(component.baseHex).toBe('#ff0000');
    expect(component.analogous).not.toEqual(initialAnalogous);
  });

  it('should handle text input changes', () => {
    const initialTriad = [...component.triad];
    component.onTextInputChange('#00ff00');
    expect(component.baseHex).toBe('#00ff00');
    expect(component.triad).not.toEqual(initialTriad);
  });

  it('should update harmonies correctly', () => {
    const initialLength = component.analogous.length;
    component.updateHarmonies();
    expect(component.analogous.length).toBe(initialLength);
    expect(component.triad.length).toBe(3);
    expect(component.complementary.length).toBe(2);
  });

  it('should convert HSL to hex correctly', () => {
    const hsl = { h: 0, s: 100, l: 50 };
    const hex = component.hslToHex(hsl);
    expect(hex).toBe('#ff0000');
  });

  it('should save palette correctly', () => {
    mockPaletteService.create.and.returnValue(
      of({ id: 'test-id', name: 'Test Palette', colors: [] })
    );

    const hslColors = [{ h: 0, s: 100, l: 50 }];
    component.saveAsPalette('Test Palette', hslColors);

    expect(mockPaletteService.create).toHaveBeenCalled();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/palettes']);
  });
});
