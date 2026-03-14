import { bootstrap as startApp } from "./router.js";
import { showToast } from "../components/toast.js";

const VALID_USERNAME = "HR SAI";
const VALID_PASSWORD = "HR@123";

function renderLogin() {
  const root = document.getElementById("app-root");
  root.innerHTML = `
    <div class="login-container">
      <div class="login-card">
        <div class="login-header">
          <div class="login-logo">HR</div>
          <div>
            <div class="login-title">HR Payroll Console</div>
            <div class="login-subtitle">Restricted access • HR only</div>
          </div>
        </div>
        <form id="login-form">
          <div class="field">
            <label>Username</label>
            <input name="username" placeholder="Enter HR username" autocomplete="off" />
          </div>
          <div class="field">
            <label>Password</label>
            <input type="password" name="password" placeholder="Enter password" />
          </div>
          <div class="login-actions">
            <button type="submit" class="btn btn-primary">Sign in</button>
          </div>
          <div class="login-hint">
            Demo credentials: HR SAI / HR@123
          </div>
        </form>
      </div>
    </div>
  `;

  const form = document.getElementById("login-form");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const username = String(data.get("username") || "").trim();
    const password = String(data.get("password") || "");

    if (username === VALID_USERNAME && password === VALID_PASSWORD) {
      sessionStorage.setItem("hrPayrollUser", username);
      startApp();
    } else {
      showToast("Invalid HR credentials.", "error");
    }
  });
}

function bootstrapAuth() {
  const existing = sessionStorage.getItem("hrPayrollUser");
  if (existing === VALID_USERNAME) {
    startApp();
  } else {
    renderLogin();
  }
}

document.addEventListener("DOMContentLoaded", bootstrapAuth);

