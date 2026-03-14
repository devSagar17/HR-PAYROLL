import { formatCurrency } from "../utils/currency.js";
import { getState } from "../core/state.js";

export function renderDashboard(container) {
  const { analytics } = getState();
  container.innerHTML = `
    <div class="cards-row">
      <div class="card">
        <div class="card-header"><span>Total Employees</span></div>
        <div class="card-value">${analytics.totalEmployees}</div>
        <div class="card-meta">Active employees in the system</div>
      </div>
      <div class="card">
        <div class="card-header"><span>Monthly Payroll</span></div>
        <div class="card-value">${formatCurrency(analytics.monthlyPayroll)}</div>
        <div class="card-meta">Latest processed payroll run</div>
      </div>
      <div class="card">
        <div class="card-header"><span>Average Salary</span></div>
        <div class="card-value">${formatCurrency(analytics.averageSalary)}</div>
        <div class="card-meta">Average base salary per employee</div>
      </div>
      <div class="card">
        <div class="card-header"><span>Pending Payslips</span></div>
        <div class="card-value">${analytics.pendingPayslips}</div>
        <div class="card-meta">Employees without latest payslip</div>
      </div>
    </div>
  `;
}

