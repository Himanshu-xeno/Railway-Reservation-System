import { FormControl } from '@angular/forms';
import {
  indianPhoneValidator,
  lettersAndSpacesValidator,
  strongPasswordValidator
} from './custom.validators';

describe('Custom Validators', () => {
  it('validates strong passwords', () => {
    const validator = strongPasswordValidator();
    expect(validator(new FormControl('weak'))).not.toBeNull();
    expect(validator(new FormControl('Strong@123'))).toBeNull();
  });

  it('validates Indian 10-digit phone numbers', () => {
    const validator = indianPhoneValidator();
    expect(validator(new FormControl('1234567890'))).not.toBeNull();
    expect(validator(new FormControl('9876543210'))).toBeNull();
  });

  it('validates letters and spaces only', () => {
    const validator = lettersAndSpacesValidator();
    expect(validator(new FormControl('John123'))).not.toBeNull();
    expect(validator(new FormControl('Priya Sharma'))).toBeNull();
  });
});
