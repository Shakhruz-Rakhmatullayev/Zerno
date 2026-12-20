/* =========================================================
   db.js — the connection to PostgreSQL   (Shakhruz)
   The settings come from .env (process.env), so the password
   is never written in the code and never goes to GitHub.
   ========================================================= */
const { Pool, types } = require("pg");

// a DATE column comes back as the text "2026-12-24", not as a JS Date
// (a JS Date would move the day because of the time zone)
types.setTypeParser(1082, (value) => value);

// a Pool keeps a few open connections and reuses them for every query
// online: one address in DATABASE_URL (from Neon) · on our computers: the DB_... settings
const settings = process.env.DATABASE_URL
  ? { connectionString: process.env.DATABASE_URL }
  : {
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
    };

const pool = new Pool(settings);

// a lost idle connection must not stop the server
pool.on("error", (error) => console.error("Database connection lost:", error.message));

module.exports = pool;
