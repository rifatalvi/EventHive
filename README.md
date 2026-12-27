# EventHive API

Event & Ticket Booking Platform backend built with Express 5, TypeScript (strict mode), PostgreSQL (`pg` native driver with parameterized queries), JWT authentication, `bcryptjs`, and Zod validation.

## Links

- **Live Deployment URL:** `https://eventhive-vvsb.onrender.com/`
- **GitHub Repository:** `https://github.com/rifatalvi/EventHive`
- **Technical Interview Video:** `https://drive.google.com/drive/folders/1BV5_m5YyDqLELevIVquqA4xKUHkHJdR8?usp=sharing`

## Tech Stack

- **Runtime:** Node.js (LTS 22.x / 24.x)
- **Language:** TypeScript (`strict: true`)
- **Framework:** Express 5.x (modular layered architecture)
- **Database:** PostgreSQL / NeonDB (`pg` Pool, raw parameterized SQL, no ORM)
- **Auth & Security:** `jsonwebtoken`, `bcryptjs` (salt rounds: 10)
- **Validation:** `zod`
- **Build & Dev:** `tsup`, `tsx`

## Folder Structure

```text
├── .env.example
├── package.json
├── tsconfig.json
├── tsup.config.ts
├── vercel.json
└── src/
    ├── app.ts
    ├── server.ts
    ├── config/
    │   ├── db.ts
    │   ├── index.ts
    │   └── initDb.ts
    ├── middleware/
    │   ├── auth.middleware.ts
    │   ├── error.middleware.ts
    │   └── validate.middleware.ts
    ├── types/
    │   └── express.d.ts
    ├── utils/
    │   ├── AppError.ts
    │   ├── parseId.ts
    │   └── sendResponse.ts
    └── modules/
        ├── auth/
        │   ├── auth.controller.ts
        │   ├── auth.interface.ts
        │   ├── auth.route.ts
        │   ├── auth.service.ts
        │   └── auth.validation.ts
        ├── event/
        │   ├── event.controller.ts
        │   ├── event.interface.ts
        │   ├── event.route.ts
        │   ├── event.service.ts
        │   └── event.validation.ts
        └── booking/
            ├── booking.controller.ts
            ├── booking.interface.ts
            ├── booking.route.ts
            ├── booking.service.ts
            └── booking.validation.ts
```

## Database Schema

Tables are initialized automatically on server startup via `src/config/initDb.ts`:

- **`users`**: `id`, `name`, `email` (`UNIQUE`), `password`, `role` (`'attendee' | 'organizer'`, default `'attendee'`), `created_at`, `updated_at`.
- **`events`**: `id`, `title`, `description`, `category`, `date`, `location`, `total_seats` (`> 0`), `available_seats` (`>= 0 AND <= total_seats`), `price` (`NUMERIC(10,2) >= 0`), `organizer_id` (FK → `users.id`), `created_at`, `updated_at`.
- **`bookings`**: `id`, `event_id` (FK → `events.id ON DELETE CASCADE`), `attendee_id` (FK → `users.id`), `tickets_booked` (`> 0`), `total_price` (`NUMERIC(10,2) >= 0`), `status` (`'confirmed' | 'cancelled'`, default `'confirmed'`), `created_at`, `updated_at`.

## Local Setup

1. Clone the repository and install dependencies:
   ```bash
   git clone https://github.com/rifatalvi/EventHive.git
   cd EventHive
   npm install
   ```

2. Create `.env` from `.env.example`:
   ```bash
   cp .env.example .env
   ```

3. Generate a strong `JWT_SECRET`:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

4. Fill in `.env`:
   ```env
   PORT=5000
   DATABASE_URL=postgresql://<user>:<password>@<host>.neon.tech/<dbname>?sslmode=require
   JWT_SECRET=<generated_secret>
   JWT_EXPIRES_IN=7d
   ```

5. Run the server:
   ```bash
   npm run dev
   ```

6. Build and start for production:
   ```bash
   npm run build
   npm start
   ```

## Deployment (Render)

- **Build Command:** `npm install --include=dev && npm run build`
- **Start Command:** `npm start`
- **Environment Variables:** `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN=7d`, `NODE_VERSION=22`

## Authentication

Protected routes accept the JWT token in the `Authorization` header in either format:

- `Authorization: Bearer <JWT_TOKEN>`
- `Authorization: <JWT_TOKEN>`

