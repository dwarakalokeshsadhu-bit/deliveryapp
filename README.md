# AI Smart Delivery Navigation System

Full-stack MERN delivery platform with role-based dashboards for admins, drivers, and customers.

## Features

- JWT authentication with bcrypt password hashing
- Optional Google OAuth login
- Admin analytics, order management, driver management, smart assignment, CSV export
- Driver assigned deliveries, live GPS streaming, delivery status updates
- Customer delivery requests, real-time tracking, ETA timeline, notifications
- Socket.io live driver tracking, order updates, notifications, route updates
- MongoDB models for users, drivers, orders, routes, and notifications
- AI-style route logic using weighted scoring, delay prediction, workload checks, and route sequencing
- Vite React frontend with Tailwind CSS, responsive layouts, dark mode, Mapbox integration, charts, and toast notifications

## Project Structure

```txt
backend/
  src/config       Database and OAuth config
  src/controllers  MVC controllers
  src/middleware   Auth, validation, upload, error handlers
  src/models       Mongoose schemas
  src/routes       REST API routes
  src/services     AI assignment, route, geo, notification logic
  src/sockets      Socket.io handlers
  src/data         Seed data
frontend/
  src/components   Reusable UI and map components
  src/context      Auth and theme providers
  src/pages        Home, auth, admin, driver, customer pages
  src/services     API and socket clients
```

## Setup

1. Install dependencies:

```bash
npm run install:all
```

2. Create environment files:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

3. Start MongoDB locally or set `MONGO_URI` to a hosted MongoDB Atlas URI.

4. Seed sample data:

```bash
npm run seed
```

Seeded accounts:

- Admin: `admin@smartdelivery.dev` / `password123`
- Driver: `driver@smartdelivery.dev` / `password123`
- Customer: `customer@smartdelivery.dev` / `password123`

5. Run the apps in two terminals:

```bash
npm run dev:backend
npm run dev:frontend
```

Frontend: `http://localhost:5173`  
Backend API: `http://localhost:5001/api`

## Maps

Add a Mapbox public token in `frontend/.env`:

```env
VITE_MAPBOX_TOKEN=pk.your_mapbox_token
```

The UI still runs without a token and shows a clear map setup panel.

## Google Authentication

Create OAuth credentials in Google Cloud Console and set:

```env
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
GOOGLE_CALLBACK_URL=http://localhost:5001/api/auth/google/callback
CLIENT_URL=http://localhost:5173
```

## Deployment

Deploy the backend first, then deploy the frontend with the backend URL. The examples below assume:

- Backend URL: `https://your-api.example.com`
- Frontend URL: `https://your-frontend.vercel.app`
- API base URL: `https://your-api.example.com/api`

### 1. Database

Create a MongoDB Atlas cluster and copy the connection string. Use it as `MONGO_URI`.

Example:

```env
MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/ai-smart-delivery?retryWrites=true&w=majority
```

### 2. Backend Deployment

Deploy the `backend/` folder to Render, Railway, Fly.io, or another Node host.

Backend settings:

```txt
Root directory: backend
Build command: npm install
Start command: npm start
Health check path: /api/health
Node version: 20+
```

`backend/render.yaml` and `backend/Procfile` are included for Render-style deployment.

Production backend environment variables:

```env
NODE_ENV=production
PORT=5001
MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/ai-smart-delivery?retryWrites=true&w=majority
JWT_SECRET=<long_random_secret>
JWT_EXPIRES_IN=7d
CLIENT_URL=https://your-frontend.vercel.app
GOOGLE_CLIENT_ID=<google_oauth_client_id>
GOOGLE_CLIENT_SECRET=<google_oauth_client_secret>
GOOGLE_CALLBACK_URL=https://your-api.example.com/api/auth/google/callback
```

Notes:

- Some hosts provide `PORT` automatically. If they do, keep their provided port and do not override it.
- `CLIENT_URL` controls CORS and OAuth redirect behavior. For multiple frontend origins, use a comma-separated value, for example `https://your-frontend.vercel.app,http://localhost:5173`.
- `JWT_SECRET` must be a long random value. Do not reuse the example value.

### 3. Google OAuth

In Google Cloud Console, create OAuth credentials and add:

```txt
Authorized JavaScript origin: https://your-frontend.vercel.app
Authorized redirect URI: https://your-api.example.com/api/auth/google/callback
```

For local development, also add:

```txt
Authorized JavaScript origin: http://localhost:5173
Authorized redirect URI: http://localhost:5001/api/auth/google/callback
```

### 4. Frontend Deployment

Deploy the `frontend/` folder to Vercel or Netlify.

Frontend settings:

```txt
Root directory: frontend
Build command: npm run build
Output directory: dist
Node version: 20+
```

`frontend/vercel.json` is included so direct SPA routes refresh correctly.

Production frontend environment example:

```env
VITE_API_URL=https://your-api.example.com/api
VITE_SOCKET_URL=https://your-api.example.com
VITE_MAPBOX_TOKEN=pk.your_mapbox_token
```

### 5. Seed Production Data

Only seed production if you want the demo accounts:

```bash
npm run seed --prefix backend
```

After seeding, change or remove demo credentials before sharing the app publicly.

### 6. Final Checks

- Open `https://your-api.example.com/api/health` and confirm it returns `{ "status": "ok" }`.
- Open the frontend URL and register or sign in.
- Test Google sign-in after both URLs are deployed.
- Add a Mapbox public token to show interactive maps and delivery routes.
- Confirm backend CORS allows the deployed frontend URL through `CLIENT_URL`.

## AI Logic

The backend does not fake AI responses. The smart assignment service ranks drivers using:

- availability score
- pickup distance score
- active delivery workload score
- driver rating score
- estimated completion time
- delivery priority multiplier

Delay risk is predicted from traffic level, active workload, distance, package fragility, and priority. Multi-stop route optimization uses a deterministic nearest-neighbor sequence, which is practical for local batch delivery routes.
