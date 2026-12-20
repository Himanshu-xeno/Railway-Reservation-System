import { Injectable, signal } from '@angular/core';

export interface ConfirmDialogOptions {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  danger?: boolean;
}

interface ActiveConfirmState extends ConfirmDialogOptions {
  resolve: (result: boolean) => void;
}

@Injectable({ providedIn: 'root' })
export class ConfirmDialogService {
  readonly state = signal<ActiveConfirmState | null>(null);

  confirm(options: ConfirmDialogOptions): Promise<boolean> {
    return new Promise<boolean>((resolve) => {
      this.state.set({
        confirmText: 'Confirm',
        cancelText: 'Cancel',
        danger: false,
        ...options,
        resolve
      });
    });
  }

  accept(): void {
    const current = this.state();
    if (current) {
      this.state.set(null);
      current.resolve(true);
    }
  }

  cancel(): void {
    const current = this.state();
    if (current) {
      this.state.set(null);
      current.resolve(false);
    }
  }
}
