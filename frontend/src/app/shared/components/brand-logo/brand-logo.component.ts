import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-brand-logo',
  standalone: true,
  template: `
    <svg
      [attr.width]="size()"
      [attr.height]="size()"
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      class="brand-logo-svg"
    >
      <defs>
        <linearGradient id="railoneRedGrad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#DC2626" />
          <stop offset="100%" stop-color="#991B1B" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="10" fill="url(#railoneRedGrad)" />
      <rect x="2" y="2" width="36" height="36" rx="8.5" stroke="#C59B27" stroke-opacity="0.55" stroke-width="1" />
      <!-- Sleek locomotive front silhouette -->
      <path
        d="M13 11C13 9.34315 14.3431 8 16 8H24C25.6569 8 27 9.34315 27 11V24C27 25.6569 25.6569 27 24 27H16C14.3431 27 13 25.6569 13 24V11Z"
        fill="#FAF7F2"
      />
      <!-- Windshield -->
      <rect x="15.5" y="11" width="9" height="5.5" rx="1.5" fill="#991B1B" />
      <!-- Gold heritage stripe -->
      <rect x="13" y="18.5" width="14" height="2" fill="#C59B27" />
      <!-- Twin headlights -->
      <circle cx="16.5" cy="23.5" r="1.4" fill="#C59B27" />
      <circle cx="23.5" cy="23.5" r="1.4" fill="#C59B27" />
      <!-- Railway tracks -->
      <path d="M11 32L15.5 27.5M29 32L24.5 27.5" stroke="#FAF7F2" stroke-width="2" stroke-linecap="round" />
      <path d="M13 30.5H27" stroke="#C59B27" stroke-width="1.5" stroke-linecap="round" />
    </svg>
  `,
  styles: [
    `
      :host {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .brand-logo-svg {
        display: block;
        border-radius: 10px;
        box-shadow: 0 2px 6px rgba(153, 27, 27, 0.25);
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BrandLogoComponent {
  readonly size = input<number>(36);
}
