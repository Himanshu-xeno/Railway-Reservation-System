import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { ApiErrorResponse, BookingResponseDto, BookingStatus } from '../../../core/models';
import { ReservationApiService } from '../../../core/services/reservation-api.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { ErrorStateComponent } from '../../../shared/components/error-state/error-state.component';
import { SkeletonLoaderComponent } from '../../../shared/components/skeleton-loader/skeleton-loader.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-admin-reservations',
  standalone: true,
  imports: [
    CurrencyPipe,
    DatePipe,
    SkeletonLoaderComponent,
    StatusBadgeComponent,
    EmptyStateComponent,
    ErrorStateComponent
  ],
  templateUrl: './admin-reservations.component.html',
  styleUrl: './admin-reservations.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdminReservationsComponent implements OnInit {
  private readonly reservationApi = inject(ReservationApiService);

  protected readonly loading = signal<boolean>(true);
  protected readonly errorMessage = signal<string>('');
  protected readonly reservations = signal<BookingResponseDto[]>([]);
  protected readonly statusFilter = signal<'All' | BookingStatus>('All');
  protected readonly selectedBooking = signal<BookingResponseDto | null>(null);

  protected readonly filteredReservations = computed(() => {
    const filter = this.statusFilter();
    const list = this.reservations();
    return filter === 'All' ? list : list.filter((r) => r.bookingStatus === filter);
  });

  ngOnInit(): void {
    this.loadReservations();
  }

  loadReservations(): void {
    this.loading.set(true);
    this.errorMessage.set('');
    this.reservationApi.getAllReservations().subscribe({
      next: (data) => {
        this.reservations.set(data);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        const apiErr = err.error as ApiErrorResponse | undefined;
        this.errorMessage.set(apiErr?.message ?? 'Unable to load reservations.');
      }
    });
  }

  setFilter(status: 'All' | BookingStatus): void {
    this.statusFilter.set(status);
  }

  selectBooking(booking: BookingResponseDto): void {
    this.selectedBooking.set(
      this.selectedBooking()?.reservationId === booking.reservationId ? null : booking
    );
  }
}
