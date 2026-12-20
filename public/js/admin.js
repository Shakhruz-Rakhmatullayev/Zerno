/* =========================================================
   admin.js — the Admin page (admin.html)   (Zhadyra)
   Block 1 · list of bookings ....... GET    /api/bookings
   Block 2 · add a dish ............. POST   /api/dishes
   Block 3 · dishes + Delete ........ GET    /api/dishes
                                      DELETE /api/dishes/:id
   Visitor text is always shown with textContent, never innerHTML.
   ========================================================= */


/* ---------- Shared helper ---------- */

// the login has ended (401) → back to the login page
function goToLoginIfNeeded(response) {
  if (response.status === 401) {
    window.location.replace("/login.html");
    throw new Error("Please log in again.");
  }
}

// GET a URL and return the JSON; throws an Error with the server's message
async function getJSON(url) {
  const response = await fetch(url);
  goToLoginIfNeeded(response);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error);
  }
  return data;
}

// 3200 -> "3 200 ₸"
function formatPrice(price) {
  return price.toLocaleString("ru-RU") + " ₸";
}

// a table cell with plain text
function createCell(text) {
  const cell = document.createElement("td");
  cell.textContent = text;
  return cell;
}


/* ---------- Block 1 · Bookings from visitors ----------
   Loads all bookings from the server and shows one table row each. */
const bookingsTable = document.querySelector("#bookings-table");
const bookingsBody = document.querySelector("#bookings-body");
const bookingsStatus = document.querySelector("#bookings-status");
const bookingsCount = document.querySelector("#bookings-count");
const refreshButton = document.querySelector("#bookings-refresh");

const PLACE_NAMES = { hall: "Main hall", terrace: "Terrace", vip: "VIP room" };

function renderBookings(bookings) {
  bookingsBody.textContent = "";
  bookingsCount.textContent = `(${bookings.length})`;

  if (bookings.length === 0) {
    bookingsStatus.textContent = "No bookings yet. They appear here when visitors send the form.";
    bookingsStatus.hidden = false;
    bookingsTable.hidden = true;
    return;
  }

  bookings.forEach((booking) => {
    const row = document.createElement("tr");
    const sentAt = new Date(booking.created_at).toLocaleString("en-GB", {
      day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit",
    });
    row.append(
      createCell(booking.id),
      createCell(booking.name),
      createCell(booking.phone),
      createCell(`${booking.booking_date} ${booking.booking_time.slice(0, 5)}`), // "19:30:00" → "19:30"
      createCell(booking.guests),
      createCell(PLACE_NAMES[booking.place]),
      createCell(booking.message || "—"),
      createCell(sentAt)
    );
    bookingsBody.append(row);
  });

  bookingsStatus.hidden = true;
  bookingsTable.hidden = false;
}

async function loadBookings() {
  bookingsStatus.textContent = "Loading bookings…";
  bookingsStatus.classList.remove("admin-status--error");
  bookingsStatus.hidden = false;
  try {
    const bookings = await getJSON("/api/bookings");
    renderBookings(bookings);
  } catch (error) {
    bookingsTable.hidden = true;
    bookingsStatus.textContent = `Could not load the bookings: ${error.message}`;
    bookingsStatus.classList.add("admin-status--error");
  }
}

refreshButton.addEventListener("click", loadBookings);


/* ---------- Block 3 · Dishes on the menu, each with a Delete button ---------- */
const dishesList = document.querySelector("#dishes-list");
const dishesStatus = document.querySelector("#dishes-status");
const dishesCount = document.querySelector("#dishes-count");

function createDishRow(dish) {
  const item = document.createElement("li");
  item.classList.add("admin-dish");

  const image = document.createElement("img");
  image.src = dish.image;
  image.alt = dish.name;

  const info = document.createElement("div");
  const name = document.createElement("strong");
  name.textContent = dish.name;
  const meta = document.createElement("span");
  meta.textContent = `${dish.category} · ${formatPrice(dish.price)}`;
  info.append(name, meta);

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.classList.add("admin-dish__delete");
  deleteButton.dataset.id = dish.id;
  deleteButton.dataset.name = dish.name;
  deleteButton.textContent = "Delete";

  item.append(image, info, deleteButton);
  return item;
}

