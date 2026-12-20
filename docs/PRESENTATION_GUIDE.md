# RailOne – Angular 18 Presentation Guide

A beginner-friendly walkthrough of Angular concepts using real code from the RailOne frontend.

---

## 1. Interpolation `{{ }}`
- **File**: `frontend/src/app/features/customer/dashboard/customer-dashboard.component.html`
- **Snippet**:
  ```html
  <h1>Welcome, {{ authService.currentUser()?.name || 'Passenger' }}</h1>
  ```
- **Explanation**: Double curly braces evaluate a TypeScript expression and render the text inside HTML.
- **On Screen**: Displays the signed-in passenger's name (or "Passenger" as a fallback).
- **How to Demo**: Sign in as a customer and open `/customer/dashboard`.

## 2. Property Binding `[ ]`
- **File**: `frontend/src/app/shared/components/status-badge/status-badge.component.html`
- **Snippet**:
  ```html
  <span class="badge" [class]="'badge-' + tone()">
    {{ status() }}
  </span>
  ```
- **Explanation**: Square brackets bind a DOM property or component input to a dynamic expression.
- **On Screen**: Applies green (`badge-success`), yellow (`badge-warning`), or red (`badge-danger`) styling based on status.
- **How to Demo**: View any train or reservation list showing `Active`, `Confirmed`, or `Cancelled` badges.

## 3. Event Binding `( )`
- **File**: `frontend/src/app/shared/components/theme-toggle/theme-toggle.component.html`
- **Snippet**:
  ```html
  <button type="button" class="theme-toggle-btn" (click)="toggleTheme()">
  ```
- **Explanation**: Parentheses listen for DOM events like `click` or `submit` and call a component method.
- **On Screen**: Clicking the button switches the entire app between Light and Dark themes.
- **How to Demo**: Click the Sun/Moon toggle in the top-right navbar.

## 4. Two-Way / Form Control Binding (`ControlValueAccessor`)
- **File**: `frontend/src/app/features/authentication/login/login.component.html` & `frontend/src/app/shared/components/password-field/password-field.component.ts`
- **Snippet**:
  ```html
  <app-password-field inputId="customer-password" formControlName="password" />
  ```
- **Explanation**: `PasswordFieldComponent` implements `ControlValueAccessor`, syncing its internal input value with Angular's parent `FormControl` in both directions.
- **On Screen**: Typing in the password box updates the form state while allowing a Show/Hide toggle.
- **How to Demo**: Open `/login`, type a password, and click "Show".

## 5. Reactive Forms
- **File**: `frontend/src/app/features/trains/train-search/train-search.component.ts`
- **Snippet**:
  ```ts
  protected readonly form = this.fb.nonNullable.group(
    {
      source: ['', [Validators.required, Validators.minLength(2)]],
      destination: ['', [Validators.required, Validators.minLength(2)]],
      journeyDate: [this.today, [Validators.required]]
    },
    { validators: differentStationsValidator }
  );
  ```
- **Explanation**: `FormBuilder` defines typed controls, built-in validators, and a cross-field validator (`differentStationsValidator`) in TypeScript.
- **On Screen**: Prevents searching when fields are empty or when Source equals Destination.
- **How to Demo**: On `/customer/search`, enter the same station in Source and Destination.

## 6. Components
- **File**: `frontend/src/app/shared/components/status-badge/status-badge.component.ts`
- **Snippet**:
  ```ts
  @Component({
    selector: 'app-status-badge',
    standalone: true,
    templateUrl: './status-badge.component.html',
    styleUrl: './status-badge.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
  })
  export class StatusBadgeComponent {
    readonly status = input.required<string>();
  }
  ```
- **Explanation**: Standalone components package TypeScript logic, HTML template, and SCSS styles into reusable UI building blocks.
- **On Screen**: Renders consistent status pills across customer and admin pages.
- **How to Demo**: Compare badges on `/customer/reservations` and `/admin/trains`.

## 7. Services
- **File**: `frontend/src/app/core/services/train-api.service.ts`
- **Snippet**:
  ```ts
  @Injectable({ providedIn: 'root' })
  export class TrainApiService {
    private readonly http = inject(HttpClient);
    searchTrains(source: string, destination: string, journeyDate: string) { ... }
  }
  ```
- **Explanation**: Services encapsulate API calls and shared state so components stay focused on UI.
- **On Screen**: Fetches live train schedules from the API Gateway (`/api/trains/search`).
- **How to Demo**: Submit a search on `/customer/search` and inspect the Network tab.

## 8. Dependency Injection (`inject()`)
- **File**: `frontend/src/app/features/authentication/login/login.component.ts`
- **Snippet**:
  ```ts
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  ```
- **Explanation**: Angular's `inject()` function provides singleton services and framework utilities without manual instantiation.
- **On Screen**: `LoginComponent` shares the same `AuthService` instance as the navbar and route guards.
- **How to Demo**: Log in and watch the navbar immediately update with your name and role.

