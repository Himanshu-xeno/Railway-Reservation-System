import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { ApiErrorResponse } from '../../../core/models';
import { ToastService } from '../../../core/services/toast.service';
import { FormFieldComponent } from '../../../shared/components/form-field/form-field.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { PasswordFieldComponent } from '../../../shared/components/password-field/password-field.component';
import {
  indianPhoneValidator,
  lettersAndSpacesValidator,
  strongPasswordValidator
} from '../../../shared/validators/custom.validators';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    FormFieldComponent,
    PasswordFieldComponent,
    LoadingSpinnerComponent
  ],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  protected readonly loading = signal<boolean>(false);
  protected readonly errorMessage = signal<string>('');

  protected readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, lettersAndSpacesValidator()]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
    phone: ['', [Validators.required, indianPhoneValidator()]],
    password: ['', [Validators.required, strongPasswordValidator()]]
  });

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');

    const raw = this.form.getRawValue();
    this.authService
      .register({
        name: raw.name.trim(),
        email: raw.email.trim(),
        phone: raw.phone.trim(),
        password: raw.password
      })
      .subscribe({
        next: (res) => {
          this.loading.set(false);
          this.toast.success(res.message || 'Account created! Please sign in.');
          void this.router.navigate(['/login']);
        },
        error: (err: HttpErrorResponse) => {
          this.loading.set(false);
          const apiError = err.error as ApiErrorResponse | undefined;
          this.errorMessage.set(apiError?.message ?? 'Registration failed. Please check your details.');
        }
      });
  }
}