function renderDishes(dishes) {
  dishesList.textContent = "";
  dishesCount.textContent = `(${dishes.length})`;
  dishesStatus.hidden = dishes.length > 0;
  if (dishes.length === 0) {
    dishesStatus.textContent = "The menu is empty. Add the first dish.";
  }
  dishes.forEach((dish) => dishesList.append(createDishRow(dish)));
}

async function loadDishes() {
  dishesStatus.textContent = "Loading dishes…";
  dishesStatus.classList.remove("admin-status--error");
  dishesStatus.hidden = false;
  try {
    const dishes = await getJSON("/api/dishes");
    renderDishes(dishes);
  } catch (error) {
    dishesStatus.textContent = `Could not load the dishes: ${error.message}`;
    dishesStatus.classList.add("admin-status--error");
  }
}

// DELETE /api/dishes/:id → 204 (deleted) or 404 (not found)
async function deleteDish(id) {
  const response = await fetch(`/api/dishes/${id}`, { method: "DELETE" });
  goToLoginIfNeeded(response);
  if (response.status === 404) {
    throw new Error("This dish was already deleted.");
  }
  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.error);
  }
}

// one listener for all Delete buttons (event delegation)
dishesList.addEventListener("click", async (event) => {
  const button = event.target.closest(".admin-dish__delete");
  if (!button) {
    return;
  }
  if (!confirm(`Delete "${button.dataset.name}" from the menu?`)) {
    return;
  }

  button.disabled = true;
  try {
    await deleteDish(button.dataset.id);
  } catch (error) {
    alert(error.message);
  }
  loadDishes(); // show the list as it is in the database now
});


/* ---------- Block 2 · Add a dish ----------
   A quick check in the browser, then POST to the server.
   The server checks again and answers 201 (saved) or 400 (with a message). */
const dishForm = document.querySelector("#dish-form");
const dishFormStatus = document.querySelector("#dish-form-status");
const addButton = dishForm.querySelector(".form__submit");

function showDishFormStatus(text, isError) {
  dishFormStatus.textContent = text;
  dishFormStatus.classList.toggle("form__success--error", isError);
  dishFormStatus.hidden = false;
}

function validateDishForm(dish) {
  if (dish.name === "") return "Please enter the name of the dish.";
  if (dish.category === "") return "Please choose a category.";
  if (!Number.isInteger(dish.price) || dish.price <= 0) return "The price must be a whole number above 0.";
  if (dish.description === "") return "Please write a short description.";
  return "";
}

dishForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const dish = {
    name: dishForm.elements.name.value.trim(),
    category: dishForm.elements.category.value,
    price: Number(dishForm.elements.price.value),
    description: dishForm.elements.description.value.trim(),
    details: dishForm.elements.details.value.trim(),
    weight: dishForm.elements.weight.value.trim(),
    tag: dishForm.elements.tag.value,
    image: dishForm.elements.image.value,
  };

  const problem = validateDishForm(dish);
  if (problem !== "") {
    showDishFormStatus(problem, true);
    return;
  }

  addButton.disabled = true;
  try {
    const response = await fetch("/api/dishes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dish),
    });
    goToLoginIfNeeded(response);
    const answer = await response.json();
    if (!response.ok) {
      throw new Error(answer.error);
    }
    showDishFormStatus(`“${answer.name}” is added to the menu (dish #${answer.id}).`, false);
    dishForm.reset();
    loadDishes();
  } catch (error) {
    showDishFormStatus(`Not saved: ${error.message}`, true);
  } finally {
    addButton.disabled = false;
  }
});


/* ---------- Log Out button ---------- */
document.querySelector("#logout").addEventListener("click", async () => {
  try {
    const response = await fetch("/api/logout", { method: "POST" });
    if (!response.ok) {
      throw new Error("The server did not log you out.");
    }
    window.location.replace("/login.html");
  } catch (error) {
    alert("Could not log out. Please try again.");
  }
});


/* ---------- Start: load both lists when the page opens ---------- */
loadBookings();
loadDishes();