## 9. Routing (Lazy-Loaded)
- **File**: `frontend/src/app/app.routes.ts`
- **Snippet**:
  ```ts
  {
    path: 'search',
    loadComponent: () =>
      import('./features/trains/train-search/train-search.component').then(
        (m) => m.TrainSearchComponent
      )
  }
  ```
- **Explanation**: `loadComponent` splits each page into a separate JavaScript chunk loaded only when the user navigates to that route.
- **On Screen**: Fast initial page load; feature bundles download on demand.
- **How to Demo**: Open DevTools Network tab and navigate between Dashboard and Search Trains.

## 10. Route Guards
- **File**: `frontend/src/app/core/guards/role.guard.ts`
- **Snippet**:
  ```ts
  export const roleGuard = (allowedRoles: UserRole[]): CanActivateFn => {
    return (_route, state) => {
      // ...
      return allowedRoles.includes(role) ? true : router.createUrlTree(['/forbidden']);
    };
  };
  ```
- **Explanation**: Functional guards run before activating a route to block unauthenticated or unauthorized users.
- **On Screen**: A customer trying to visit `/admin/trains` is redirected to `/forbidden`.
- **How to Demo**: Sign in as a Customer, then manually navigate to `/admin/trains`.

## 11. HTTP Interceptors
- **File**: `frontend/src/app/core/interceptors/jwt.interceptor.ts`
- **Snippet**:
  ```ts
  const requestToSend = token && isApiRequest
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;
  ```
- **Explanation**: Intercepts every outgoing `/api` HTTP request to attach the JWT `Bearer` token and handles `401`/`403` responses globally.
- **On Screen**: Protected API calls succeed seamlessly; expired tokens redirect to login.
- **How to Demo**: Inspect Request Headers for `/api/auth/me` in Browser DevTools.

## 12. Angular Signals
- **File**: `frontend/src/app/core/theme/theme.service.ts`
- **Snippet**:
  ```ts
  readonly theme = signal<ThemeMode>(this.loadInitialTheme());
  toggle(): void {
    this.theme.update((t) => (t === 'light' ? 'dark' : 'light'));
  }
  ```
- **Explanation**: Signals hold reactive state and automatically notify templates and `computed()` values when updated.
- **On Screen**: Instant UI updates with `OnPush` change detection.
- **How to Demo**: Toggle Light/Dark mode or filter reservations by status.

## 13. RxJS
- **File**: `frontend/src/app/features/trains/train-details/train-details.component.ts`
- **Snippet**:
  ```ts
  forkJoin({
    train: this.trainApi.getTrainById(trainId),
    availability: this.trainApi.checkAvailability(trainId)
  }).subscribe({ ... });
  ```
- **Explanation**: `forkJoin` executes multiple HTTP Observables in parallel and emits once both complete.
- **On Screen**: Train details and live seat availability appear together without a waterfall delay.
- **How to Demo**: Open `/customer/trains/1` and watch both `/api/trains/1` and `/api/trains/1/availability` fire together.

## 14. `@if` Control Flow
- **File**: `frontend/src/app/features/reservations/pnr-lookup/pnr-lookup.component.html`
- **Snippet**:
  ```html
  @if (errorMessage()) {
    <div class="card alert-error" role="alert">{{ errorMessage() }}</div>
  }
  ```
- **Explanation**: Built-in `@if` / `@else` conditionally renders DOM blocks without importing `CommonModule` directives.
- **On Screen**: Shows an error banner only when a PNR lookup fails.
- **How to Demo**: Enter an invalid PNR on `/customer/pnr`.

## 15. `@for` Control Flow
- **File**: `frontend/src/app/features/trains/train-search/train-search.component.html`
- **Snippet**:
  ```html
  @for (train of filteredTrains(); track train.trainId) {
    <article class="card train-card">...</article>
  }
  ```
- **Explanation**: `@for` renders a list of items and uses `track train.trainId` so Angular only updates changed DOM nodes.
- **On Screen**: Renders one card per matching train.
- **How to Demo**: View `/customer/search` results.

## 16. `@switch` Control Flow
- **File**: `frontend/src/app/shared/components/toast-notification/toast-notification.component.html`
- **Snippet**:
  ```html
  @switch (toast.type) {
    @case ('success') { &#10003; }
    @case ('error') { ! }
    @case ('warning') { &#9888; }
    @default { i }
  }
  ```
- **Explanation**: `@switch` selects one template branch based on a value (`success`, `error`, `warning`, or default).
- **On Screen**: Displays a matching icon inside each toast notification.
- **How to Demo**: Trigger a login or booking toast notification.
