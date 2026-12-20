# ZERNO — Restaurant Website

ZERNO is the website of a Central Asian restaurant in Almaty. Guests can browse the menu (search, filter, sort, dish details), look at the gallery and book a table online. Staff use a hidden admin page to see the bookings and to add or remove dishes. The site was built with HTML and CSS (Midterm 1), made interactive with vanilla JavaScript (Midterm 2), and now has its own **Node.js + Express server** and a **PostgreSQL database** (final project). The menu cards and the bookings are stored in the database, so they survive a server restart.

**Live site:** https://zerno-five.vercel.app

**Course:** Fundamentals of Web Technologies (CSS 2001) · **Stack:** HTML, CSS, vanilla JavaScript, Node.js, Express 5, PostgreSQL

---

## 1. Team and who did what

| Member | Final project (server + database) | Midterm 2 features |
|--------|-----------------------------------|--------------------|
| **Shakhruz** | Server setup in `server.js` (middleware, static site, 404 for unknown routes), database connection `db.js`, `.env` / `.env.example` | R1 Burger menu · Scroll-to-top |
| **Kairat** | Database: `database/schema.sql` (2 tables, types, rules) and `database/seed.sql` (12 real dishes) | R2 Dark/light theme · FAQ accordion |
| **Altynbek** | Routes `GET / POST / DELETE /api/dishes`; menu cards load from the server (`js/menu.js`) | R3 Cards + search + filter · Sort |
| **Bekbol** | Routes `POST / GET /api/bookings` with server validation; the booking form sends with `fetch` POST (`js/contact.js`) | R4 Form validation · Character counter |
| **Zhadyra** | Admin page `admin.html` + `js/admin.js` (bookings list, add dish, delete dish); slides `docs/presentation.pdf` | Dish modal · Gallery slider |

Every file and every feature starts with a comment naming its owner.

## 2. Fixes table (Part 1)

| Feedback (what was wrong) | What we changed | File(s) |
|---------------------------|-----------------|---------|
| No mistakes in the Midterm feedback | — | — |

## 3. How to run it on a new computer

You need **Node.js 20+** and **PostgreSQL** (Postgres.app on Mac, or the installer from postgresql.org).

1. **Get the code** and open the folder in a terminal:
   ```bash
   git clone https://github.com/Shakhruz-Rakhmatullayev/Zerno.git
   cd Zerno
   ```
2. **Install the packages** (Express, pg, dotenv go into `node_modules/`):
   ```bash
   npm install
   ```
3. **Create the settings file.** Copy the example and write your own PostgreSQL user and password into `.env`:
   ```bash
   cp .env.example .env
   ```
4. **Create the database** and fill it (tables + 12 dishes):
   ```bash
   createdb zerno
   npm run db:setup
   ```
   (`db:setup` runs `database/schema.sql` and then `database/seed.sql`. Run it again any time to rebuild the database from nothing.)
   If your user needs a password, use: `psql -U postgres -d zerno -f database/schema.sql -f database/seed.sql`
5. **Start the server:**
   ```bash
   npm run dev
   ```
   The terminal shows `Server running at http://localhost:3000`.
6. **Open** http://localhost:3000 — the website. The admin page is http://localhost:3000/admin.html (not in the menu). It opens the login page first: use `ADMIN_USER` and `ADMIN_PASSWORD` from `.env`.

> Open the site through the server (localhost:3000), not with Live Server or by double-clicking — otherwise `/api/...` does not exist and the menu shows its error message.

## 4. API

All routes answer with JSON. POST routes check the data again on the server.

| Method | Route | What it does | Answer |
|--------|-------|--------------|--------|
| GET | `/api/dishes` | all dishes (optional `?category=grill`) | `200` + array |
| POST | `/api/dishes` | adds a dish (admin login) | `201` + the new dish / `400` + `{ "error": … }` |
| DELETE | `/api/dishes/:id` | deletes a dish (admin login) | `204` / `404` |
| POST | `/api/login` | checks the admin name and password | `204` + login cookie (8 hours) / `401` |
| POST | `/api/logout` | ends the admin login | `204` |
| POST | `/api/bookings` | saves a booking from the Contact form | `201` + the saved booking / `400` + `{ "error": … }` |
| GET | `/api/bookings` | all bookings, newest first (admin login) | `200` + array |

