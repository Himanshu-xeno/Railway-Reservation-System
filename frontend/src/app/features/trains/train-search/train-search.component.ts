import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiErrorResponse, TrainResponseDto } from '../../../core/models';
import { TrainApiService } from '../../../core/services/train-api.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { ErrorStateComponent } from '../../../shared/components/error-state/error-state.component';
import { FormFieldComponent } from '../../../shared/components/form-field/form-field.component';
import { SkeletonLoaderComponent } from '../../../shared/components/skeleton-loader/skeleton-loader.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';

function differentStationsValidator(group: AbstractControl): ValidationErrors | null {
  const source = String(group.get('source')?.value ?? '').trim().toLowerCase();
  const destination = String(group.get('destination')?.value ?? '').trim().toLowerCase();
  if (source && destination && source === destination) {
    return { sameStation: true };
  }
  return null;
}

@Component({
  selector: 'app-train-search',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    CurrencyPipe,
    DatePipe,
    FormFieldComponent,
    SkeletonLoaderComponent,
    StatusBadgeComponent,
    EmptyStateComponent,
    ErrorStateComponent
  ],
  templateUrl: './train-search.component.html',
  styleUrl: './train-search.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TrainSearchComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly trainApi = inject(TrainApiService);

  protected readonly today = new Date().toISOString().split('T')[0];
  protected readonly loading = signal<boolean>(false);
  protected readonly errorMessage = signal<string>('');
  protected readonly trains = signal<TrainResponseDto[]>([]);
  protected readonly hasSearched = signal<boolean>(false);
  protected readonly onlyAvailable = signal<boolean>(false);
  protected readonly mode = signal<'search' | 'all'>('all');

  protected readonly filteredTrains = computed(() => {
    const list = this.trains();
    if (!this.onlyAvailable()) {
      return list;
    }
    return list.filter((t) => t.status === 'Active' && t.availableSeats > 0);
  });

  protected readonly form = this.fb.nonNullable.group(
    {
      source: ['', [Validators.required, Validators.minLength(2)]],
      destination: ['', [Validators.required, Validators.minLength(2)]],
      journeyDate: [this.today, [Validators.required]]
    },
    { validators: differentStationsValidator }
  );

  ngOnInit(): void {
    this.loadAllTrains();
  }

  onSearch(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { source, destination, journeyDate } = this.form.getRawValue();
    this.mode.set('search');
    this.hasSearched.set(true);
    this.loading.set(true);
    this.errorMessage.set('');

    this.trainApi.searchTrains(source, destination, journeyDate).subscribe({
      next: (results) => {
        this.trains.set(results);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        const apiErr = err.error as ApiErrorResponse | undefined;
        this.errorMessage.set(apiErr?.message ?? 'Failed to search trains.');
      }
    });
  }

  loadAllTrains(): void {
    this.mode.set('all');
    this.loading.set(true);
    this.errorMessage.set('');

    this.trainApi.getAllTrains().subscribe({
      next: (results) => {
        this.trains.set(results);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        const apiErr = err.error as ApiErrorResponse | undefined;
        this.errorMessage.set(apiErr?.message ?? 'Unable to load trains.');
      }
    });
  }

  retryLast(): void {
    if (this.mode() === 'search') {
      this.onSearch();
    } else {
      this.loadAllTrains();
    }
  }

  toggleAvailableOnly(event: Event): void {
    this.onlyAvailable.set((event.target as HTMLInputElement).checked);
  }
}
