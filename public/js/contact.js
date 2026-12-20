/* =========================================================
   contact.js — features of the Contact page (contact.html)
   R4 · Booking form validation ..... Bekbol
   Character counter ................ Bekbol
   Form saves to the server ......... Bekbol (final project)
   ========================================================= */


/* ---------- R4 · Booking form validation (Bekbol) ----------
   When the form is submitted, JavaScript checks every field.
   The page does not reload (preventDefault). A wrong field gets a red
   border and a message right under it. When everything is correct,
   the booking is sent to the server (see sendBooking below). */
const form = document.querySelector("#booking-form");
const successMessage = document.querySelector("#form-success");

const nameInput = document.querySelector("#name");
const phoneInput = document.querySelector("#phone");
const emailInput = document.querySelector("#email");
const dateInput = document.querySelector("#date");
const timeInput = document.querySelector("#time");
const guestsSelect = document.querySelector("#guests");
const agreeCheckbox = document.querySelector("#agree");

const PHONE_PATTERN = /^(\+7|8)\d{10}$/;               // +77001234567 or 87001234567
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;    // something@something.something

// today's date as "YYYY-MM-DD" (the same format the date input uses)
function getTodayString() {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${today.getFullYear()}-${month}-${day}`;
}

// the calendar does not offer days in the past
dateInput.min = getTodayString();

// show a message under a field (or remove it when message is "")
function showError(field, message) {
  const errorElement = document.querySelector(`#${field.id}-error`);
  errorElement.textContent = message;
  field.classList.toggle("invalid", message !== "");
}

// check all fields; returns true when the form is correct
function validateForm() {
  let isValid = true;

  // 1. name: not empty (only spaces count as empty), at least 2 letters
  const name = nameInput.value.trim();
  if (name === "") {
    showError(nameInput, "Please enter your name.");
    isValid = false;
  } else if (name.length < 2) {
    showError(nameInput, "The name is too short.");
    isValid = false;
  } else {
    showError(nameInput, "");
  }

  // 2. phone: required, Kazakhstan format; spaces, dashes and brackets are allowed
  const phone = phoneInput.value.replace(/[\s()-]/g, "");
  if (phone === "") {
    showError(phoneInput, "Please enter your phone number.");
    isValid = false;
  } else if (!PHONE_PATTERN.test(phone)) {
    showError(phoneInput, "Enter a phone like +7 700 123 45 67.");
    isValid = false;
  } else {
    showError(phoneInput, "");
  }

  // 3. email: not required, but if it is filled it must look like an email
  const email = emailInput.value.trim();
  if (email !== "" && !EMAIL_PATTERN.test(email)) {
    showError(emailInput, "Enter an email like name@mail.kz.");
    isValid = false;
  } else {
    showError(emailInput, "");
  }

  // 4. date: required and not in the past (topic check)
  if (dateInput.value === "") {
    showError(dateInput, "Please choose a date.");
    isValid = false;
  } else if (dateInput.value < getTodayString()) {
    showError(dateInput, "Choose a date from today on.");
    isValid = false;
  } else {
    showError(dateInput, "");
  }

  // 5. time: required and inside the opening hours
  if (timeInput.value === "") {
    showError(timeInput, "Please choose a time.");
    isValid = false;
  } else if (timeInput.value < "10:00" || timeInput.value > "23:00") {
    showError(timeInput, "We take bookings from 10:00 to 23:00.");
    isValid = false;
  } else {
    showError(timeInput, "");
  }

  // 6. guests: one option must be chosen
  if (guestsSelect.value === "") {
    showError(guestsSelect, "Please choose the number of guests.");
    isValid = false;
  } else {
    showError(guestsSelect, "");
  }

  // 7. the agreement checkbox must be checked
  if (!agreeCheckbox.checked) {
    showError(agreeCheckbox, "Please agree to the processing of your data.");
    isValid = false;
  } else {
    showError(agreeCheckbox, "");
  }

  return isValid;
}

// show the green success message or the red error message above the form
function showFormStatus(text, isError) {
  successMessage.textContent = text; // textContent: visitor text is never run as HTML
  successMessage.classList.toggle("form__success--error", isError);
  successMessage.hidden = false;
  successMessage.scrollIntoView({ behavior: "smooth", block: "center" });
}

/* ---------- Final project: the form saves to the server (Bekbol) ----------
   After the browser check passes, the booking is sent with
   fetch + POST + JSON to /api/bookings. The server checks it again
   and saves it in the "bookings" table of the database. */
const submitButton = form.querySelector(".form__submit");

async function sendBooking(data) {
  const response = await fetch("/api/bookings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),      // JS object → JSON text
  });
  const answer = await response.json();
  if (!response.ok) {
    throw new Error(answer.error);   // the server's 400 / 500 message
  }
  return answer;                     // the saved booking, with its id
}

form.addEventListener("submit", async (event) => {
  event.preventDefault(); // stop the page from reloading
  successMessage.hidden = true;

  if (!validateForm()) {
    // move the cursor to the first wrong field
    const firstInvalid = form.querySelector(".invalid");
    firstInvalid.focus();
    return;
  }

  // collect the form values into one object
  const data = {
    name: nameInput.value.trim(),
    phone: phoneInput.value.trim(),
    email: emailInput.value.trim(),
    date: dateInput.value,
    time: timeInput.value,
    guests: guestsSelect.value,
    place: form.querySelector('input[name="place"]:checked').value,
    message: messageInput.value.trim(),
  };

  submitButton.disabled = true;      // no double sending while we wait
  submitButton.textContent = "Sending…";

  try {
    const booking = await sendBooking(data);
    showFormStatus(
      `Thank you, ${booking.name}! Booking #${booking.id} for ${booking.booking_date} at ${data.time} is saved. We will call you to confirm.`,
      false
    );
    form.reset();
    updateCounter(); // the message is empty again -> "0 / 300"
  } catch (error) {
    // "Failed to fetch" = the server is not running
    const text = error.message === "Failed to fetch"
      ? "The server is not answering. Please try again later or call us."
      : error.message;
    showFormStatus(`Sorry, the booking was not saved: ${text}`, true);
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Send Request";
  }
});

// when the visitor fixes a field, its red message disappears
form.addEventListener("input", (event) => {
  if (event.target.classList.contains("invalid")) {
    showError(event.target, "");
  }
});


/* ---------- Character counter (Bekbol) ----------
   Under "Special request" the counter shows "35 / 300" while typing.
   From 260 characters it turns gold, at 300 it turns red. */
const messageInput = document.querySelector("#message");
const messageCounter = document.querySelector("#message-counter");
const MAX_LENGTH = 300;
const WARN_LENGTH = 260;

function updateCounter() {
  const length = messageInput.value.length;
  messageCounter.textContent = `${length} / ${MAX_LENGTH}`;
  messageCounter.classList.toggle("warn", length >= WARN_LENGTH);
  messageCounter.classList.toggle("limit", length >= MAX_LENGTH);

  if (length >= MAX_LENGTH) {
    messageCounter.textContent += " — limit reached";
  }
}

messageInput.addEventListener("input", updateCounter);
