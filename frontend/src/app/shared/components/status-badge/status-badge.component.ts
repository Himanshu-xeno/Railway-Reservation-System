import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  templateUrl: './status-badge.component.html',
  styleUrl: './status-badge.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class StatusBadgeComponent {
  readonly status = input.required<string>();

  protected readonly tone = computed(() => {
    const val = this.status().toLowerCase();
    if (val === 'active' || val === 'confirmed' || val === 'success') {
      return 'success';
    }
    if (val === 'pending') {
      return 'warning';
    }
    if (val === 'inactive' || val === 'cancelled' || val === 'failed') {
      return 'danger';
    }
    if (val === 'refunded' || val === 'refund') {
      return 'info';
    }
    return 'neutral';
  });
}
