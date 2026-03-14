let containerEl = null;

export function ensureToastContainer() {
  if (!containerEl) {
    containerEl = document.createElement("div");
    containerEl.className = "toast-container";
    document.body.appendChild(containerEl);
  }
}

export function showToast(message, variant = "success", timeout = 3000) {
  ensureToastContainer();
  const el = document.createElement("div");
  el.className = `toast ${variant === "error" ? "error" : "success"}`;
  el.textContent = message;
  containerEl.appendChild(el);

  setTimeout(() => {
    el.style.opacity = "0";
    setTimeout(() => el.remove(), 250);
  }, timeout);
}

