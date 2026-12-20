/* =========================================================
   server.js — the ZERNO back end (Node.js + Express + PostgreSQL)
   Start:  npm run dev   →   http://localhost:3000

   Server setup, 404 and 500 handling ...... Shakhruz
   /api/dishes   (GET, POST, DELETE) ....... Altynbek
   /api/bookings (POST, GET) ............... Bekbol
   ========================================================= */
require("dotenv").config();          // reads .env into process.env
const fs = require("fs");
const path = require("path");
const express = require("express");
const pool = require("./db");
const { requireAdmin, login, logout } = require("./auth");

const app = express();
const PORT = process.env.PORT || 3000;


/* ---------- Middleware (Shakhruz) ---------- */
app.use(express.json());              // JSON body of a POST → req.body
app.use(express.static("public"));    // serves the website from public/


// On Vercel the address "/" comes to this server, not to public/,
// so we send the visitor to the home page (on our computers express.static does it)
app.get("/", (req, res) => {
  res.redirect("/index.html");
});


/* ---------- Admin page — only after login ----------
   admin.html is in views/, not in public/: Vercel sends every file
   in public/ to anybody, without asking this server. */
const adminPage = fs.readFileSync(path.join(__dirname, "views", "admin.html"), "utf8");

app.get(["/admin", "/admin.html"], requireAdmin, (req, res) => {
  res.type("html").send(adminPage);
});

app.post("/api/login", login);      // login.html sends the name and password here
app.post("/api/logout", logout);    // the "Log Out" button


/* ---------- Shared rules ---------- */
const CATEGORIES = ["starters", "mains", "grill", "drinks"];
const TAGS = ["", "Hit", "New"];
const GUESTS = ["1-2", "3-4", "5-8", "9+"];
const PLACES = ["hall", "terrace", "vip"];
const PHONE_PATTERN = /^(\+7|8)\d{10}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const IMAGE_PATTERN = /^images\/[\w-]+\.(jpg|jpeg|png|webp)$/;

// "  text  " → "text"; anything that is not a string → ""
function clean(value) {
  return typeof value === "string" ? value.trim() : "";
}

