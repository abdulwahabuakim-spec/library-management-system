# Library Management System

A full-stack library app: browse and search books, keep a reading list, request to borrow, book study spaces, and leave star ratings and reviews. Librarians manage borrow requests and see space bookings.

## Live Demo

- Frontend: https://library-management-system-xi-ashen.vercel.app
- API: https://library-management-system-nggk.onrender.com
- Repository: https://github.com/abdulwahabuakim-spec/library-management-system

The API runs on Render's free tier and sleeps after about 15 minutes of inactivity. The first visit can take up to a minute while it wakes up.

## Features

- Register and log in with JWT authentication
- Browse, search, filter by genre and sort books
- Book details page with average rating
- Book reviews and star ratings (one review per user per book, delete your own)
- Reading list saved in the browser (useReducer + Context + localStorage)
- Request to borrow a book from the reading list (14-day loan)
- Server-side overdue fine calculation (500 per day late)
- Space booking with overlap detection (a time slot cannot be double-booked)
- Role-based access: LIBRARIAN-only endpoints for approving requests and viewing all bookings
- Protected routes on the frontend

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 19, Vite, react-router-dom 7, axios |
| Backend | NestJS 10, class-validator, Passport JWT |
| Database | PostgreSQL (Neon) with Prisma 6 |
| Testing | Jest (unit), supertest (end-to-end) |
| Hosting | Vercel (frontend), Render (API), Neon (database) |

## Local Setup

Requirements: Node 20+, a PostgreSQL database (a free Neon project works).

### API

~~~bash
cd api
npm install
cp .env.example .env
~~~

Edit `api/.env` and set:

~~~
DATABASE_URL=your-postgres-connection-string
JWT_SECRET=a-long-random-string
PORT=3000
~~~

Then run:

~~~bash
npx prisma migrate deploy
npx prisma generate
npm run start:dev
~~~

The API runs on http://localhost:3000.

### Client

~~~bash
cd client
npm install
npm run dev
~~~

The client runs on http://localhost:5173 and calls the API at `http://localhost:3000` by default. To point it elsewhere, set `VITE_API_URL`.

## Tests

From the `api` folder:

~~~bash
npx jest                                  # unit tests
npx jest --config test/jest-e2e.json      # end-to-end tests (needs DATABASE_URL and JWT_SECRET)
~~~

Unit tests cover the fine calculator and the review rating logic with a mocked Prisma client. End-to-end tests cover registration, role checks, booking conflicts and review validation.

## API Overview

| Method | Route | Access |
|--------|-------|--------|
| POST | /auth/register, /auth/login | Public |
| GET | /books, /books/:id | Public |
| GET, POST | /books/:bookId/reviews | Public / logged in |
| DELETE | /reviews/:id | Review owner or librarian |
| POST | /borrow-requests | Logged in |
| GET | /borrow-requests/mine | Logged in |
| PATCH | /borrow-requests/:id, GET/PATCH /admin/borrow-requests | Librarian |
| POST | /bookings | Logged in |
| GET | /bookings/mine, /spaces | Logged in |
| GET | /admin/bookings | Librarian |

## Screenshots

![Books page](docs/screenshots/books.png)
![Book details and reviews](docs/screenshots/reviews.png)
![Reading list](docs/screenshots/reading-list.png)

## Notes

- The Book a Space page is a front-end form only. The booking API exists and is tested, but the page is not connected to it.
- New accounts are always created as regular users. A librarian is made by changing the user's role in the database.
- Deployment steps and the problems solved along the way are in [DEPLOYMENT.md](DEPLOYMENT.md).
- The `web/` folder is a separate Next.js project from another assignment. It is not part of the library system and is not deployed with it.
