import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';
import { roleGuard } from './core/guards/role.guard';
import { AdminLayoutComponent } from './layouts/admin-layout/admin-layout.component';
import { CustomerLayoutComponent } from './layouts/customer-layout/customer-layout.component';
import { PublicLayoutComponent } from './layouts/public-layout/public-layout.component';

export const routes: Routes = [
  {
    path: '',
    component: PublicLayoutComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () =>
          import('./features/authentication/landing/landing.component').then(
            (m) => m.LandingComponent
          )
      },
      {
        path: 'search',
        loadComponent: () =>
          import('./features/trains/train-search/train-search.component').then(
            (m) => m.TrainSearchComponent
          )
      },
      {
        path: 'login',
        canActivate: [guestGuard],
        loadComponent: () =>
          import('./features/authentication/login/login.component').then(
            (m) => m.LoginComponent
          )
      },
      {
        path: 'register',
        canActivate: [guestGuard],
        loadComponent: () =>
          import('./features/authentication/register/register.component').then(
            (m) => m.RegisterComponent
          )
      },
      {
        path: 'admin/login',
        canActivate: [guestGuard],
        loadComponent: () =>
          import('./features/authentication/admin-login/admin-login.component').then(
            (m) => m.AdminLoginComponent
          )
      }
    ]
  },
  {
    path: 'customer',
    component: CustomerLayoutComponent,
    canActivate: [authGuard, roleGuard(['User'])],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/customer/dashboard/customer-dashboard.component').then(
            (m) => m.CustomerDashboardComponent
          )
      },
      {
        path: 'search',
        loadComponent: () =>
          import('./features/trains/train-search/train-search.component').then(
            (m) => m.TrainSearchComponent
          )
      },
      {
        path: 'trains/:id',
        loadComponent: () =>
          import('./features/trains/train-details/train-details.component').then(
            (m) => m.TrainDetailsComponent
          )
      },
      {
        path: 'book/:trainId',
        loadComponent: () =>
          import('./features/reservations/book-ticket/book-ticket.component').then(
            (m) => m.BookTicketComponent
          )
      },
      {
        path: 'reservations',
        loadComponent: () =>
          import('./features/reservations/reservation-list/reservation-list.component').then(
            (m) => m.ReservationListComponent
          )
      },
      {
        path: 'reservations/:id',
        loadComponent: () =>
          import('./features/reservations/reservation-details/reservation-details.component').then(
            (m) => m.ReservationDetailsComponent
          )
      },
      {
        path: 'pnr',
        loadComponent: () =>
          import('./features/reservations/pnr-lookup/pnr-lookup.component').then(
            (m) => m.PnrLookupComponent
          )
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('./features/customer/profile/customer-profile.component').then(
            (m) => m.CustomerProfileComponent
          )
      }
    ]
  },
  {
    path: 'admin',
    component: AdminLayoutComponent,
    canActivate: [authGuard, roleGuard(['Admin'])],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/admin/dashboard/admin-dashboard.component').then(
            (m) => m.AdminDashboardComponent
          )
      },
      {
        path: 'trains',
        loadComponent: () =>
          import('./features/admin/trains/admin-trains.component').then(
            (m) => m.AdminTrainsComponent
          )
      },
      {
        path: 'reservations',
        loadComponent: () =>
          import('./features/admin/reservations/admin-reservations.component').then(
            (m) => m.AdminReservationsComponent
          )
      }
    ]
  },
  {
    path: 'forbidden',
    loadComponent: () =>
      import('./features/authentication/forbidden/forbidden.component').then(
        (m) => m.ForbiddenComponent
      )
  },
  {
    path: '**',
    loadComponent: () =>
      import('./features/authentication/not-found/not-found.component').then(
        (m) => m.NotFoundComponent
      )
  }
];
