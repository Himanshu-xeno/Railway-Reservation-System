import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-customer-profile',
  standalone: true,
  imports: [RouterLink, LoadingSpinnerComponent, StatusBadgeComponent],
  templateUrl: './customer-profile.component.html',
  styleUrl: './customer-profile.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CustomerProfileComponent implements OnInit {
  protected readonly authService = inject(AuthService);
  protected readonly refreshing = signal<boolean>(false);

  ngOnInit(): void {
    if (!this.authService.currentUser()) {
      this.refreshing.set(true);
      this.authService.fetchCurrentUser().subscribe({
        next: () => this.refreshing.set(false),
        error: () => this.refreshing.set(false)
      });
    }
  }
}
