/* =========================================================
   login.js — the admin login page (login.html)
   Sends the name and password to POST /api/login.
   204 → open the admin page · 401 → show the error message
   ========================================================= */
const loginForm = document.querySelector("#login-form");
const loginStatus = document.querySelector("#login-status");
const loginButton = loginForm.querySelector(".form__submit");

function showLoginError(text) {
  loginStatus.textContent = text;
  loginStatus.hidden = false;
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  loginStatus.hidden = true;

  const username = loginForm.elements.username.value.trim();
  const password = loginForm.elements.password.value;
  if (username === "" || password === "") {
    showLoginError("Please enter your username and password.");
    return;
  }

  loginButton.disabled = true;
  try {
    const response = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    if (response.ok) {
      window.location.replace("/admin.html");
      return;
    }
    const answer = await response.json();
    showLoginError(answer.error);
    loginForm.elements.password.value = "";
    loginForm.elements.password.focus();
  } catch (error) {
    showLoginError("The server is not answering. Please try again later.");
  } finally {
    loginButton.disabled = false;
  }
});
