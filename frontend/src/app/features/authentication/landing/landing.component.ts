import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';
import { AuthService } from '../../../core/auth/auth.service';
import { TrainApiService } from '../../../core/services/train-api.service';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule],
  templateUrl: './landing.component.html',
  styleUrl: './landing.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class LandingComponent implements OnInit {
  protected readonly authService = inject(AuthService);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly trainApi = inject(TrainApiService);

  readonly today = new Date().toISOString().split('T')[0];
  protected readonly stations = signal<string[]>([]);

  ngOnInit(): void {
    this.trainApi
      .getAllTrains()
      .pipe(catchError(() => of([])))
      .subscribe((trains) => {
        const unique = new Set<string>();
        for (const t of trains) {
          if (t.source) unique.add(t.source.trim());
          if (t.destination) unique.add(t.destination.trim());
        }
        this.stations.set(Array.from(unique).sort((a, b) => a.localeCompare(b)));
      });
  }

  readonly quickSearchForm = this.fb.nonNullable.group({
    source: ['', [Validators.required, Validators.minLength(2)]],
    destination: ['', [Validators.required, Validators.minLength(2)]],
    journeyDate: [this.today, Validators.required]
  });

  onQuickSearch(): void {
    if (this.quickSearchForm.invalid) {
      this.quickSearchForm.markAllAsTouched();
      return;
    }

    const { source, destination, journeyDate } = this.quickSearchForm.getRawValue();
    const targetRoute =
      this.authService.isAuthenticated() && this.authService.userRole() === 'User'
        ? '/customer/search'
        : '/search';

    void this.router.navigate([targetRoute], {
      queryParams: {
        source: source.trim(),
        destination: destination.trim(),
        journeyDate
      }
    });
  }
}
