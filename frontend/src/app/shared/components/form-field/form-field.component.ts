import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { AbstractControl } from '@angular/forms';

@Component({
  selector: 'app-form-field',
  standalone: true,
  templateUrl: './form-field.component.html',
  styleUrl: './form-field.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FormFieldComponent {
  readonly label = input.required<string>();
  readonly fieldId = input<string>('');
  readonly required = input<boolean>(false);
  readonly hint = input<string>('');
  readonly control = input<AbstractControl | null>(null);
  readonly customError = input<string>('');

  protected get errorMessage(): string {
    if (this.customError()) {
      return this.customError();
    }
    const ctrl = this.control();
    if (!ctrl || !ctrl.invalid || (!ctrl.touched && !ctrl.dirty)) {
      return '';
    }
    const errors = ctrl.errors;
    if (!errors) {
      return '';
    }
    if (errors['required']) {
      return `${this.label()} is required.`;
    }
    if (errors['email']) {
      return 'Please enter a valid email address.';
    }
    if (errors['minlength']) {
      return `${this.label()} must be at least ${errors['minlength'].requiredLength} characters.`;
    }
    if (errors['maxlength']) {
      return `${this.label()} cannot exceed ${errors['maxlength'].requiredLength} characters.`;
    }
    if (errors['min']) {
      return `${this.label()} must be at least ${errors['min'].min}.`;
    }
    if (errors['max']) {
      return `${this.label()} cannot exceed ${errors['max'].max}.`;
    }
    if (errors['pattern']) {
      return `${this.label()} format is invalid.`;
    }
    if (typeof errors['custom'] === 'string') {
      return errors['custom'];
    }
    return `Invalid ${this.label().toLowerCase()}.`;
  }
}