JWT payload contains `{ "id": <user_id>, "role": "<attendee|organizer>" }`.

## Response Format

Success:
```json
{
  "success": true,
  "message": "Operation description",
  "data": {}
}
```

Error:
```json
{
  "success": false,
  "message": "Error description",
  "errors": [{ "field": "field_name", "message": "Validation message" }]
}
```

## API Endpoints

### Health Check
- `GET /` — Public (`200 OK`)

### Auth Module

#### 1. Register User
- **Endpoint:** `POST /api/v1/auth/signup`
- **Access:** Public
- **Body:** `role` is optional (defaults to `attendee`).
```json
{
  "name": "Sarah Connor",
  "email": "sarah@eventhive.com",
  "password": "securePassword123",
  "role": "organizer"
}
```
- **Responses:** `201 Created` (password excluded) · `400 Validation Error` · `409 Email already registered`

#### 2. Login User
- **Endpoint:** `POST /api/v1/auth/login`
- **Access:** Public
- **Body:**
```json
{
  "email": "sarah@eventhive.com",
  "password": "securePassword123"
}
```
- **Responses:** `200 OK` (`{ token, user: { id, name, email, role } }`) · `400 Validation Error` · `401 Invalid email or password`

### Events Module

#### 3. Create Event
- **Endpoint:** `POST /api/v1/events`
- **Access:** Protected (`organizer` only)
- **Body:**
```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TS patterns and modular design.",
  "category": "tech",
  "date": "2026-12-30T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500.00
}
```
- **Responses:** `201 Created` (`available_seats = total_seats`, `organizer_id` from JWT) · `400` · `401` · `403`

#### 4. Get All Events
- **Endpoint:** `GET /api/v1/events` (optional `?search=<keyword>`)
- **Access:** Public
- **Behavior:** Case-insensitive partial match (`ILIKE`) on `title` or `description`, ordered by `created_at DESC`. Returns `[]` when empty.
- **Responses:** `200 OK`

#### 5. Get Single Event by ID
- **Endpoint:** `GET /api/v1/events/:id`
- **Access:** Public
- **Responses:** `200 OK` (includes nested `organizer: { id, name, email }`) · `400 Invalid event ID` · `404 Event not found`

#### 6. Update Event
- **Endpoint:** `PATCH /api/v1/events/:id`
- **Access:** Protected (owner `organizer` only)
- **Body:** At least one of `title`, `description`, `category`, `date`, `location`, `total_seats`, `price`.
- **Business Rule:** Updating `total_seats` recalculates `available_seats = new_total_seats - sold_confirmed_tickets`. Rejected with `400` if negative.
- **Responses:** `200 OK` · `400` · `401` · `403` · `404`

#### 7. Delete Event
- **Endpoint:** `DELETE /api/v1/events/:id`
- **Access:** Protected (owner `organizer` only)
- **Business Rule:** Blocked with `400` if confirmed bookings exist. Cancelled bookings cascade delete.
- **Responses:** `200 OK` (`data: null`) · `400` · `401` · `403` · `404`

### Bookings Module

#### 8. Book Event Tickets
- **Endpoint:** `POST /api/v1/bookings`
- **Access:** Protected (`attendee` or `organizer`, cannot book own event)
- **Body:**
```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```
- **Business Rules:** Checks event exists (`404`), organizer cannot book own event (`403`), event not in the past (`400`), sufficient `available_seats` (`400`). Calculates `total_price = event.price * tickets_booked` and decrements `available_seats` atomically in a transaction.
- **Responses:** `201 Created` · `400` · `401` · `403` · `404`

#### 9. Get User Bookings
- **Endpoint:** `GET /api/v1/bookings`
- **Access:** Protected (returns only the authenticated user's bookings, newest first)
- **Responses:** `200 OK` (nested `event: { id, title, date, location }`, returns `[]` when empty) · `401`

#### 10. Cancel Booking
- **Endpoint:** `PATCH /api/v1/bookings/:id/cancel`
- **Access:** Protected (booking owner only)
- **Business Rules:** Checks booking exists (`404`), ownership (`403`), not already cancelled (`409`), event not started (`400`). Sets status to `cancelled` and restores `tickets_booked` to `events.available_seats` atomically in a transaction.
- **Responses:** `200 OK` · `400` · `401` · `403` · `404` · `409`
