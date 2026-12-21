import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { SidebarComponent, SidebarNavItem } from '../../shared/components/sidebar/sidebar.component';

@Component({
  selector: 'app-customer-layout',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, SidebarComponent],
  templateUrl: './customer-layout.component.html',
  styleUrl: './customer-layout.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CustomerLayoutComponent {
  protected readonly authService = inject(AuthService);
  protected readonly sidebarOpen = signal<boolean>(false);

  protected readonly navItems: SidebarNavItem[] = [
    { label: 'Dashboard', route: '/customer/dashboard' },
    { label: 'Search Trains', route: '/customer/search' },
    { label: 'My Reservations', route: '/customer/reservations' },
    { label: 'PNR Status', route: '/customer/pnr' },
    { label: 'Profile', route: '/customer/profile' }
  ];

  toggleSidebar(): void {
    this.sidebarOpen.update((v) => !v);
  }

  closeSidebar(): void {
    this.sidebarOpen.set(false);
  }

  logout(): void {
    this.authService.logout('/login');
  }
}
