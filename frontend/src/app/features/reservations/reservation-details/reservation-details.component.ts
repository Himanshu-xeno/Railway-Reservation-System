import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import {
  ApiErrorResponse,
  BookingResponseDto,
  CancelReservationResponseDto,
  PaymentResponseDto,
  TrainResponseDto
} from '../../../core/models';
import { ConfirmDialogService } from '../../../core/services/confirm-dialog.service';
import { PaymentApiService } from '../../../core/services/payment-api.service';
import { ReservationApiService } from '../../../core/services/reservation-api.service';
import { ToastService } from '../../../core/services/toast.service';
import { TrainApiService } from '../../../core/services/train-api.service';
import { ErrorStateComponent } from '../../../shared/components/error-state/error-state.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { SkeletonLoaderComponent } from '../../../shared/components/skeleton-loader/skeleton-loader.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-reservation-details',
  standalone: true,
  imports: [
    RouterLink,
    CurrencyPipe,
    DatePipe,
    SkeletonLoaderComponent,
    LoadingSpinnerComponent,
    StatusBadgeComponent,
    ErrorStateComponent
  ],
  templateUrl: './reservation-details.component.html',
  styleUrl: './reservation-details.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ReservationDetailsComponent implements OnInit {
  readonly id = input.required<string>();

  private readonly authService = inject(AuthService);
  private readonly reservationApi = inject(ReservationApiService);
  private readonly trainApi = inject(TrainApiService);
  private readonly paymentApi = inject(PaymentApiService);
  private readonly confirmDialog = inject(ConfirmDialogService);
  private readonly toast = inject(ToastService);

  protected readonly loading = signal<boolean>(true);
  protected readonly cancelling = signal<boolean>(false);
  protected readonly errorMessage = signal<string>('');
  protected readonly reservation = signal<BookingResponseDto | null>(null);
  protected readonly train = signal<TrainResponseDto | null>(null);
  protected readonly payments = signal<PaymentResponseDto[]>([]);
  protected readonly cancellationResult = signal<CancelReservationResponseDto | null>(null);

  protected readonly canCancel = computed(() => {
    const res = this.reservation();
    const user = this.authService.currentUser();
    if (!res || !user) {
      return false;
    }
    if (res.bookingStatus !== 'Confirmed' || res.userId !== user.userId) {
      return false;
    }
    const journeyDay = new Date(res.journeyDate);
    const today = new Date();
    journeyDay.setUTCHours(0, 0, 0, 0);
    today.setUTCHours(0, 0, 0, 0);
    return journeyDay.getTime() > today.getTime();
  });

  ngOnInit(): void {
    this.loadDetails();
  }

  loadDetails(): void {
    const reservationId = Number(this.id());
    if (!Number.isFinite(reservationId) || reservationId <= 0) {
      this.errorMessage.set('Invalid reservation ID.');
      this.loading.set(false);
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');

    this.reservationApi.getById(reservationId).subscribe({
      next: (booking) => {
        this.reservation.set(booking);
        this.loading.set(false);
        this.loadRelatedData(booking);
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        const apiErr = err.error as ApiErrorResponse | undefined;
        this.errorMessage.set(apiErr?.message ?? 'Unable to load reservation details.');
      }
    });
  }

  async cancelBooking(): Promise<void> {
    const res = this.reservation();
    if (!res || this.cancelling()) {
      return;
    }

    const confirmed = await this.confirmDialog.confirm({
      title: 'Cancel Reservation?',
      message: `Cancel booking ${res.pnr}? Eligible cancellations receive a 90% refund (10% cancellation charge).`,
      confirmText: 'Yes, Cancel Booking',
      cancelText: 'Keep Booking',
      danger: true
    });

    if (!confirmed) {
      return;
    }

    this.cancelling.set(true);
    this.reservationApi.cancelReservation(res.reservationId).subscribe({
      next: (result) => {
        this.cancelling.set(false);
        this.cancellationResult.set(result);
        this.toast.success(result.message || 'Reservation cancelled.');
        this.loadDetails();
      },
      error: (err: HttpErrorResponse) => {
        this.cancelling.set(false);
        const apiErr = err.error as ApiErrorResponse | undefined;
        this.toast.error(apiErr?.message ?? 'Unable to cancel reservation.');
      }
    });
  }

  private loadRelatedData(booking: BookingResponseDto): void {
    this.trainApi.getTrainById(booking.trainId).subscribe({
      next: (t) => this.train.set(t),
      error: () => {}
    });

    // Only fetch payment records after backend confirms reservation ownership/access
    this.paymentApi.getPaymentsByReservationId(booking.reservationId).subscribe({
      next: (list) => this.payments.set(list),
      error: () => {}
    });
  }
}
