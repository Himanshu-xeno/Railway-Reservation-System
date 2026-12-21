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

  downloadTicket(): void {
    const res = this.reservation();
    if (!res) {
      return;
    }
    const t = this.train();
    const passengerRows = res.passengers
      .map(
        (p, idx) => `
        <tr>
          <td>${idx + 1}</td>
          <td>${p.passengerName}</td>
          <td>${p.age}</td>
          <td>${p.gender}</td>
          <td>Not Assigned</td>
        </tr>`
      )
      .join('');

    const ticketHtml = `
      <!doctype html>
      <html>
      <head>
        <meta charset="utf-8" />
        <title>RailOne E-Ticket - PNR ${res.pnr}</title>
        <style>
          body { font-family: 'Segoe UI', Arial, sans-serif; margin: 24px; color: #1f242d; background: #fff; }
          .ticket { max-width: 760px; margin: 0 auto; border: 2px solid #b91c1c; border-radius: 12px; overflow: hidden; }
          .ticket-header { background: linear-gradient(135deg, #b91c1c, #7f1d1d); color: #fff; padding: 18px 24px; display: flex; justify-content: space-between; align-items: center; }
          .ticket-header h1 { margin: 0; font-size: 20px; letter-spacing: 0.5px; }
          .pnr-box { text-align: right; }
          .pnr-box small { display: block; opacity: 0.85; font-size: 11px; text-transform: uppercase; }
          .pnr-box strong { font-size: 18px; letter-spacing: 1px; color: #fde68a; }
          .ticket-body { padding: 20px 24px; }
          .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 14px; margin-bottom: 18px; padding-bottom: 14px; border-bottom: 1px dashed #d1d5db; }
          .field small { display: block; color: #6b7280; font-size: 11px; text-transform: uppercase; }
          .field strong { font-size: 14px; }
          table { width: 100%; border-collapse: collapse; margin-top: 8px; }
          th, td { border: 1px solid #e5e7eb; padding: 8px 10px; text-align: left; font-size: 13px; }
          th { background: #faf7f2; color: #991b1b; }
          .ticket-footer { background: #faf7f2; padding: 12px 24px; font-size: 12px; color: #5b6472; display: flex; justify-content: space-between; border-top: 1px solid #e5ddd0; }
        </style>
      </head>
      <body>
        <div class="ticket">
          <div class="ticket-header">
            <div>
              <h1>RailOne • Electronic Reservation Slip</h1>
              <small>Indian Railways-Inspired Booking Portal</small>
            </div>
            <div class="pnr-box">
              <small>PNR Number</small>
              <strong>${res.pnr}</strong>
            </div>
          </div>
          <div class="ticket-body">
            <div class="grid">
              <div class="field"><small>Train</small><strong>${t ? `${t.trainName} (#${t.trainId})` : `Train #${res.trainId}`}</strong></div>
              <div class="field"><small>Status</small><strong>${res.bookingStatus}</strong></div>
              <div class="field"><small>Route</small><strong>${t ? `${t.source} &rarr; ${t.destination}` : 'Scheduled Route'}</strong></div>
              <div class="field"><small>Journey Date</small><strong>${new Date(res.journeyDate).toDateString()}</strong></div>
              <div class="field"><small>Schedule</small><strong>${t ? `${t.departureTime} - ${t.arrivalTime}` : 'As per timetable'}</strong></div>
              <div class="field"><small>Total Fare</small><strong>INR ${res.totalFare.toFixed(2)}</strong></div>
            </div>
            <strong>Passenger Details</strong>
            <table>
              <thead>
                <tr><th>#</th><th>Name</th><th>Age</th><th>Gender</th><th>Seat / Status</th></tr>
              </thead>
              <tbody>${passengerRows}</tbody>
            </table>
          </div>
          <div class="ticket-footer">
            <span>Reservation #${res.reservationId}</span>
            <span>Booked on ${new Date(res.bookingDate).toLocaleString()}</span>
          </div>
        </div>
        <script>window.onload = function() { window.print(); };</script>
      </body>
      </html>
    `;

    const printWindow = window.open('', '_blank', 'width=840,height=680');
    if (printWindow) {
      printWindow.document.open();
      printWindow.document.write(ticketHtml);
      printWindow.document.close();
    } else {
      this.toast.error('Please allow pop-ups to download or print your ticket.');
    }
  }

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
