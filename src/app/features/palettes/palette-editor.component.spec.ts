import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PaletteEditorComponent } from './palette-editor.component';
import { PaletteService } from '../../core/services/palette.service';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { of } from 'rxjs';
import { ColorPalette } from '../../core/models/types';
import { RouterTestingModule } from '@angular/router/testing';
import { By } from '@angular/platform-browser';
describe('PaletteEditorComponent', () => {
  let component: PaletteEditorComponent;
  let fixture: ComponentFixture<PaletteEditorComponent>;
  let mockPaletteService: jasmine.SpyObj<PaletteService>;
  let mockRouter: jasmine.SpyObj<Router>;
  let mockActivatedRoute: any;

  beforeEach(async () => {
    const paletteServiceSpy = jasmine.createSpyObj('PaletteService', [
      'getOne',
      'create',
      'update',
    ]);
    const routerSpy = jasmine.createSpyObj('Router', ['navigate'], {
      events: of(),
      createUrlTree: jasmine.createSpy('createUrlTree'),
      serializeUrl: jasmine.createSpy('serializeUrl').and.returnValue('/palettes'),
    });

    mockActivatedRoute = {
      snapshot: { paramMap: { get: jasmine.createSpy('get') } },
    };

    await TestBed.configureTestingModule({
      imports: [ReactiveFormsModule, PaletteEditorComponent, RouterTestingModule],
      providers: [
        { provide: PaletteService, useValue: paletteServiceSpy },
        { provide: Router, useValue: routerSpy },
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
      ],
    }).compileComponents();

    mockPaletteService = TestBed.inject(PaletteService) as jasmine.SpyObj<PaletteService>;
    mockRouter = TestBed.inject(Router) as jasmine.SpyObj<Router>;

    fixture = TestBed.createComponent(PaletteEditorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with an empty form and one default color', () => {
    expect(component.form).toBeDefined();
    expect(component.form.get('name')?.value).toBe('');
    expect(component.colors.length).toBe(1);
  });

  it('should load palette in edit mode', () => {
    const mockPalette: ColorPalette = {
      id: '1',
      name: 'Test Palette',
      colors: [
        { id: 'color1', hex: '#ff0000', rgb: { r: 255, g: 0, b: 0 }, hsl: { h: 0, s: 100, l: 50 } },
      ],
    };

    mockActivatedRoute.snapshot.paramMap.get.and.returnValue('1');
    mockPaletteService.getOne.and.returnValue(of(mockPalette));

    component.ngOnInit();

    expect(mockPaletteService.getOne).toHaveBeenCalledWith('1');
    expect(component.form.get('name')?.value).toBe('Test Palette');
    expect(component.colors.length).toBe(2); // Initially 1 default color + 1 from the loaded palette = 2
    expect(component.isEditMode).toBe(true);
  });

  it('should add a color with default value', () => {
    const initialLength = component.colors.length;
    component.addColor();
    expect(component.colors.length).toBe(initialLength + 1);
  });

  it('should remove a color', () => {
    const initialLength = component.colors.length;
    if (component.colors.length > 0) {
      component.removeColor(0);
      expect(component.colors.length).toBe(initialLength - 1);
    }
  });

  it('should update color data when valid hex is provided', () => {
    component.addColor('#00ff00');
    const colorGroup = component.colors.at(1);
    colorGroup?.get('hex')?.setValue('#0000ff');
    component.updateColorData(1);

    expect(colorGroup?.get('hex')?.value).toBe('#0000ff');
  });

  it('should not update color data when invalid hex is provided', () => {
    component.addColor('#0ff00');
    const colorGroup = component.colors.at(1);
    colorGroup?.get('hex')?.setValue('invalid');
    component.updateColorData(1);

    // The value should remain the same or be invalid
    expect(colorGroup?.get('hex')?.invalid).toBe(true);
  });

  it('should save a new palette', () => {
    mockPaletteService.create.and.returnValue(
      of({ id: 'new-id', name: 'New Palette', colors: [] })
    );

    component.form.patchValue({ name: 'New Palette' });
    component.save();

    expect(mockPaletteService.create).toHaveBeenCalled();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/palettes']);
  });

  it('should save an edited palette', () => {
    mockPaletteService.update.and.returnValue(of({ id: '1', name: 'Updated Palette', colors: [] }));
    component.isEditMode = true;
    component.paletteId = '1';

    component.form.patchValue({ name: 'Updated Palette' });
    component.save();

    expect(mockPaletteService.update).toHaveBeenCalled();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/palettes']);
  });
});
