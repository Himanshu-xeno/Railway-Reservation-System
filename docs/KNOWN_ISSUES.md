# Known Issues – RailOne

1. **Phone required on Registration despite nullable DTO**: `RegisterRequestDto.Phone` is typed `string?`, but `AuthService.RegisterAsync` rejects null/empty phone with `400 Bad Request`. Handled by requiring a valid 10-digit phone (starting with 6–9) in `RegisterComponent`.
2. **No CORS policy in Backend**: `ApiGateway` and microservices do not configure CORS. Development relies on `frontend/proxy.conf.json` (`/api -> http://localhost:7000`).
3. **No `paymentStatus` in `BookingResponseDto`**: Reservation responses do not include payment status directly; Phase 7 will query `GET /api/payments/{reservationId}` where appropriate.
4. **MSBuild Sandbox Flag**: Building `backend/RailwayReservationSystem.sln` inside a restricted environment requires `-m:1 -p:UseSharedCompilation=false`.
