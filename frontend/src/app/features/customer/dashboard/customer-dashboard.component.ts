import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { BookingResponseDto, TrainResponseDto } from '../../../core/models';
import { ReservationApiService } from '../../../core/services/reservation-api.service';
import { TrainApiService } from '../../../core/services/train-api.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { ErrorStateComponent } from '../../../shared/components/error-state/error-state.component';
import { SkeletonLoaderComponent } from '../../../shared/components/skeleton-loader/skeleton-loader.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-customer-dashboard',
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
  templateUrl: './customer-dashboard.component.html',
  styleUrl: './customer-dashboard.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CustomerDashboardComponent implements OnInit {
  protected readonly authService = inject(AuthService);
  private readonly trainApi = inject(TrainApiService);
  private readonly reservationApi = inject(ReservationApiService);

  protected readonly trains = signal<TrainResponseDto[]>([]);
  protected readonly reservations = signal<BookingResponseDto[]>([]);
  protected readonly loadingTrains = signal<boolean>(true);
  protected readonly loadingReservations = signal<boolean>(true);
  protected readonly trainError = signal<string>('');
  protected readonly reservationError = signal<string>('');

  protected readonly activeTrains = computed(() =>
    this.trains().filter((t) => t.status === 'Active').slice(0, 4)
  );
  protected readonly recentReservations = computed(() => this.reservations().slice(0, 4));

  ngOnInit(): void {
    this.loadTrains();
    this.loadReservations();
  }

  loadTrains(): void {
    this.loadingTrains.set(true);
    this.trainError.set('');
    this.trainApi.getAllTrains().subscribe({
      next: (data) => {
        this.trains.set(data);
        this.loadingTrains.set(false);
      },
      error: () => {
        this.trainError.set('Unable to load trains right now.');
        this.loadingTrains.set(false);
      }
    });
  }

  loadReservations(): void {
    this.loadingReservations.set(true);
    this.reservationError.set('');
    this.reservationApi.getHistory().subscribe({
      next: (data) => {
        this.reservations.set(data);
        this.loadingReservations.set(false);
      },
      error: () => {
        this.reservationError.set('Unable to load your reservations.');
        this.loadingReservations.set(false);
      }
    });
  }
}
