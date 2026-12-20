import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiErrorResponse, BookingResponseDto } from '../../../core/models';
import { ReservationApiService } from '../../../core/services/reservation-api.service';
import { FormFieldComponent } from '../../../shared/components/form-field/form-field.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-pnr-lookup',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    CurrencyPipe,
    DatePipe,
    FormFieldComponent,
    LoadingSpinnerComponent,
    StatusBadgeComponent
  ],
  templateUrl: './pnr-lookup.component.html',
  styleUrl: './pnr-lookup.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PnrLookupComponent {
  private readonly fb = inject(FormBuilder);
  private readonly reservationApi = inject(ReservationApiService);

  protected readonly loading = signal<boolean>(false);
  protected readonly errorMessage = signal<string>('');
  protected readonly result = signal<BookingResponseDto | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    pnr: ['', [Validators.required, Validators.minLength(4)]]
  });

  onLookup(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');
    this.result.set(null);

    this.reservationApi.getByPnr(this.form.controls.pnr.value).subscribe({
      next: (booking) => {
        this.result.set(booking);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        const apiErr = err.error as ApiErrorResponse | undefined;
        this.errorMessage.set(apiErr?.message ?? 'No reservation found for this PNR.');
      }
    });
  }
}
