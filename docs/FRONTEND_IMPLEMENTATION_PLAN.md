# Frontend Implementation Plan – RailOne

## Part 1 – Foundation & Authentication (Phases 0–4) [COMPLETED]
- **Phase 0**: Backend discovery (`BACKEND_DISCOVERY.md`, `API_DOCUMENTATION.md`, `GAP_REPORT.md`).
- **Phase 1**: Relocated backend into `backend/`, scaffolded Angular 18 standalone app in `frontend/`, configured `proxy.conf.json` (`/api -> http://localhost:7000`), environments, and strict TypeScript models matching backend DTOs.
- **Phase 2**: CSS variable design system (Light/Dark), `ThemeService`, `ToastService`, `ConfirmDialogService`, 12 reusable standalone components (`OnPush`, `@if`/`@for`), and 3 layouts (`PublicLayout`, `CustomerLayout`, `AdminLayout`).
- **Phase 3**: `AuthService` (JWT in `sessionStorage`, `/api/auth/me` restoration, expiry checks), `jwtInterceptor` (Bearer header + 401/403 handling), `authGuard`, `roleGuard`, `guestGuard`, custom validators, `/login`, `/admin/login`, `/register`.
- **Phase 4**: Lazy-loaded routes for Public, Customer, Admin, `/forbidden`, and `/**`, plus verified backend and Angular production builds.

## Part 2 – Complete Application (Phases 5–9) [PENDING]
- **Phase 5**: `TrainService` + Customer Dashboard, Train Search, Train Details, Seat Availability.
- **Phase 6**: `ReservationService` + Fare Estimation, Booking Flow (1–6 passengers), `Idempotency-Key` reuse on retries.
- **Phase 7**: My Reservations, Reservation Details, PNR Lookup, Cancellation & 90% Refund display, permitted Payment History (`GET /api/payments/{reservationId}`).
- **Phase 8**: Admin Dashboard, Admin Train Management (Create, Edit, Deactivate), Admin All Reservations.
- **Phase 9**: Unit tests, end-to-end verification against live backend, `PRESENTATION_GUIDE.md`, and `README.md`.
