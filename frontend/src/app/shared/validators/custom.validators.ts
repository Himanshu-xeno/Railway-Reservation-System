import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export const LETTERS_AND_SPACES_REGEX = /^[A-Za-z\s]{2,100}$/;
export const STRONG_PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&^#()_+=\[{\]};:<>|./~,-]).{8,50}$/;
export const PHONE_REGEX = /^[6-9]\d{9}$/;

export function strongPasswordValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = String(control.value ?? '');
    if (!value) {
      return null;
    }
    if (!STRONG_PASSWORD_REGEX.test(value)) {
      return {
        custom:
          'Password must be 8–50 characters with uppercase, lowercase, number, and special character.'
      };
    }
    return null;
  };
}

export function indianPhoneValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = String(control.value ?? '').trim();
    if (!value) {
      return null;
    }
    if (!PHONE_REGEX.test(value)) {
      return { custom: 'Phone must be 10 digits starting with 6, 7, 8, or 9.' };
    }
    return null;
  };
}

export function lettersAndSpacesValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = String(control.value ?? '').trim();
    if (!value) {
      return null;
    }
    if (!LETTERS_AND_SPACES_REGEX.test(value)) {
      return { custom: 'Only letters and spaces are allowed (2–100 characters).' };
    }
    return null;
  };
}
