import { getState } from "../core/state.js";
import { formatMonthYear } from "../utils/date.js";
import {
  downloadPayslipPdf,
  downloadAllPayslipsPdf
} from "../services/payslipService.js";
import { showToast } from "../components/toast.js";

const COMPANY = {
  name: "Acme HR & Payroll Pvt. Ltd.",
  address: "123 Business Park, City, Country"
};

export function renderPayslipViewer(container) {
  const state = getState();
  const latestRun = state.payrollRuns[state.payrollRuns.length - 1];

  if (!latestRun) {
    container.innerHTML = `
      <div class="card">
        <div class="card-header">
          <span>Salary Slips</span>
        </div>
        <div class="card-meta">
          No payroll runs found. Generate payroll first.
        </div>
      </div>
    `;
    return;
  }

  container.innerHTML = `
    <div class="card">
      <div class="card-header">
        <span>Salary Slips - ${formatMonthYear(
          latestRun.month,
          latestRun.year
        )}</span>
      </div>
      <div class="card-meta">
        Preview and export salary slips as PDF.
      </div>
      <div style="margin-top:10px;">
        <button class="btn btn-primary" id="btn-download-all">Download All Slips</button>
      </div>
    </div>

    <div class="table-wrapper" style="margin-top:14px;">
      <div class="table-header-row">
        <div>
          <h2>Employee Slips</h2>
        </div>
      </div>
      <table>
        <thead>
          <tr>
            <th>Employee</th>
            <th>Employee ID</th>
            <th>Department</th>
            <th>Net Pay</th>
            <th>Present / Absent</th>
            <th></th>
          </tr>
        </thead>
        <tbody id="slips-tbody">
          ${latestRun.slips
            .map(
              (s) => `
            <tr>
              <td>${s.name}</td>
              <td>${s.employeeId}</td>
              <td>${s.department || "-"}</td>
              <td>${s.net.toFixed(2)}</td>
              <td>${s.attendance.presentDays} / ${s.attendance.absentDays}</td>
              <td>
                <button class="btn btn-ghost btn-preview" data-id="${s.employeeId}">Preview</button>
                <button class="btn btn-primary btn-download" data-id="${s.employeeId}">PDF</button>
              </td>
            </tr>
          `
            )
            .join("")}
        </tbody>
      </table>
      <div id="payslip-preview-container" style="margin-top:14px;"></div>
    </div>
  `;

  const tbody = container.querySelector("#slips-tbody");
  const previewContainer = container.querySelector("#payslip-preview-container");
  const btnDownloadAll = container.querySelector("#btn-download-all");

  tbody.addEventListener("click", async (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;

    const id = btn.dataset.id;
    const slip = latestRun.slips.find((s) => String(s.employeeId) === String(id));
    if (!slip) return;

    if (btn.classList.contains("btn-preview")) {
      previewContainer.innerHTML = `
        <div class="card">
          <div class="card-header">
            <span>Payslip Preview - ${slip.name}</span>
          </div>
          <div class="card-meta">
            Net Salary: ${slip.net.toFixed(2)} | Present: ${
              slip.attendance.presentDays
            } days
          </div>
        </div>
      `;
    }

    if (btn.classList.contains("btn-download")) {
      try {
        await downloadPayslipPdf(COMPANY, slip);
      } catch (err) {
        console.error(err);
        showToast("Failed to generate PDF", "error");
      }
    }
  });

  btnDownloadAll.addEventListener("click", async () => {
    try {
      await downloadAllPayslipsPdf(COMPANY, latestRun.slips);
      showToast("Downloaded all salary slips", "success");
    } catch (err) {
      console.error(err);
      showToast("Failed to generate PDFs", "error");
    }
  });
}

