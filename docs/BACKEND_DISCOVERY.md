# Backend Discovery – RailOne (Railway Reservation System)

## 1. Architecture & Ports
- **Runtime**: ASP.NET Core 10 (`net10.0`), C#, Entity Framework Core, SQL Server
- **API Gateway**: YARP Reverse Proxy (`ApiGateway`) on `http://localhost:7000`
- **Microservices**:
  - `AuthService`: `http://localhost:7001`
  - `TrainService`: `http://localhost:7002`
  - `ReservationService`: `http://localhost:7003`
  - `PaymentService`: `http://localhost:7004`
- **Gateway Routing**:
  - `/api/auth/{**catch-all}` -> `http://localhost:7001/`
  - `/api/trains/{**catch-all}` -> `http://localhost:7002/`
  - `/api/reservations/{**catch-all}` -> `http://localhost:7003/`
  - `/api/payments/{**catch-all}` -> `http://localhost:7004/`

## 2. Authentication, JWT & Roles
- **Mechanism**: Bearer JWT (`JwtBearerDefaults.AuthenticationScheme`), HMAC-SHA256.
- **Settings**: `Issuer = "RailwayReservationSystem"`, `Audience = "RailwayReservationSystemClients"`, `ExpiryMinutes = 120`, `ClockSkew = TimeSpan.Zero` (no grace period).
- **Claims in Token**: `UserId`, `nameid` (`ClaimTypes.NameIdentifier`), `unique_name` (`ClaimTypes.Name`), `email` (`ClaimTypes.Email` & `"Email"`), `role` (`ClaimTypes.Role` & `"Role"`).
- **Exact Roles** (`Shared.Constants.Roles`): `"User"`, `"Admin"`.
- **Public Registration**: Only `"User"` is permitted. `"Admin"` self-registration throws `400 Bad Request`.
- **Important Registration Nuance**: `RegisterRequestDto.Phone` is typed `string?`, but `AuthService.RegisterAsync` enforces `string.IsNullOrWhiteSpace(request.Phone) || !Regex.IsMatch(request.Phone.Trim(), @"^\d{10}$")` AND DTO regex requires `^[6-9]\d{9}$`. Therefore, `phone` must be treated as required (10 digits starting with 6–9) in the frontend form.
- **Service-to-Service Auth**: `ServiceKeyAuthAttribute` checks `X-Service-Key` header for internal endpoints (`reserve-seats`, `release-seats`, `payments/process`, `payments/refund`, `payments/{id}/refund`). Never called from Angular.

## 3. Domain Statuses & Formats
- **Reservation (`BookingStatusConstants`)**: `"Pending"`, `"Confirmed"`, `"Cancelled"`, `"Failed"`
- **Train (`TrainStatusConstants`)**: `"Active"`, `"Inactive"`
- **Payment (`PaymentStatusConstants`)**: `"Pending"`, `"Success"`, `"Failed"`, `"Refunded"`
- **Payment Type (`PaymentTypeConstants`)**: `"Payment"`, `"Refund"`
- **ID Types**: `int` (`userId`, `trainId`, `reservationId`, `paymentId`), `string` (`pnr`, `transactionId`).
- **Date/Time Formats**:
  - `JourneyDate`: `DateTime` (`yyyy-MM-dd` for query/input, ISO 8601 in JSON responses)
  - `DepartureTime` / `ArrivalTime`: `TimeSpan` (`HH:mm:ss` string)
  - `BookingDate` / `PaymentDate` / `Timestamp`: UTC `DateTime` (ISO 8601)

## 4. Error Response & CORS
- **Error Response (`Shared.Common.ErrorResponse`)**:
  ```json
  { "statusCode": 400, "message": "...", "timestamp": "2026-..." }
  ```
- **Model Validation Errors**: Combined into `ErrorResponse` with `"; "` separator (`400 Bad Request`).
- **CORS**: Not configured in `ApiGateway` or microservices. Angular **must** use `proxy.conf.json` (`/api` -> `http://localhost:7000`) in development.

## 5. Pagination, Filtering & Idempotency
- **Pagination/Sorting**: Not supported by backend (`GET /api/trains`, `GET /api/trains/search`, `GET /api/reservations`, `GET /api/reservations/history` all return full arrays).
- **Booking Idempotency**: `POST /api/reservations` requires `Idempotency-Key` header (max 100 chars).
  - Same key + same payload + `Completed` -> returns cached `BookingResponseDto` (`201 Created`).
  - Same key + different payload -> `409 Conflict`.
  - Same key + `Processing` -> `409 Conflict`.
- **Cancellation**: `POST /api/reservations/{id}/cancel` requires booking owner (`UserId` match), `Confirmed` status, and future `JourneyDate`. Refunds 90% (10% fee).
