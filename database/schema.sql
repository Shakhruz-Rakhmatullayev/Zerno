-- =========================================================
-- schema.sql — creates the 2 tables of the ZERNO database   (Kairat)
-- Run:  psql -d zerno -f database/schema.sql
-- It starts from nothing: old tables are dropped first.
-- =========================================================

DROP TABLE IF EXISTS bookings;
DROP TABLE IF EXISTS dishes;


-- ---------- Table 1: dishes (the menu cards) ----------
CREATE TABLE dishes (
  id          SERIAL       PRIMARY KEY,                       -- 1, 2, 3 … given by the database
  name        VARCHAR(100) NOT NULL,
  category    VARCHAR(30)  NOT NULL
              CHECK (category IN ('starters', 'mains', 'grill', 'drinks')),
  price       INTEGER      NOT NULL CHECK (price > 0),         -- in tenge, whole numbers
  image       VARCHAR(255) NOT NULL DEFAULT 'images/dishes.jpg',
  description TEXT         NOT NULL,                           -- short text on the card
  details     TEXT         NOT NULL DEFAULT '',                -- long text in the modal
  weight      VARCHAR(30)  NOT NULL DEFAULT '',                -- "400 g", "1 L", "Teapot"
  tag         VARCHAR(20)  NOT NULL DEFAULT '',                -- "", "Hit" or "New"
  created_at  TIMESTAMP    NOT NULL DEFAULT NOW()
);


-- ---------- Table 2: bookings (what visitors send with the form) ----------
CREATE TABLE bookings (
  id           SERIAL       PRIMARY KEY,
  name         VARCHAR(100) NOT NULL CHECK (length(trim(name)) >= 2),
  phone        VARCHAR(20)  NOT NULL,
  email        VARCHAR(120) NOT NULL DEFAULT '',               -- not required in the form
  booking_date DATE         NOT NULL,
  booking_time TIME         NOT NULL
               CHECK (booking_time BETWEEN '10:00' AND '23:00'),
  guests       VARCHAR(10)  NOT NULL
               CHECK (guests IN ('1-2', '3-4', '5-8', '9+')),
  place        VARCHAR(20)  NOT NULL DEFAULT 'hall'
               CHECK (place IN ('hall', 'terrace', 'vip')),
  message      TEXT         NOT NULL DEFAULT ''
               CHECK (length(message) <= 300),
  created_at   TIMESTAMP    NOT NULL DEFAULT NOW()             -- when the visitor sent it
);
