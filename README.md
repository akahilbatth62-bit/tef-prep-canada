# TEF Prep Canada

Practice website for the TEF Canada French exam: student accounts, timed reading and listening practice with instant scoring, writing and speaking tasks, teacher feedback on writing, an NCLC calculator, and an admin panel.

## Features

- **Students:** sign up, log in, practise reading and listening (graded with explanations), submit writing, use speaking timers, see score history and feedback on the dashboard.
- **Free vs Premium:** free accounts get a starter set; Premium unlocks every question and task. The admin switches Premium on per user.
- **Admin:** overview stats, users (Premium on/off, disable, delete), question bank (add/edit/delete), writing submissions (feedback), contact messages.
- **Security:** scrypt password hashing, HttpOnly session cookies, CSRF tokens on every form, login rate limiting, escaped output.

## Stack

Node.js 22 with no web framework. PostgreSQL in production (`DATABASE_URL`), built-in `node:sqlite` for local development and tests.

## Run locally

```bash
npm run dev        # http://localhost:3000, admin email admin@example.com
npm test           # 10 integration tests
```

## Environment variables

| Name | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string (production) |
| `ADMIN_EMAIL` | The account that signs up with this email becomes the admin |
| `SESSION_SECRET` | Random string used to sign short-lived messages |
| `NODE_ENV` | `production` turns on secure cookies |

## Deploy on Render

Web service: build `npm install`, start `npm start`, Node 22. Add a PostgreSQL database and set the variables above.
