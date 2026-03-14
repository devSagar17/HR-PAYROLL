export function renderSidebar({ routes, activeRoute, onNavigate }) {
  const el = document.createElement("aside");
  el.className = "sidebar";

  const header = document.createElement("div");
  header.className = "sidebar-header";
  header.innerHTML = `
    <div class="sidebar-logo">HR</div>
    <div>
      <div class="sidebar-title">HR Payroll</div>
      <div class="sidebar-subtitle">Internal HR Console</div>
    </div>
  `;

  const nav = document.createElement("nav");
  nav.className = "sidebar-nav";

  Object.entries(routes).forEach(([key, cfg]) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "sidebar-link" + (key === activeRoute ? " active" : "");
    btn.dataset.route = key;
    btn.textContent = cfg.label;
    btn.addEventListener("click", () => onNavigate(key));
    nav.appendChild(btn);
  });

  const footer = document.createElement("div");
  footer.className = "sidebar-footer";
  footer.textContent = "For HR department use only";

  el.appendChild(header);
  el.appendChild(nav);
  el.appendChild(footer);

  return el;
}

