import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function hexValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const valid = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(control.value);
    return valid ? null : { invalidHex: { value: control.value } };
  };
}

export function rangeValidator(min: number, max: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const v = Number(control.value);
    return isNaN(v) || v < min || v > max ? { range: { min, max, actual: v } } : null;
  };
}