// today's date in Almaty as "YYYY-MM-DD" (a server online runs in UTC time)
function getTodayString() {
  const parts = new Intl.DateTimeFormat("en", {
    timeZone: "Asia/Almaty", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(new Date());
  const get = (type) => parts.find((part) => part.type === type).value;
  return `${get("year")}-${get("month")}-${get("day")}`;
}


/* =========================================================
   DISHES — the menu cards   (Altynbek)
   ========================================================= */

// GET /api/dishes — all dishes (optional filter: /api/dishes?category=grill)
app.get("/api/dishes", async (req, res) => {
  try {
    const category = req.query.category;
    let result;
    if (category) {
      result = await pool.query(
        "SELECT * FROM dishes WHERE category = $1 ORDER BY id",
        [category]
      );
    } else {
      result = await pool.query("SELECT * FROM dishes ORDER BY id");
    }
    res.json(result.rows);
  } catch (error) {
    console.error("GET /api/dishes failed:", error.message);
    res.status(500).json({ error: "Could not load the dishes. Please try again later." });
  }
});

// POST /api/dishes — add a dish (admin page). The server checks the data again.
app.post("/api/dishes", requireAdmin, async (req, res) => {
  const body = req.body || {};      // no JSON body → {} instead of undefined
  const name = clean(body.name);
  const category = clean(body.category);
  const price = Number(body.price);
  const description = clean(body.description);
  const details = clean(body.details);
  const weight = clean(body.weight);
  const tag = clean(body.tag);
  const image = clean(body.image) || "images/dishes.jpg";

  if (name === "") {
    return res.status(400).json({ error: "Name is required." });
  }
  if (name.length > 100) {
    return res.status(400).json({ error: "Name must be at most 100 characters." });
  }
  if (!CATEGORIES.includes(category)) {
    return res.status(400).json({ error: "Category must be starters, mains, grill or drinks." });
  }
  if (!Number.isInteger(price) || price <= 0) {
    return res.status(400).json({ error: "Price must be a whole number greater than 0." });
  }
  if (description === "") {
    return res.status(400).json({ error: "Description is required." });
  }
  if (!TAGS.includes(tag)) {
    return res.status(400).json({ error: "Tag must be empty, Hit or New." });
  }
  if (!IMAGE_PATTERN.test(image)) {
    return res.status(400).json({ error: "Image must be a file from the images/ folder." });
  }

  try {
    // $1, $2 … are placeholders: the values are sent separately,
    // so visitor text can never change the SQL command (no SQL injection)
    const result = await pool.query(
      `INSERT INTO dishes (name, category, price, image, description, details, weight, tag)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [name, category, price, image, description, details, weight, tag]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("POST /api/dishes failed:", error.message);
    res.status(500).json({ error: "Could not save the dish. Please try again later." });
  }
});

// DELETE /api/dishes/:id — delete one dish (admin page)
app.delete("/api/dishes/:id", requireAdmin, async (req, res) => {
  const id = Number(req.params.id);   // "7" → 7
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(404).json({ error: "Dish not found." });
  }

  try {
    const result = await pool.query("DELETE FROM dishes WHERE id = $1", [id]);
    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Dish not found." });
    }
    res.status(204).end();            // deleted, nothing to send back
  } catch (error) {
    console.error("DELETE /api/dishes failed:", error.message);
    res.status(500).json({ error: "Could not delete the dish. Please try again later." });
  }
});


/* =========================================================
   BOOKINGS — what visitors send with the form   (Bekbol)
   ========================================================= */

// POST /api/bookings — save a table booking. Same checks as in the browser.
app.post("/api/bookings", async (req, res) => {
  const body = req.body || {};
  const name = clean(body.name);
  const phone = clean(body.phone).replace(/[\s()-]/g, "");
  const email = clean(body.email);
  const date = clean(body.date);
  const time = clean(body.time);
  const guests = clean(body.guests);
  const place = clean(body.place) || "hall";
  const message = clean(body.message);

  if (name === "") {
    return res.status(400).json({ error: "Name is required." });
  }
  if (name.length < 2 || name.length > 100) {
    return res.status(400).json({ error: "Name must be 2 to 100 characters." });
  }
  if (!PHONE_PATTERN.test(phone)) {
    return res.status(400).json({ error: "Enter a phone like +7 700 123 45 67." });
  }
  if (email !== "" && !EMAIL_PATTERN.test(email)) {
    return res.status(400).json({ error: "Enter an email like name@mail.kz." });
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return res.status(400).json({ error: "Date is required." });
  }
  if (date < getTodayString()) {
    return res.status(400).json({ error: "Choose a date from today on." });
  }
  if (!/^\d{2}:\d{2}$/.test(time) || time < "10:00" || time > "23:00") {
    return res.status(400).json({ error: "We take bookings from 10:00 to 23:00." });
  }
  if (!GUESTS.includes(guests)) {
    return res.status(400).json({ error: "Please choose the number of guests." });
  }
  if (!PLACES.includes(place)) {
    return res.status(400).json({ error: "Place must be hall, terrace or vip." });
  }
  if (message.length > 300) {
    return res.status(400).json({ error: "The special request can be at most 300 characters." });
  }

  try {
    const result = await pool.query(
      `INSERT INTO bookings (name, phone, email, booking_date, booking_time, guests, place, message)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [name, phone, email, date, time, guests, place, message]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("POST /api/bookings failed:", error.message);
    res.status(500).json({ error: "Could not save your booking. Please try again later." });
  }
});

// GET /api/bookings — all bookings, newest first (admin page)
app.get("/api/bookings", requireAdmin, async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM bookings ORDER BY created_at DESC");
    res.json(result.rows);
  } catch (error) {
    console.error("GET /api/bookings failed:", error.message);
    res.status(500).json({ error: "Could not load the bookings. Please try again later." });
  }
});


/* ---------- Unknown API route → 404 with JSON (Shakhruz) ---------- */
app.use("/api", (req, res) => {
  res.status(404).json({ error: "Route not found." });
});


app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

module.exports = app;   // Vercel uses the app from here
