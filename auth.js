/* =========================================================
   auth.js — the login for the admin page and the admin API routes
   1. login.html sends the name and password to POST /api/login.
   2. If they are right, the browser gets a signed cookie for 8 hours.
   3. requireAdmin checks this cookie before every admin route.
   The name and password come from .env (ADMIN_USER, ADMIN_PASSWORD).
   ========================================================= */
const crypto = require("crypto");

const COOKIE_NAME = "zerno_admin";
const SESSION_MS = 8 * 60 * 60 * 1000;   // 8 hours

const cookieOptions = {
  httpOnly: true,                        // JavaScript in the page cannot read it
  sameSite: "lax",                       // other websites cannot send it with POST / DELETE
  secure: Boolean(process.env.VERCEL),   // online: only over https
  path: "/",
};

// compares two texts in constant time (hashing makes the lengths equal)
function isSame(a, b) {
  const hashA = crypto.createHash("sha256").update(a).digest();
  const hashB = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function isSetUp() {
  return Boolean(process.env.ADMIN_USER && process.env.ADMIN_PASSWORD);
}

// The signature proves that this server made the cookie. The key is built from
// the secret settings, so a new admin password also ends all old logins.
function sign(text) {
  const key = JSON.stringify([
    process.env.ADMIN_USER,
    process.env.ADMIN_PASSWORD,
    process.env.DATABASE_URL || process.env.DB_PASSWORD || "",
  ]);
  return crypto.createHmac("sha256", key).update(text).digest("hex");
}

// finds our cookie in the header "a=1; zerno_admin=...; b=2"
function readCookie(req) {
  const parts = (req.headers.cookie || "").split(";").map((part) => part.trim());
  const found = parts.find((part) => part.startsWith(`${COOKIE_NAME}=`));
  return found ? found.slice(COOKIE_NAME.length + 1) : "";
}

// the cookie looks like "1797800000000.signature" (the number = when it ends)
function isLoggedIn(req) {
  const [expires, signature] = readCookie(req).split(".");
  if (!expires || !signature || !isSame(signature, sign(expires))) {
    return false;
  }
  return Number(expires) > Date.now();
}

// POST /api/login
function login(req, res) {
  res.set("Cache-Control", "no-store");
  if (!isSetUp()) {
    console.error("ADMIN_USER or ADMIN_PASSWORD is not set.");
    return res.status(503).json({ error: "The admin login is not set up." });
  }

  const body = req.body || {};
  const username = typeof body.username === "string" ? body.username.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const userOk = isSame(username, process.env.ADMIN_USER);
  const passwordOk = isSame(password, process.env.ADMIN_PASSWORD);
  if (!userOk || !passwordOk) {
    return res.status(401).json({ error: "Wrong username or password." });
  }

  const expires = String(Date.now() + SESSION_MS);
  res.cookie(COOKIE_NAME, `${expires}.${sign(expires)}`, { ...cookieOptions, maxAge: SESSION_MS });
  res.status(204).end();
}

// POST /api/logout
function logout(req, res) {
  res.set("Cache-Control", "no-store");
  res.clearCookie(COOKIE_NAME, cookieOptions);
  res.status(204).end();
}

// runs before every admin route
function requireAdmin(req, res, next) {
  res.set("Cache-Control", "no-store");   // never keep private answers in a cache

  // settings are missing → keep the admin page closed, not open
  if (!isSetUp()) {
    console.error("ADMIN_USER or ADMIN_PASSWORD is not set.");
    return res.status(503).json({ error: "The admin login is not set up." });
  }
  if (isLoggedIn(req)) {
    return next();
  }
  // a page → show the login page; an API route → answer 401
  if (!req.path.toLowerCase().startsWith("/api")) {
    return res.redirect("/login.html");
  }
  res.status(401).json({ error: "Please log in as admin." });
}

module.exports = { requireAdmin, login, logout };