Routes marked “admin login” answer `401` without the login cookie. Any other `/api/...` → `404 { "error": "Route not found." }`. A database error is written to the terminal with `console.error` and the visitor gets `500` with a short JSON message.

## 5. The database — two tables

### `dishes` — the menu cards

| Field | Type | Rules |
|-------|------|-------|
| `id` | `SERIAL` | primary key |
| `name` | `VARCHAR(100)` | `NOT NULL` |
| `category` | `VARCHAR(30)` | `NOT NULL`, one of starters / mains / grill / drinks |
| `price` | `INTEGER` | `NOT NULL`, `CHECK (price > 0)` — tenge |
| `image` | `VARCHAR(255)` | `NOT NULL`, default `images/dishes.jpg` |
| `description` | `TEXT` | `NOT NULL` — short text on the card |
| `details` | `TEXT` | long text in the “Details” window |
| `weight` | `VARCHAR(30)` | portion, e.g. “400 g” |
| `tag` | `VARCHAR(20)` | "", “Hit” or “New” |
| `created_at` | `TIMESTAMP` | default `NOW()` |

### `bookings` — what visitors send with the form

| Field | Type | Rules |
|-------|------|-------|
| `id` | `SERIAL` | primary key |
| `name` | `VARCHAR(100)` | `NOT NULL`, at least 2 characters |
| `phone` | `VARCHAR(20)` | `NOT NULL` |
| `email` | `VARCHAR(120)` | not required |
| `booking_date` | `DATE` | `NOT NULL` |
| `booking_time` | `TIME` | `NOT NULL`, between 10:00 and 23:00 |
| `guests` | `VARCHAR(10)` | `NOT NULL`, one of 1-2 / 3-4 / 5-8 / 9+ |
| `place` | `VARCHAR(20)` | hall / terrace / vip |
| `message` | `TEXT` | at most 300 characters |
| `created_at` | `TIMESTAMP` | default `NOW()` — when it was sent |

Every query with visitor data uses placeholders (`$1, $2 …`), so visitor text can never change the SQL command (no SQL injection). The database password is only in `.env`, which is in `.gitignore`.

## 6. Midterm 2 features (still working)

| Feature | Owner | Page | File |
|---------|-------|------|------|
| R1 · Burger menu | Shakhruz | all | `public/js/common.js` |
| Scroll-to-top button | Shakhruz | all | `public/js/common.js` |
| R2 · Dark/light theme in `localStorage` | Kairat | all | `public/js/common.js` |
| FAQ accordion | Kairat | About | `public/js/about.js` |
| R3 · Cards from the server + search + filter | Altynbek | Menu | `public/js/menu.js` |
| Sort by price / name | Altynbek | Menu | `public/js/menu.js` |
| R4 · Form validation (+ now saves to the server) | Bekbol | Contact | `public/js/contact.js` |
| Character counter | Bekbol | Contact | `public/js/contact.js` |
| Dish details modal | Zhadyra | Menu | `public/js/menu.js` |
| Gallery slider | Zhadyra | Gallery | `public/js/gallery.js` |

## Folder structure

```
Zerno/
├── server.js            Express server, 5 routes
├── db.js                PostgreSQL connection (settings from .env)
├── auth.js              admin login, login cookie, check for admin routes
├── views/
│   └── admin.html       admin page (not in the menu, opens after login)
├── package.json         packages + scripts (npm run dev, npm run db:setup)
├── .env.example         setting names with fake values (the real .env is not on GitHub)
├── .gitignore           node_modules/, .env
├── database/
│   ├── schema.sql       creates the 2 tables
│   └── seed.sql         12 real dishes
├── docs/
│   └── presentation.pdf slides for the pitch
└── public/              the website (served by Express)
    ├── index.html, menu.html, about.html, gallery.html, contact.html
    ├── login.html       admin login page
    ├── css/style.css
    ├── js/              common.js, menu.js, about.js, gallery.js, contact.js, login.js, admin.js
    └── images/
```
