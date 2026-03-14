import { generatePayrollRun } from "../services/payrollService.js";
import { getState } from "../core/state.js";
import { showToast } from "../components/toast.js";
import { formatMonthYear } from "../utils/date.js";

export function renderPayrollGenerator(container) {
  const now = new Date();
  const defaultMonth = now.getMonth() + 1;
  const defaultYear = now.getFullYear();
  const runs = getState().payrollRuns;

  container.innerHTML = `
    <div class="card">
      <div class="card-header">
        <span>Payroll Generator</span>
      </div>
      <div class="card-meta">
        Select month and process payroll for all employees.
      </div>
      <div style="margin-top:10px;">
        <div class="form-grid">
          <div class="field">
            <label>Month</label>
            <select id="payroll-month">
              ${Array.from({ length: 12 })
                .map((_, i) => {
                  const m = i + 1;
                  return `<option value="${m}" ${
                    m === defaultMonth ? "selected" : ""
                  }>${m}</option>`;
                })
                .join("")}
            </select>
          </div>
          <div class="field">
            <label>Year</label>
            <input type="number" id="payroll-year" value="${defaultYear}" />
          </div>
        </div>
        <div style="margin-top:12px;">
          <button class="btn btn-action" id="btn-generate">Generate Payroll</button>
        </div>
      </div>
    </div>

    <div class="table-wrapper" style="margin-top:14px;">
      <div class="table-header-row">
        <div>
          <h2>Payroll Runs</h2>
          <p>History of payroll processing</p>
        </div>
      </div>
      <table>
        <thead>
          <tr>
            <th>Run ID</th>
            <th>Period</th>
            <th>Total Gross</th>
            <th>Total Net</th>
            <th>Slips</th>
          </tr>
        </thead>
        <tbody id="payroll-runs-tbody">
          ${runs
            .map(
              (run) => `
            <tr>
              <td>${run.id}</td>
              <td>${formatMonthYear(run.month, run.year)}</td>
              <td>${run.totals.gross.toFixed(2)}</td>
              <td>${run.totals.net.toFixed(2)}</td>
              <td>${run.slips.length}</td>
            </tr>
          `
            )
            .join("")}
        </tbody>
      </table>
    </div>
  `;

  const btnGenerate = container.querySelector("#btn-generate");
  const tbody = container.querySelector("#payroll-runs-tbody");

  btnGenerate.addEventListener("click", () => {
    const month = Number(container.querySelector("#payroll-month").value);
    const year = Number(container.querySelector("#payroll-year").value);

    const run = generatePayrollRun({ month, year });
    showToast(`Payroll generated for ${formatMonthYear(month, year)}`, "success");

    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${run.id}</td>
      <td>${formatMonthYear(run.month, run.year)}</td>
      <td>${run.totals.gross.toFixed(2)}</td>
      <td>${run.totals.net.toFixed(2)}</td>
      <td>${run.slips.length}</td>
    `;
    tbody.appendChild(row);
  });
}

