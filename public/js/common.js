
const burger = document.querySelector("#burger");
const nav = document.querySelector("#nav");

function setMenuOpen(isOpen) {
  nav.classList.toggle("open", isOpen);
  burger.classList.toggle("open", isOpen);
  burger.setAttribute("aria-expanded", String(isOpen));
  burger.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
}

burger.addEventListener("click", () => {
  const isOpen = nav.classList.contains("open");
  setMenuOpen(!isOpen);
});

const navLinks = nav.querySelectorAll("a");
navLinks.forEach((link) => {
  link.addEventListener("click", () => setMenuOpen(false));
});



const toTopButton = document.querySelector("#to-top");

function updateToTopButton() {
  const scrolledFar = window.scrollY > 400;
  toTopButton.classList.toggle("visible", scrolledFar);
}

window.addEventListener("scroll", updateToTopButton);

toTopButton.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});



/* ---------- R2 · Dark / light theme (Kairat) ----------
   The button toggles the class "dark" on <body>.
   The choice is saved in localStorage as the STRING "dark" or "light",
   so it is applied on every page and after reloading. */
const THEME_KEY = "zerno-theme";
const themeButton = document.querySelector("#theme-toggle");

function applyTheme(theme) {
  const isDark = theme === "dark";
  document.body.classList.toggle("dark", isDark);
  themeButton.textContent = isDark ? "☀️" : "🌙";
  themeButton.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
}

// when the page opens: use the saved theme, or light if nothing is saved yet
const savedTheme = localStorage.getItem(THEME_KEY) || "light";
applyTheme(savedTheme);

themeButton.addEventListener("click", () => {
  const newTheme = document.body.classList.contains("dark") ? "light" : "dark";
  localStorage.setItem(THEME_KEY, newTheme);
  applyTheme(newTheme);
});
