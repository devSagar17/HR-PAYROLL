import { renderSidebar } from "../components/sidebar.js";
import { subscribe, getState } from "./state.js";
import { ensureToastContainer } from "../components/toast.js";

import { renderDashboard } from "../ui/dashboard.js";
import { renderEmployeeManager } from "../ui/employeeManager.js";
import { renderAttendanceUploader } from "../ui/attendanceUploader.js";
import { renderPayrollGenerator } from "../ui/payrollGenerator.js";
import { renderPayslipViewer } from "../ui/payslipViewer.js";

const ROUTES = {
  dashboard: { label: "Dashboard", render: renderDashboard },
  employees: { label: "Employees", render: renderEmployeeManager },
  attendance: { label: "Attendance", render: renderAttendanceUploader },
  payroll: { label: "Payroll", render: renderPayrollGenerator },
  payslips: { label: "Salary Slips", render: renderPayslipViewer },
  reports: {
    label: "Reports",
    render: (container) => {
      container.innerHTML = `
        <div class="card">
          <div class="card-header">
            <span>Reports</span>
          </div>
          <div class="card-meta">
            Reporting module placeholder. Integrate BI/exports here.
          </div>
        </div>
      `;
    }
  }
};

let currentRoute = "dashboard";

function renderShell() {
  const root = document.getElementById("app-root");
  root.innerHTML = "";

  const sidebarEl = renderSidebar({
    routes: ROUTES,
    activeRoute: currentRoute,
    onNavigate: (routeKey) => navigate(routeKey)
  });

  const mainEl = document.createElement("div");
  mainEl.className = "main";
  mainEl.innerHTML = `
    <header class="main-header">
      <div class="main-title-block">
        <h1 id="main-title">Dashboard</h1>
        <p id="main-subtitle">HR & Payroll overview</p>
      </div>
      <div class="main-header-actions">
        <div class="tag-pill">
          <span class="tag-dot"></span>
          <span>HR Panel • Internal use</span>
        </div>
        <div class="user-pill">HR Admin</div>
      </div>
    </header>
    <section class="main-content" id="main-content"></section>
    <footer class="app-footer">
      <span>HR Payroll System</span>
      <span>Developed by Sagar Dhapate</span>
    </footer>
  `;

  root.appendChild(sidebarEl);
  root.appendChild(mainEl);
  ensureToastContainer();
  renderRoute();
}

function renderRoute() {
  const mainTitle = document.getElementById("main-title");
  const mainSubtitle = document.getElementById("main-subtitle");
  const mainContent = document.getElementById("main-content");
  const route = ROUTES[currentRoute];

  mainTitle.textContent = route.label;

  switch (currentRoute) {
    case "dashboard":
      mainSubtitle.textContent = "HR & Payroll analytics overview";
      break;
    case "employees":
      mainSubtitle.textContent = "Manage employee records and onboarding";
      break;
    case "attendance":
      mainSubtitle.textContent = "Upload and validate biometric attendance";
      break;
    case "payroll":
      mainSubtitle.textContent = "Generate salary, deductions and net pay";
      break;
    case "payslips":
      mainSubtitle.textContent = "Preview and export professional salary slips";
      break;
    case "reports":
      mainSubtitle.textContent = "Run advanced HR & payroll reports";
      break;
    default:
      mainSubtitle.textContent = "";
  }

  route.render(mainContent, getState());
}

function navigate(routeKey) {
  if (!ROUTES[routeKey]) return;
  currentRoute = routeKey;
  renderShell();
}

export function bootstrap() {
  renderShell();
  subscribe(() => {
    if (currentRoute === "dashboard") {
      renderRoute();
    }
  });
}
