import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  ApiErrorResponse,
  CreateTrainRequestDto,
  TrainResponseDto,
  TrainStatus,
  UpdateTrainRequestDto
} from '../../../core/models';
import { ConfirmDialogService } from '../../../core/services/confirm-dialog.service';
import { ToastService } from '../../../core/services/toast.service';
import { TrainApiService } from '../../../core/services/train-api.service';
import { getEffectiveTrainStatus } from '../../../core/utils/train.utils';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { ErrorStateComponent } from '../../../shared/components/error-state/error-state.component';
import { FormFieldComponent } from '../../../shared/components/form-field/form-field.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { SkeletonLoaderComponent } from '../../../shared/components/skeleton-loader/skeleton-loader.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { lettersAndSpacesValidator } from '../../../shared/validators/custom.validators';

@Component({
  selector: 'app-admin-trains',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    CurrencyPipe,
    DatePipe,
    FormFieldComponent,
    LoadingSpinnerComponent,
    SkeletonLoaderComponent,
    StatusBadgeComponent,
    EmptyStateComponent,
    ErrorStateComponent
  ],
  templateUrl: './admin-trains.component.html',
  styleUrl: './admin-trains.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdminTrainsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly trainApi = inject(TrainApiService);
  private readonly confirmDialog = inject(ConfirmDialogService);
  private readonly toast = inject(ToastService);

  protected readonly today = new Date().toISOString().split('T')[0];
  protected readonly loading = signal<boolean>(true);
  protected readonly saving = signal<boolean>(false);
  protected readonly errorMessage = signal<string>('');
  protected readonly formError = signal<string>('');
  protected readonly trains = signal<TrainResponseDto[]>([]);
  protected readonly showForm = signal<boolean>(false);
  protected readonly editingTrainId = signal<number | null>(null);

  protected readonly filterTrainId = signal<string>('');
  protected readonly filterSource = signal<string>('');
  protected readonly filterDestination = signal<string>('');
  protected readonly getEffectiveStatus = getEffectiveTrainStatus;

  protected readonly filteredTrains = computed(() => {
    const idQuery = this.filterTrainId().trim();
    const srcQuery = this.filterSource().trim().toLowerCase();
    const dstQuery = this.filterDestination().trim().toLowerCase();

    return this.trains().filter((t) => {
      if (idQuery && !String(t.trainId).includes(idQuery)) {
        return false;
      }
      if (srcQuery && !t.source.toLowerCase().includes(srcQuery)) {
        return false;
      }
      if (dstQuery && !t.destination.toLowerCase().includes(dstQuery)) {
        return false;
      }
      return true;
    });
  });

  showAllTrains(): void {
    this.filterTrainId.set('');
    this.filterSource.set('');
    this.filterDestination.set('');
    this.loadTrains();
  }

  protected readonly form = this.fb.nonNullable.group({
    trainName: ['', [Validators.required, Validators.pattern(/^[A-Za-z0-9\s]{2,100}$/)]],
    source: ['', [Validators.required, lettersAndSpacesValidator()]],
    destination: ['', [Validators.required, lettersAndSpacesValidator()]],
    journeyDate: [this.today, [Validators.required]],
    departureTime: ['06:00', [Validators.required]],
    arrivalTime: ['14:00', [Validators.required]],
    totalSeats: [300, [Validators.required, Validators.min(1), Validators.max(10000)]],
    availableSeats: [300, [Validators.required, Validators.min(0), Validators.max(10000)]],
    fare: [1500, [Validators.required, Validators.min(0.01), Validators.max(100000)]],
    status: ['Active' as TrainStatus, [Validators.required]]
  });

  ngOnInit(): void {
    this.loadTrains();
  }

  loadTrains(): void {
    this.loading.set(true);
    this.errorMessage.set('');
    this.trainApi.getAllTrains().subscribe({
      next: (data) => {
        this.trains.set(data);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        const apiErr = err.error as ApiErrorResponse | undefined;
        this.errorMessage.set(apiErr?.message ?? 'Unable to load trains.');
      }
    });
  }

  openCreateForm(): void {
    this.editingTrainId.set(null);
    this.formError.set('');
    this.form.reset({
      trainName: '',
      source: '',
      destination: '',
      journeyDate: this.today,
      departureTime: '06:00',
      arrivalTime: '14:00',
      totalSeats: 300,
      availableSeats: 300,
      fare: 1500,
      status: 'Active'
    });
    this.showForm.set(true);
  }

  openEditForm(train: TrainResponseDto): void {
    this.editingTrainId.set(train.trainId);
    this.formError.set('');
    this.form.reset({
      trainName: train.trainName,
      source: train.source,
      destination: train.destination,
      journeyDate: train.journeyDate.split('T')[0],
      departureTime: train.departureTime.slice(0, 5),
      arrivalTime: train.arrivalTime.slice(0, 5),
      totalSeats: train.totalSeats,
      availableSeats: train.availableSeats,
      fare: train.fare,
      status: train.status
    });
    this.showForm.set(true);
  }

  closeForm(): void {
    this.showForm.set(false);
    this.editingTrainId.set(null);
    this.formError.set('');
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    const depTime = this.ensureSeconds(raw.departureTime);
    const arrTime = this.ensureSeconds(raw.arrivalTime);
    const editId = this.editingTrainId();

    this.saving.set(true);
    this.formError.set('');

    if (editId === null) {
      const payload: CreateTrainRequestDto = {
        trainName: raw.trainName.trim(),
        source: raw.source.trim(),
        destination: raw.destination.trim(),
        journeyDate: raw.journeyDate,
        departureTime: depTime,
        arrivalTime: arrTime,
        totalSeats: Number(raw.totalSeats),
        fare: Number(raw.fare)
      };

      this.trainApi.createTrain(payload).subscribe({
        next: (created) => {
          this.saving.set(false);
          this.toast.success(`Train "${created.trainName}" created.`);
          this.closeForm();
          this.loadTrains();
        },
        error: (err: HttpErrorResponse) => {
          this.saving.set(false);
          const apiErr = err.error as ApiErrorResponse | undefined;
          this.formError.set(apiErr?.message ?? 'Failed to create train.');
        }
      });
    } else {
      const payload: UpdateTrainRequestDto = {
        trainName: raw.trainName.trim(),
        source: raw.source.trim(),
        destination: raw.destination.trim(),
        journeyDate: raw.journeyDate,
        departureTime: depTime,
        arrivalTime: arrTime,
        totalSeats: Number(raw.totalSeats),
        availableSeats: Number(raw.availableSeats),
        fare: Number(raw.fare),
        status: raw.status
      };

      this.trainApi.updateTrain(editId, payload).subscribe({
        next: (updated) => {
          this.saving.set(false);
          this.toast.success(`Train "${updated.trainName}" updated.`);
          this.closeForm();
          this.loadTrains();
        },
        error: (err: HttpErrorResponse) => {
          this.saving.set(false);
          const apiErr = err.error as ApiErrorResponse | undefined;
          this.formError.set(apiErr?.message ?? 'Failed to update train.');
        }
      });
    }
  }

  async deactivateTrain(train: TrainResponseDto): Promise<void> {
    const confirmed = await this.confirmDialog.confirm({
      title: 'Deactivate Train?',
      message: `Soft-deactivate "${train.trainName}" (#${train.trainId})? It will be marked Inactive and blocked from new searches and bookings.`,
      confirmText: 'Deactivate',
      cancelText: 'Cancel',
      danger: true
    });

    if (!confirmed) {
      return;
    }

    this.trainApi.deactivateTrain(train.trainId).subscribe({
      next: () => {
        this.toast.success(`Train "${train.trainName}" deactivated.`);
        this.loadTrains();
      },
      error: (err: HttpErrorResponse) => {
        const apiErr = err.error as ApiErrorResponse | undefined;
        this.toast.error(apiErr?.message ?? 'Unable to deactivate train.');
      }
    });
  }

  private ensureSeconds(time: string): string {
    return time.length === 5 ? `${time}:00` : time;
  }
}
