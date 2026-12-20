import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast-notification',
  standalone: true,
  templateUrl: './toast-notification.component.html',
  styleUrl: './toast-notification.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ToastNotificationComponent {
  protected readonly toastService = inject(ToastService);
}
