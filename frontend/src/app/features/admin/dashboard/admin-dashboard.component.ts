import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { AuthService } from '../../../core/auth/auth.service';
import { BookingResponseDto, TrainResponseDto } from '../../../core/models';
import { ReservationApiService } from '../../../core/services/reservation-api.service';
import { TrainApiService } from '../../../core/services/train-api.service';
import { ErrorStateComponent } from '../../../shared/components/error-state/error-state.component';
import { SkeletonLoaderComponent } from '../../../shared/components/skeleton-loader/skeleton-loader.component';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [RouterLink, SkeletonLoaderComponent, ErrorStateComponent],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdminDashboardComponent implements OnInit {
  protected readonly authService = inject(AuthService);
  private readonly trainApi = inject(TrainApiService);
  private readonly reservationApi = inject(ReservationApiService);

  protected readonly loading = signal<boolean>(true);
  protected readonly errorMessage = signal<string>('');
  protected readonly trains = signal<TrainResponseDto[]>([]);
  protected readonly reservations = signal<BookingResponseDto[]>([]);

  protected readonly activeTrainsCount = computed(
    () => this.trains().filter((t) => t.status === 'Active').length
  );
  protected readonly inactiveTrainsCount = computed(
    () => this.trains().filter((t) => t.status === 'Inactive').length
  );
  protected readonly confirmedBookingsCount = computed(
    () => this.reservations().filter((r) => r.bookingStatus === 'Confirmed').length
  );

  ngOnInit(): void {
    this.loadOverview();
  }

  loadOverview(): void {
    this.loading.set(true);
    this.errorMessage.set('');

    forkJoin({
      trains: this.trainApi.getAllTrains(),
      reservations: this.reservationApi.getAllReservations()
    }).subscribe({
      next: ({ trains, reservations }) => {
        this.trains.set(trains);
        this.reservations.set(reservations);
        this.loading.set(false);
      },
      error: () => {
        this.errorMessage.set('Unable to load operations overview.');
        this.loading.set(false);
      }
    });
  }
}
