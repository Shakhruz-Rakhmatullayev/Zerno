/* =========================================================
   menu.js — features of the Menu page (menu.html)
   R3 · Cards from the server + search + filter ... Altynbek
   Sort by price or name .................... Altynbek
   Modal window with dish details ........... Zhadyra
   ========================================================= */


/* ---------- R3 · Cards from the server, with search and filter (Altynbek) ----------
   The dish cards are not written in HTML. They are loaded with fetch
   from our server (GET /api/dishes → PostgreSQL table "dishes")
   and created with createElement.
   The visitor can search by name and filter by category.
   When nothing matches, a message says so. */
const menuGrid = document.querySelector("#menu-grid");
const menuStatus = document.querySelector("#menu-status");
const searchInput = document.querySelector("#menu-search");
const filterButtons = document.querySelectorAll(".filter-btn");
const sortSelect = document.querySelector("#menu-sort");

const CATEGORY_NAMES = {
  starters: "Starters",
  mains: "Main Dishes",
  grill: "Grill",
  drinks: "Drinks",
};

let items = [];               // all dishes from the server
let currentCategory = "all";  // which filter button is active

// 3200 -> "3 200 ₸"
function formatPrice(price) {
  return price.toLocaleString("ru-RU") + " ₸";
}

// load the array of dishes from the server (fetch + async/await)
async function loadItems() {
  menuStatus.textContent = "Loading the menu…";
  try {
    const response = await fetch("/api/dishes");
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    items = await response.json();
    updateMenu();
  } catch (error) {
    // fetch itself fails when the server is stopped ("Failed to fetch")
    menuStatus.textContent = `Sorry, the menu could not be loaded (${error.message}). Please try again later.`;
    menuStatus.classList.add("menu-status--error");
  }
}

// build ONE card <article> for one dish object
function createCard(item) {
  const card = document.createElement("article");
  card.classList.add("menu-item");

  const image = document.createElement("img");
  image.src = item.image;
  image.alt = item.name;
  image.loading = "lazy";

  const body = document.createElement("div");
  body.classList.add("menu-item__body");

  const head = document.createElement("div");
  head.classList.add("menu-item__head");

  const title = document.createElement("h3");
  title.textContent = item.name;

  const price = document.createElement("span");
  price.classList.add("price");
  price.textContent = formatPrice(item.price);

  head.append(title, price);

  if (item.tag !== "") {
    const tag = document.createElement("span");
    tag.classList.add("tag");
    tag.textContent = item.tag;
    head.append(tag);
  }

  const description = document.createElement("p");
  description.textContent = item.description;

  // "Details" button — opens the modal (Zhadyra's feature below)
  const moreButton = document.createElement("button");
  moreButton.type = "button";
  moreButton.classList.add("menu-item__more");
  moreButton.dataset.id = item.id;
  moreButton.textContent = "Details →";

  body.append(head, description, moreButton);
  card.append(image, body);
  return card;
}

// show a list of dishes on the page, or the "nothing found" message
function renderCards(list) {
  menuGrid.textContent = ""; // remove the old cards

  if (list.length === 0) {
    const searchText = searchInput.value.trim();
    menuStatus.textContent = searchText === ""
      ? "There are no dishes in this category yet."
      : `Nothing found for “${searchText}”. Try another word or category.`;
    menuStatus.hidden = false;
    return;
  }

  menuStatus.hidden = true;
  list.forEach((item) => {
    menuGrid.append(createCard(item));
  });
}

// keep only the dishes that match the category AND the search text
function getVisibleItems() {
  const searchText = searchInput.value.trim().toLowerCase();

  return items.filter((item) => {
    const matchesCategory = currentCategory === "all" || item.category === currentCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchText)
      || item.description.toLowerCase().includes(searchText);
    return matchesCategory && matchesSearch;
  });
}

// filter -> sort -> render (called after every change)
function updateMenu() {
  const visibleItems = getVisibleItems();
  renderCards(sortItems(visibleItems));
}

// search: update the cards while the visitor types
searchInput.addEventListener("input", updateMenu);

// filter: one click on a category button
filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    filterButtons.forEach((btn) => btn.classList.remove("active"));
    button.classList.add("active");
    currentCategory = button.dataset.category;
    updateMenu();
  });
});


/* ---------- Sort by price or name (Altynbek) ----------
   The select sorts the visible cards by price or by name,
   in both directions. "Popular" keeps the order from the data file. */
function sortItems(list) {
  const sorted = [...list]; // copy, so the original array keeps its order

  switch (sortSelect.value) {
    case "price-asc":
      sorted.sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      sorted.sort((a, b) => b.price - a.price);
      break;
    case "name-asc":
      sorted.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case "name-desc":
      sorted.sort((a, b) => b.name.localeCompare(a.name));
      break;
    default:
      break; // "Popular": no sorting
  }
  return sorted;
}

sortSelect.addEventListener("change", updateMenu);


/* ---------- Modal window with dish details (Zhadyra) ----------
   "Details" on a card opens a window with the full description.
   It closes with the × button, a click outside the box and the Esc key. */
const modal = document.querySelector("#dish-modal");
const modalClose = document.querySelector("#modal-close");
const modalImage = document.querySelector("#modal-image");
const modalCategory = document.querySelector("#modal-category");
const modalTitle = document.querySelector("#modal-title");
const modalDetails = document.querySelector("#modal-details");
const modalWeight = document.querySelector("#modal-weight");
const modalPrice = document.querySelector("#modal-price");

function openModal(id) {
  const item = items.find((dish) => dish.id === id);
  if (!item) {
    return;
  }

  modalImage.src = item.image;
  modalImage.alt = item.name;
  modalCategory.textContent = CATEGORY_NAMES[item.category];
  modalTitle.textContent = item.name;
  modalDetails.textContent = item.details;
  modalWeight.textContent = item.weight;
  modalPrice.textContent = formatPrice(item.price);

  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("no-scroll");
  modalClose.focus();
}

function closeModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("no-scroll");
}

// the cards are created later, so we listen on the grid (event delegation)
menuGrid.addEventListener("click", (event) => {
  const button = event.target.closest(".menu-item__more");
  if (button) {
    openModal(Number(button.dataset.id)); // dataset values are strings: "4" -> 4
  }
});

modalClose.addEventListener("click", closeModal);

// click on the dark background (outside the white box) closes the modal
modal.addEventListener("click", (event) => {
  if (event.target === modal) {
    closeModal();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && modal.classList.contains("open")) {
    closeModal();
  }
});


// start: load the dishes when the page opens
loadItems();
