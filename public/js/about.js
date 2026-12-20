/* =========================================================
   about.js — features of the About page (about.html)
   FAQ accordion ..... Kairat
   ========================================================= */


/* ---------- FAQ accordion (Kairat) ----------
   Clicking a question shows its answer and hides all the others.
   Clicking an open question again closes it. */
const faqItems = document.querySelectorAll(".faq__item");

function closeAllAnswers() {
  faqItems.forEach((item) => {
    item.classList.remove("open");
    item.querySelector(".faq__question").setAttribute("aria-expanded", "false");
  });
}

faqItems.forEach((item) => {
  const question = item.querySelector(".faq__question");

  question.addEventListener("click", () => {
    const wasOpen = item.classList.contains("open");
    closeAllAnswers();

    if (!wasOpen) {
      item.classList.add("open");
      question.setAttribute("aria-expanded", "true");
    }
  });
});
