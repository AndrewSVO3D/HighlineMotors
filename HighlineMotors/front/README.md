# HighlineMotors front end

Sofiia's React app (Vite + React + TypeScript + Tailwind), connected to the ASP.NET backend in `../back`.

## Run it

1. Start the backend (Rider ▶, or `dotnet run` in `HighlineMotors/`). It listens on http://127.0.0.1:5000.
2. One time: copy `.env.example` to `.env.local` and paste the Firebase **web API key**
   (Firebase console → Project settings → General → Your apps → Web app → `apiKey`).
3. In this folder: `npm install` (first time only), then `npm run dev`.
4. Open http://127.0.0.1:5287 and sign in with a Firebase email/password account whose uid is in `employee.firebase_uid`.

## How it talks to the backend

- **Proxy, not CORS.** The browser only ever talks to Vite (port 5287). Vite forwards every `/api/...` request to
  the backend on port 5000 (`vite.config.ts`). To the browser it's one site, so the backend needs no CORS setup.
- **Login.** `src/lib/firebase.ts` signs in with Firebase. `src/lib/backend/http.ts` adds
  `Authorization: Bearer <Firebase ID token>` to every request, and `GET /api/auth/me` says which employee you are.
- **Translator (Adapter pattern).** The pages were designed before the API existed, so they ask for data in their own
  shape (`api('/vehicles?page=2')`). `src/lib/backend/routes.ts` turns each of those into real calls
  (`GET /api/vehicles?page=2&pageSize=6`, `GET /api/vehicles/counts`, ...) and reshapes the JSON
  with the helpers in `mappers.ts`. `dtos.ts` mirrors the C# response records.

| Page | Backend endpoints it uses |
| --- | --- |
| Dashboard | `GET /api/dashboard` |
| Inventory | `GET /api/vehicles?status=&search=&page=&pageSize=`, `GET /api/vehicles/counts` |
| Vehicle details | `GET /api/vehicles/{vin}`, `GET /api/leads?vin=`, `GET /api/deals?vin=`, `PATCH /api/vehicles/{vin}`, `PATCH /api/deals/{id}/close` |
| Customers | `GET /api/customers?search=&limit=`, `POST /api/customers` |
| Customer profile | `GET /api/customers/{id}`, `/api/leads?customerId=`, `/api/deals?customerId=`, `/api/sales?customerId=`, `/api/appointments?customerId=` |
| Appointments | `GET /api/appointments?from=&to=`, `POST /api/appointments`, `PATCH /api/appointments/{id}` |

## Known gaps (the database has no column for these yet)

- Customer notes are saved in the browser only.
- Test drives have no status, so they can't be completed/cancelled; they show as Completed once their time passes.
- The `test_drive` table has no VIN, so the car for a test drive is saved at the start of the note as `[VIN ...]`.
- No stock numbers or lot bays: the stock # shown is the last 6 characters of the VIN.
