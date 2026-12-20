import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, OnInit, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ApiErrorResponse, SeatAvailabilityResponseDto, TrainResponseDto } from '../../../core/models';
import { TrainApiService } from '../../../core/services/train-api.service';
import { ErrorStateComponent } from '../../../shared/components/error-state/error-state.component';
import { SkeletonLoaderComponent } from '../../../shared/components/skeleton-loader/skeleton-loader.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-train-details',
  standalone: true,
  imports: [RouterLink, CurrencyPipe, DatePipe, SkeletonLoaderComponent, StatusBadgeComponent, ErrorStateComponent],
  templateUrl: './train-details.component.html',
  styleUrl: './train-details.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TrainDetailsComponent implements OnInit {
  readonly id = input.required<string>();
  private readonly trainApi = inject(TrainApiService);

  protected readonly train = signal<TrainResponseDto | null>(null);
  protected readonly availability = signal<SeatAvailabilityResponseDto | null>(null);
  protected readonly loading = signal<boolean>(true);
  protected readonly refreshing = signal<boolean>(false);
  protected readonly errorMessage = signal<string>('');

  ngOnInit(): void {
    this.loadDetails();
  }

  loadDetails(): void {
    const trainId = Number(this.id());
    if (!Number.isFinite(trainId) || trainId <= 0) {
      this.errorMessage.set('Invalid train ID.');
      this.loading.set(false);
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');

    forkJoin({
      train: this.trainApi.getTrainById(trainId),
      availability: this.trainApi.checkAvailability(trainId)
    }).subscribe({
      next: ({ train, availability }) => {
        this.train.set(train);
        this.availability.set(availability);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        const apiErr = err.error as ApiErrorResponse | undefined;
        this.errorMessage.set(apiErr?.message ?? 'Unable to load train details.');
      }
    });
  }

  refreshAvailability(): void {
    const trainId = Number(this.id());
    if (!Number.isFinite(trainId) || trainId <= 0) {
      return;
    }
    this.refreshing.set(true);
    this.trainApi.checkAvailability(trainId).subscribe({
      next: (avail) => {
        this.availability.set(avail);
        this.refreshing.set(false);
      },
      error: () => {
        this.refreshing.set(false);
      }
    });
  }
}
