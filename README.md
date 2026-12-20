# RailOne — Railway Reservation System

**Tagline:** *Your Journey, Simplified.*

RailOne is a full-stack Railway Reservation System built with **Angular 18** (standalone components, Signals, Reactive Forms) and an **ASP.NET Core 10** microservices backend routed through a **YARP API Gateway**.

---

## Architecture

```
Browser (http://localhost:4200)
   │  Angular Dev Proxy (/api -> http://localhost:7000)
   ▼
ApiGateway (http://localhost:7000)  [YARP Reverse Proxy]
   ├── /api/auth/*         ──▶ AuthService        (http://localhost:7001)
   ├── /api/trains/*       ──▶ TrainService       (http://localhost:7002)
   ├── /api/reservations/* ──▶ ReservationService (http://localhost:7003)
   └── /api/payments/*     ──▶ PaymentService     (http://localhost:7004)
```

---

## Folder Structure

```
RailOne/
├── backend/
│   ├── ApiGateway/ApiGateway.csproj
│   ├── AuthService/AuthService.csproj
│   ├── TrainService/TrainService.csproj
│   ├── ReservationService/ReservationService.csproj
│   ├── PaymentService/PaymentService.csproj
│   ├── Shared/Shared.csproj
│   ├── Tests/Tests.csproj
│   ├── RailwayReservationSystem.sln
│   └── DatabaseSetup.sql
├── frontend/
│   ├── src/app/core/         # Auth, guards, interceptors, models, services, theme
│   ├── src/app/shared/       # Reusable UI components & validators
│   ├── src/app/layouts/      # PublicLayout, CustomerLayout, AdminLayout
│   ├── src/app/features/     # Authentication, Customer, Trains, Reservations, Admin
│   ├── angular.json
│   ├── package.json
│   └── proxy.conf.json
├── docs/
│   ├── BACKEND_DISCOVERY.md
│   ├── API_DOCUMENTATION.md
│   ├── GAP_REPORT.md
│   ├── FRONTEND_IMPLEMENTATION_PLAN.md
│   ├── IMPLEMENTATION_PROGRESS.md
│   ├── KNOWN_ISSUES.md
│   └── PRESENTATION_GUIDE.md
└── README.md
```

---

## Prerequisites

- **.NET 10 SDK**
- **SQL Server** (LocalDB or SQL Server Express/Developer)
- **Node.js 20+** and **npm 10+**

---

## SQL Server Setup

Run `backend/DatabaseSetup.sql` against your SQL Server instance (or ensure connection strings and user-secrets for `JwtSettings:SecretKey` and `ServiceAuthSettings:ApiKey` are configured for each service).

---

## Backend Startup Commands (Windows PowerShell)

Build the solution:
```powershell
dotnet build backend\RailwayReservationSystem.sln
```

Start each service in its own PowerShell terminal from the repository root:

```powershell
# 1. AuthService (Port 7001)
dotnet run --project backend\AuthService\AuthService.csproj

# 2. TrainService (Port 7002)
dotnet run --project backend\TrainService\TrainService.csproj

# 3. PaymentService (Port 7004)
dotnet run --project backend\PaymentService\PaymentService.csproj

# 4. ReservationService (Port 7003)
dotnet run --project backend\ReservationService\ReservationService.csproj

# 5. ApiGateway (Port 7000)
dotnet run --project backend\ApiGateway\ApiGateway.csproj
```

---

## Frontend Startup Commands (Windows PowerShell)

```powershell
Set-Location frontend
npm install
npm start
```

Open `http://localhost:4200` in your browser.

---

## Development Ports & Proxy Configuration

| Component | Port | URL |
|---|---|---|
| Angular Frontend | 4200 | `http://localhost:4200` |
| API Gateway (YARP) | 7000 | `http://localhost:7000` |
| AuthService | 7001 | `http://localhost:7001` |
| TrainService | 7002 | `http://localhost:7002` |
| ReservationService | 7003 | `http://localhost:7003` |
| PaymentService | 7004 | `http://localhost:7004` |

`frontend/proxy.conf.json`:
```json
{
  "/api": {
    "target": "http://localhost:7000",
    "secure": false,
    "changeOrigin": true,
    "logLevel": "info"
  }
}
```

---

## Production Build & Unit Test Commands (Windows PowerShell)

```powershell
Set-Location frontend
npm run build
npx ng test --watch=false --browsers=ChromeHeadless
```

---

## Troubleshooting

1. **API calls return `504 Gateway Timeout` or `502 Bad Gateway` in Angular**:
   Ensure `ApiGateway` (7000) and all 4 microservices (7001–7004) are running, and start Angular with `npm start` (which uses `proxy.conf.json`).
2. **CORS errors**:
   Never call `http://localhost:7000` directly from the browser; always use `/api/...` via the Angular dev proxy.
3. **401 Unauthorized after restart**:
   Ensure `JwtSettings:SecretKey` matches across `ApiGateway` and all microservices.
4. **MSBuild pipe error in restricted shells**:
   Run `dotnet build backend\RailwayReservationSystem.sln --no-restore -m:1 -p:UseSharedCompilation=false`.
