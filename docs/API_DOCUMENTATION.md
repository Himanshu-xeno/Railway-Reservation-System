# API Documentation – RailOne (via API Gateway `http://localhost:7000`)

All frontend requests target `/api/...` (proxied to `http://localhost:7000`).

---

## Auth Service (`/api/auth`)

### `POST /api/auth/register` (AllowAnonymous)
- **Request (`RegisterRequestDto`)**:
  - `name`: string (2–100 chars, letters & spaces)
  - `email`: string (valid email, max 150)
  - `password`: string (8–50 chars, upper, lower, digit, special char)
  - `phone`: string (10 digits starting with 6–9; required by service validation)
  - `role`: `"User"`
- **Response (`201 Created` - `RegisterResponseDto`)**: `{ "message": string, "userId": number }`

### `POST /api/auth/login` (AllowAnonymous)
- **Request (`LoginRequestDto`)**: `{ "email": string, "password": string }`
- **Response (`200 OK` - `LoginResponseDto`)**: `{ "token": string, "userId": number, "role": "User" | "Admin" }`

### `GET /api/auth/me` (Authorize)
- **Response (`200 OK` - `UserDto`)**: `{ "userId": number, "name": string, "email": string, "phone": string, "role": string }`

---

## Train Service (`/api/trains`)

### `GET /api/trains` (AllowAnonymous)
- **Response (`200 OK`)**: `TrainResponseDto[]`
  - `{ trainId, trainName, source, destination, journeyDate, departureTime, arrivalTime, totalSeats, availableSeats, fare, status }`

### `GET /api/trains/search` (AllowAnonymous)
- **Query**: `source` (string), `destination` (string), `journeyDate` (`yyyy-MM-dd`)
- **Response (`200 OK`)**: `TrainResponseDto[]` (Active trains matching criteria)

### `GET /api/trains/{id}` (AllowAnonymous)
- **Response (`200 OK`)**: `TrainResponseDto`

### `GET /api/trains/{id}/availability` (AllowAnonymous)
- **Response (`200 OK`)**: `SeatAvailabilityResponseDto`
  - `{ trainId, trainName, journeyDate, totalSeats, availableSeats, fare, status }`

### `POST /api/trains` (Admin)
- **Request (`CreateTrainRequestDto`)**: `{ trainName, source, destination, journeyDate, departureTime, arrivalTime, totalSeats, fare }`
- **Response (`201 Created`)**: `TrainResponseDto`

### `PUT /api/trains/{id}` (Admin)
- **Request (`UpdateTrainRequestDto`)**: `{ trainName, source, destination, journeyDate, departureTime, arrivalTime, totalSeats, availableSeats, fare, status }`
- **Response (`200 OK`)**: `TrainResponseDto`

### `DELETE /api/trains/{id}` (Admin)
- **Response (`204 No Content`)** (Soft-deactivates train to `"Inactive"`)

---

## Reservation Service (`/api/reservations`) [Authorize]

### `POST /api/reservations/fare-estimate`
- **Request (`FareEstimateRequestDto`)**: `{ "trainId": number, "passengerCount": number (1–6) }`
- **Response (`200 OK` - `FareEstimateResponseDto`)**: `{ trainId, trainName, passengerCount, farePerPassenger, totalFare }`

### `POST /api/reservations`
- **Headers**: `Idempotency-Key: <unique-key>` (Required)
- **Request (`BookTicketRequestDto`)**: `{ "trainId": number, "passengers": [{ passengerName, age, gender }] }`
- **Response (`201 Created` - `BookingResponseDto`)**:
  - `{ reservationId, pnr, userId, trainId, journeyDate, noOfPassengers, totalFare, bookingStatus, bookingDate, passengers }`

### `GET /api/reservations/history`
- **Response (`200 OK`)**: `BookingResponseDto[]` (current user's reservations)

### `GET /api/reservations/{id}`
- **Response (`200 OK`)**: `BookingResponseDto` (owner or Admin)

### `GET /api/reservations/pnr/{pnr}`
- **Response (`200 OK`)**: `BookingResponseDto` (owner or Admin)

### `GET /api/reservations` (Admin)
- **Response (`200 OK`)**: `BookingResponseDto[]` (all reservations)

### `POST /api/reservations/{id}/cancel`
- **Response (`200 OK` - `CancelReservationResponseDto`)**: `{ message, pnr, status, refundAmount }`

---

## Payment Service (`/api/payments`)

### `GET /api/payments/{reservationId}` (Authorize)
- **Response (`200 OK`)**: `PaymentResponseDto[]`
  - `{ paymentId, reservationId, amount, paymentType, paymentDate, paymentStatus, transactionId }`
- *Note*: `process`, `refund`, `{id}/refund` require `X-Service-Key` and are internal only.
