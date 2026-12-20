import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiErrorResponse, BookingResponseDto, BookingStatus } from '../../../core/models';
import { ReservationApiService } from '../../../core/services/reservation-api.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { ErrorStateComponent } from '../../../shared/components/error-state/error-state.component';
import { SkeletonLoaderComponent } from '../../../shared/components/skeleton-loader/skeleton-loader.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-reservation-list',
  standalone: true,
  imports: [
    RouterLink,
    CurrencyPipe,
    DatePipe,
    SkeletonLoaderComponent,
    StatusBadgeComponent,
    EmptyStateComponent,
    ErrorStateComponent
  ],
  templateUrl: './reservation-list.component.html',
  styleUrl: './reservation-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ReservationListComponent implements OnInit {
  private readonly reservationApi = inject(ReservationApiService);

  protected readonly loading = signal<boolean>(true);
  protected readonly errorMessage = signal<string>('');
  protected readonly reservations = signal<BookingResponseDto[]>([]);
  protected readonly statusFilter = signal<'All' | BookingStatus>('All');

  protected readonly filteredReservations = computed(() => {
    const filter = this.statusFilter();
    const list = this.reservations();
    return filter === 'All' ? list : list.filter((r) => r.bookingStatus === filter);
  });

  ngOnInit(): void {
    this.loadHistory();
  }

  loadHistory(): void {
    this.loading.set(true);
    this.errorMessage.set('');
    this.reservationApi.getHistory().subscribe({
      next: (data) => {
        this.reservations.set(data);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        const apiErr = err.error as ApiErrorResponse | undefined;
        this.errorMessage.set(apiErr?.message ?? 'Unable to load reservation history.');
      }
    });
  }

  setFilter(status: 'All' | BookingStatus): void {
    this.statusFilter.set(status);
  }
}
