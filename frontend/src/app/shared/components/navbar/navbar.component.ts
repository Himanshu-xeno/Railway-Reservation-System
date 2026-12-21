import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ThemeToggleComponent } from '../theme-toggle/theme-toggle.component';
import { BrandLogoComponent } from '../brand-logo/brand-logo.component';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, ThemeToggleComponent, BrandLogoComponent],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class NavbarComponent {
  readonly homeLink = input<string>('/');
  readonly portalLabel = input<string>('');
  readonly userName = input<string>('');
  readonly userRole = input<string>('');
  readonly showMenuToggle = input<boolean>(false);
  readonly showAuthActions = input<boolean>(true);
  readonly menuToggle = output<void>();
  readonly logout = output<void>();
}
