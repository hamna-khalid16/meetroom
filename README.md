# MeetRoom: Co-Working Desk & Room Booker

A workspace reservation system built with the MERN stack. Users book conference rooms and hot desks by the hour, and the server prevents double-booking.

**Intern:** Hamna Khalid (ZYNVEX-CERT-2228) | **Project Code:** MERN-06 | Zynvex Solutions, Batch 6

## Live Links

- Frontend: https://meetroom-seven.vercel.app/
- Backend API: https://meetroom-api.vercel.app
- GitHub: https://github.com/hamna-khalid16/meetroom 
## Tech Stack

React (Vite), React Router, Axios, Bootstrap 5, Node.js, Express.js, MongoDB Atlas (Mongoose), JWT, bcryptjs. Hosted free on Vercel (frontend and backend) with MongoDB Atlas M0.

## Features

- Register and login with JWT authentication and bcrypt password hashing
- Two roles: User and Admin (role-based routes on server and client)
- Admin manages rooms and desks (add, delete)
- Hourly availability grid (9:00 to 18:00) with date picker; booked and past slots are disabled
- Server-side double-booking prevention using an overlap check
- My Bookings page with cancellation
- Admin page showing all bookings with date, type and status filters
- Filters on rooms and desks by type and minimum capacity
- Form validation, success and error messages, responsive layout

## How double-booking is prevented

A new booking is saved only if no active booking exists for the same resource and date where
`existing.startTime < new.endTime` and `existing.endTime > new.startTime`.
Otherwise the API returns `409 This time slot is already booked`.

## Project Structure

    meetroom/
    ├── client/   (React frontend)
    └── server/   (Express API: models, routes, middleware)

## Run Locally

1. Clone the repo.
2. Backend: `cd server`, create a `.env` file with `PORT`, `MONGO_URI`, `JWT_SECRET`, then `npm install` and `npm run dev`.
3. Frontend: `cd client`, create `.env` with `VITE_API_URL=http://localhost:5000/api`, then `npm install` and `npm run dev`.
4. To create an admin, change a user's `role` to `admin` in MongoDB Atlas.

## API Endpoints

| Method | Endpoint | Access |
|---|---|---|
| POST | /api/auth/register | Public |
| POST | /api/auth/login | Public |
| GET | /api/resources | Logged in |
| POST, PUT, DELETE | /api/resources | Admin |
| POST | /api/bookings | Logged in |
| GET | /api/bookings/my | Logged in |
| GET | /api/bookings/availability | Logged in |
| PATCH | /api/bookings/:id/cancel | Owner or admin |
| GET | /api/bookings | Admin |

## Testing

(Yahan apni testing table paste karein: test, steps, expected result, pass/fail.)

## Known Limitations

- The overlap check runs in application code, not as a database constraint, so two requests at the exact same instant could in theory both pass.
- Bookings use fixed one-hour slots between 9:00 and 18:00.
- Admin accounts are created by editing the role in the database.