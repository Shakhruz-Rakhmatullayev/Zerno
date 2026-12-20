/* =========================================================
   gallery.js — features of the Gallery page (gallery.html)
   Image slider in a lightbox ..... Zhadyra
   ========================================================= */


/* ---------- Image slider (Zhadyra) ----------
   Clicking a photo opens it big. The ‹ › buttons and the ← → keys
   show the previous / next photo; after the last photo it starts
   again from the first (it loops). It closes with ×, a click on the
   dark background or the Esc key. */
const galleryLinks = document.querySelectorAll(".gallery__item");
const lightbox = document.querySelector("#lightbox");
const lightboxImage = document.querySelector("#lightbox-image");
const lightboxCaption = document.querySelector("#lightbox-caption");
const lightboxCounter = document.querySelector("#lightbox-counter");
const prevButton = document.querySelector("#lightbox-prev");
const nextButton = document.querySelector("#lightbox-next");
const closeButton = document.querySelector("#lightbox-close");

let currentIndex = 0;

// show photo number "index" (0 = first photo)
function showPhoto(index) {
  const total = galleryLinks.length;
  // loop: -1 becomes the last photo, "total" becomes the first
  currentIndex = (index + total) % total;

  const photo = galleryLinks[currentIndex].querySelector("img");
  lightboxImage.src = photo.src;
  lightboxImage.alt = photo.alt;
  lightboxCaption.textContent = photo.alt;
  lightboxCounter.textContent = `${currentIndex + 1} / ${total}`;
}

function openLightbox(index) {
  showPhoto(index);
  lightbox.classList.add("open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.classList.add("no-scroll");
}

function closeLightbox() {
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.classList.remove("no-scroll");
}

galleryLinks.forEach((link, index) => {
  link.addEventListener("click", (event) => {
    event.preventDefault(); // do not open the image file in the browser
    openLightbox(index);
  });
});

prevButton.addEventListener("click", () => showPhoto(currentIndex - 1));
nextButton.addEventListener("click", () => showPhoto(currentIndex + 1));
closeButton.addEventListener("click", closeLightbox);

// click on the dark background closes the lightbox
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) {
    closeLightbox();
  }
});

// keyboard: ← → change the photo, Esc closes
document.addEventListener("keydown", (event) => {
  if (!lightbox.classList.contains("open")) {
    return;
  }

  if (event.key === "ArrowLeft") {
    showPhoto(currentIndex - 1);
  } else if (event.key === "ArrowRight") {
    showPhoto(currentIndex + 1);
  } else if (event.key === "Escape") {
    closeLightbox();
  }
});
