import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { AccessibilityComponent } from './accessibility.component';

describe('AccessibilityComponent', () => {
  let component: AccessibilityComponent;
  let fixture: ComponentFixture<AccessibilityComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormsModule, AccessibilityComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AccessibilityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with default values', () => {
    expect(component.fgColorRaw).toBe('000000');
    expect(component.bgColorRaw).toBe('ffffff');
    expect(component.normalizedFg).toBe('#000000');
    expect(component.normalizedBg).toBe('#ffffff');
    expect(component.result).not.toBeNull();
  });

  it('should normalize input correctly', () => {
    // Test 3-digit hex
    expect((component as any).normalize('f00')).toBe('#ff0000');
    // Test 6-digit hex
    expect((component as any).normalize('ff0000')).toBe('#ff0000');
    // Test hex with # prefix
    expect((component as any).normalize('#f00')).toBe('#ff0000');
    // Test invalid input
    expect((component as any).normalize('invalid')).toBeNull();
  });

  it('should handle text input changes correctly', () => {
    const initialFg = component.normalizedFg;
    const initialBg = component.normalizedBg;

    // Test foreground color change
    component.onTextInputChange('ff0000', 'fg');
    expect(component.fgColorRaw).toBe('ff0000');
    expect(component.normalizedFg).toBe('#ff0000');

    // Test background color change
    component.onTextInputChange('00ff00', 'bg');
    expect(component.bgColorRaw).toBe('00ff00');
    expect(component.normalizedBg).toBe('#00ff00');
  });

  it('should handle color picker changes correctly', () => {
    // Test foreground color change
    component.onColorPickerChange('#ff0000', 'fg');
    expect(component.normalizedFg).toBe('#ff0000');
    expect(component.fgColorRaw).toBe('#ff0000');

    // Test background color change
    component.onColorPickerChange('#00ff00', 'bg');
    expect(component.normalizedBg).toBe('#00ff00');
    expect(component.bgColorRaw).toBe('#00ff00');
  });

  it('should calculate contrast', () => {
    component.calculate();
    expect(component.result).not.toBeNull();
    expect(component.result!.ratio).toBeGreaterThan(0);
  });
});
