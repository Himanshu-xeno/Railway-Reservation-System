import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, OnInit, inject, input, signal } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  ApiErrorResponse,
  BookingResponseDto,
  FareEstimateResponseDto,
  Gender,
  PassengerDto,
  PaymentResponseDto,
  TrainResponseDto
} from '../../../core/models';
import { PaymentApiService } from '../../../core/services/payment-api.service';
import { ReservationApiService } from '../../../core/services/reservation-api.service';
import { ToastService } from '../../../core/services/toast.service';
import { TrainApiService } from '../../../core/services/train-api.service';
import { ErrorStateComponent } from '../../../shared/components/error-state/error-state.component';
import { FormFieldComponent } from '../../../shared/components/form-field/form-field.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { SkeletonLoaderComponent } from '../../../shared/components/skeleton-loader/skeleton-loader.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { lettersAndSpacesValidator } from '../../../shared/validators/custom.validators';

@Component({
  selector: 'app-book-ticket',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    CurrencyPipe,
    DatePipe,
    FormFieldComponent,
    LoadingSpinnerComponent,
    SkeletonLoaderComponent,
    StatusBadgeComponent,
    ErrorStateComponent
  ],
  templateUrl: './book-ticket.component.html',
  styleUrl: './book-ticket.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BookTicketComponent implements OnInit {
  readonly trainId = input.required<string>();

  private readonly fb = inject(FormBuilder);
  private readonly trainApi = inject(TrainApiService);
  private readonly reservationApi = inject(ReservationApiService);
  private readonly paymentApi = inject(PaymentApiService);
  private readonly toast = inject(ToastService);

  protected readonly genders: Gender[] = ['Male', 'Female', 'Other'];
  protected readonly step = signal<'edit' | 'review' | 'confirmed'>('edit');
  protected readonly loadingTrain = signal<boolean>(true);
  protected readonly estimating = signal<boolean>(false);
  protected readonly submitting = signal<boolean>(false);
  protected readonly loadError = signal<string>('');
  protected readonly submitError = signal<string>('');

  protected readonly train = signal<TrainResponseDto | null>(null);
  protected readonly fareEstimate = signal<FareEstimateResponseDto | null>(null);
  protected readonly confirmedBooking = signal<BookingResponseDto | null>(null);
  protected readonly payments = signal<PaymentResponseDto[]>([]);

  private activeIdempotencyKey: string | null = null;
  private activePayloadSignature: string | null = null;

  protected readonly form = this.fb.group({
    passengers: this.fb.array([this.createPassengerGroup()])
  });

  get passengersArray(): FormArray<FormGroup> {
    return this.form.controls.passengers;
  }

  ngOnInit(): void {
    this.loadTrain();
  }

  loadTrain(): void {
    const id = Number(this.trainId());
    if (!Number.isFinite(id) || id <= 0) {
      this.loadError.set('Invalid train ID.');
      this.loadingTrain.set(false);
      return;
    }

    this.loadingTrain.set(true);
    this.loadError.set('');

    this.trainApi.getTrainById(id).subscribe({
      next: (t) => {
        this.train.set(t);
        this.loadingTrain.set(false);
        this.requestFareEstimate();
      },
      error: (err: HttpErrorResponse) => {
        this.loadingTrain.set(false);
        const apiErr = err.error as ApiErrorResponse | undefined;
        this.loadError.set(apiErr?.message ?? 'Unable to load train for booking.');
      }
    });
  }

  addPassenger(): void {
    if (this.passengersArray.length >= 6) {
      return;
    }
    this.passengersArray.push(this.createPassengerGroup());
    this.invalidateIdempotencyKey();
    this.requestFareEstimate();
  }

  removePassenger(index: number): void {
    if (this.passengersArray.length <= 1) {
      return;
    }
    this.passengersArray.removeAt(index);
    this.invalidateIdempotencyKey();
    this.requestFareEstimate();
  }

  requestFareEstimate(): void {
    const t = this.train();
    if (!t) {
      return;
    }

    this.estimating.set(true);
    this.reservationApi
      .estimateFare({
        trainId: t.trainId,
        passengerCount: this.passengersArray.length
      })
      .subscribe({
        next: (estimate) => {
          this.fareEstimate.set(estimate);
          this.estimating.set(false);
        },
        error: () => {
          this.estimating.set(false);
        }
      });
  }

  proceedToReview(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitError.set('');
    this.requestFareEstimate();
    this.step.set('review');
  }

  backToEdit(): void {
    this.submitError.set('');
    this.step.set('edit');
  }

  confirmBooking(): void {
    const t = this.train();
    if (!t || this.submitting()) {
      return;
    }

    const passengers: PassengerDto[] = this.passengersArray.getRawValue().map((p) => ({
      passengerName: String(p['passengerName'] ?? '').trim(),
      age: Number(p['age']),
      gender: p['gender'] as Gender
    }));

    const payload = { trainId: t.trainId, passengers };
    const signature = JSON.stringify(payload);

    // Reuse the SAME Idempotency-Key when retrying the same pending booking payload
    if (!this.activeIdempotencyKey || this.activePayloadSignature !== signature) {
      this.activeIdempotencyKey = this.generateIdempotencyKey();
      this.activePayloadSignature = signature;
    }

    this.submitting.set(true);
    this.submitError.set('');

    this.reservationApi.bookTicket(payload, this.activeIdempotencyKey).subscribe({
      next: (booking) => {
        this.submitting.set(false);
        this.confirmedBooking.set(booking);
        this.step.set('confirmed');
        this.activeIdempotencyKey = null;
        this.activePayloadSignature = null;
        this.toast.success(`Booking confirmed! PNR: ${booking.pnr}`);
        this.loadPaymentStatus(booking.reservationId);
      },
      error: (err: HttpErrorResponse) => {
        this.submitting.set(false);
        const apiErr = err.error as ApiErrorResponse | undefined;
        this.submitError.set(
          apiErr?.message ?? 'Booking failed. You can safely retry without duplicate charges.'
        );
      }
    });
  }

  private loadPaymentStatus(reservationId: number): void {
    this.paymentApi.getPaymentsByReservationId(reservationId).subscribe({
      next: (records) => this.payments.set(records),
      error: () => {
        // Non-blocking: booking confirmation already succeeded
      }
    });
  }

  private invalidateIdempotencyKey(): void {
    this.activeIdempotencyKey = null;
    this.activePayloadSignature = null;
  }

  private generateIdempotencyKey(): string {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return `railone-${crypto.randomUUID()}`;
    }
    return `railone-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  }

  private createPassengerGroup(): FormGroup {
    return this.fb.nonNullable.group({
      passengerName: ['', [Validators.required, lettersAndSpacesValidator()]],
      age: [null as number | null, [Validators.required, Validators.min(1), Validators.max(120)]],
      gender: ['Male' as Gender, [Validators.required]]
    });
  }
}
