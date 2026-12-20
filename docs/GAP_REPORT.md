# Gap Report – RailOne Frontend vs Existing Backend

## Feature Classification

| Feature | Classification | Notes |
|---|---|---|
| User Registration (`POST /api/auth/register`) | **PARTIAL** | DTO marks `Phone` nullable/optional, but `AuthService.RegisterAsync` rejects null/empty `Phone` with `400`. Frontend will require `phone` (10 digits starting 6–9). |
| User & Admin Login (`POST /api/auth/login`) | **SUPPORTED** | Returns `token`, `userId`, `role` (`"User"` or `"Admin"`). |
| Current User Profile (`GET /api/auth/me`) | **SUPPORTED** | Read-only profile (`userId`, `name`, `email`, `phone`, `role`). |
| Edit Profile / Change Password | **NOT SUPPORTED** | No backend endpoints exist; omitted from UI. |
| Train List, Search, Details, Availability | **SUPPORTED** | `GET /api/trains`, `/search`, `/{id}`, `/{id}/availability`. |
| Server-side Pagination / Sorting | **NOT SUPPORTED** | Endpoints return full arrays; client-side filtering/display only where accurate. |
| Fare Estimation (`POST /api/reservations/fare-estimate`) | **SUPPORTED** | Returns `farePerPassenger` and `totalFare`. |
| Ticket Booking + Idempotency (`POST /api/reservations`) | **SUPPORTED** | Requires `Idempotency-Key` header; max 6 passengers; prevents duplicate same-user same-train-date booking. |
| Booking Response `PaymentStatus` | **PARTIAL** | `BookingResponseDto` does not include `paymentStatus`. Frontend fetches `GET /api/payments/{reservationId}` to display payment status. |
| Reservation History, Details, PNR Lookup | **SUPPORTED** | `/history`, `/{id}`, `/pnr/{pnr}` with owner/Admin checks. |
| Booking Cancellation & 90% Refund | **SUPPORTED** | `POST /api/reservations/{id}/cancel` returns `refundAmount`. |
| Payment History (`GET /api/payments/{reservationId}`) | **PARTIAL** | Endpoint has `[Authorize]` without owner verification in `PaymentService`. Frontend only queries it for reservations the user owns (or Admin). |
| Admin Train CRUD (`POST`, `PUT`, `DELETE /api/trains`) | **SUPPORTED** | `DELETE` soft-deactivates to `"Inactive"`. |
| Admin Reservations List (`GET /api/reservations`) | **SUPPORTED** | Returns all reservations across users. |
| Admin Customer Management / Revenue Reports | **NOT SUPPORTED** | No backend endpoints exist; omitted. |
| CORS for `localhost:4200` | **PARTIAL** | Backend has no CORS policy; solved via Angular `proxy.conf.json` (`/api -> http://localhost:7000`). |
