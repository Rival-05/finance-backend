# Finance Dashboard Backend

A clean Express.js + TypeScript backend for a finance dashboard system. It uses Prisma ORM with PostgreSQL (Neon), JWT authentication, Zod validation, and role-based access control.

## Tech Stack

- Express.js
- TypeScript
- Prisma ORM
- PostgreSQL (Neon)
- JWT authentication
- bcrypt password hashing
- Zod validation

## Project Structure

- `src/routes` - API route definitions
- `src/controllers` - HTTP request handlers
- `src/services` - business logic and database operations
- `src/middleware` - authentication, authorization, and validation middleware
- `src/validators` - Zod schemas
- `src/utils` - Prisma client, JWT helpers, and shared utilities
- `prisma/schema.prisma` - database schema

## Setup Instructions

1. Install dependencies:

```bash
npm install
```

2. Configure environment variables in `.env`:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST/neondb?sslmode=require"
JWT_SECRET="your_super_secret_key"
JWT_EXPIRES_IN="7d"
PORT="3000"
```

3. Generate Prisma Client:

```bash
npm run prisma:generate
```

4. Push the schema to PostgreSQL:

```bash
npm run prisma:push
```

5. Start the development server:

```bash
npm run dev
```

6. Build for production:

```bash
npm run build
npm start
```

## API Endpoints

### Auth

- `POST /api/auth/signup` - create a user and return a JWT
- `POST /api/auth/login` - authenticate a user and return a JWT

### Users

- `POST /api/users` - create a user as an admin
- `GET /api/users` - list all users as an admin

### Financial Records

- `POST /api/records` - create a financial record
- `GET /api/records` - list records
- `GET /api/records/:id` - get a single record
- `PATCH /api/records/:id` - update a record
- `DELETE /api/records/:id` - delete a record

### Dashboard

- `GET /api/records/dashboard/summary` - income, expenses, balance, and category totals

## Query Filters for Records and Summary

The records list and dashboard summary support these optional query parameters:

- `type` - `INCOME` or `EXPENSE`
- `category` - filter by category name
- `startDate` - ISO date string
- `endDate` - ISO date string

Example:

```bash
GET /api/records?type=EXPENSE&category=Food&startDate=2026-01-01T00:00:00.000Z&endDate=2026-01-31T23:59:59.999Z
```

## Role-Based Access

- `VIEWER` - read-only access to records
- `ANALYST` - read access plus dashboard summary, can create/update/delete records
- `ADMIN` - full access including user management

## Assumptions Made

- JWT auth is used instead of sessions for simplicity and stateless API access.
- Users are created through signup, and admins can also create users from the users endpoint.
- Financial amounts are stored as Prisma decimals and returned as numbers in the API response.
- Dashboard category totals are grouped by category using the same applied filters as the record list.

## Deployment Note

This backend is ready to deploy on any Node.js hosting platform that supports environment variables and a PostgreSQL database. Set `DATABASE_URL` to your Neon connection string, configure `JWT_SECRET`, run `npm run prisma:push`, and start the app with `npm start` after building.
