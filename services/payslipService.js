import { formatCurrency } from "../utils/currency.js";
import { formatMonthYear } from "../utils/date.js";

export function buildPayslipHtml(company, slip) {
  const period = formatMonthYear(slip.month, slip.year);
  return `
    <div style="font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; padding:16px; width:680px; border:1px solid #e5e7eb; border-radius:12px;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
        <div>
          <div style="font-size:1rem; font-weight:600;">${company.name}</div>
          <div style="font-size:0.75rem; color:#6b7280;">${company.address || ""}</div>
        </div>
        <div style="font-size:0.75rem; color:#6b7280; text-align:right;">
          <div>Salary Slip</div>
          <div>${period}</div>
        </div>
      </div>
      <hr style="border:none; border-top:1px solid #e5e7eb; margin:8px 0;" />
      <div style="display:grid; grid-template-columns:1.6fr 1.4fr; gap:8px; font-size:0.78rem; margin-bottom:10px;">
        <div>
          <div><strong>Employee:</strong> ${slip.name}</div>
          <div><strong>Employee ID:</strong> ${slip.employeeId}</div>
          <div><strong>Designation:</strong> ${slip.designation || "-"}</div>
          <div><strong>Department:</strong> ${slip.department || "-"}</div>
        </div>
        <div>
          <div><strong>Pay Period:</strong> ${period}</div>
          <div><strong>Present Days:</strong> ${slip.attendance.presentDays}</div>
          <div><strong>Absent Days:</strong> ${slip.attendance.absentDays}</div>
          <div><strong>Overtime (hrs):</strong> ${slip.attendance.overtimeHours}</div>
        </div>
      </div>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; font-size:0.78rem; margin-top:4px;">
        <div>
          <div style="font-weight:600; margin-bottom:4px;">Earnings</div>
          <table style="width:100%; border-collapse:collapse; font-size:0.78rem;">
            <tr>
              <td>Basic Salary</td>
              <td style="text-align:right;">${formatCurrency(slip.basic)}</td>
            </tr>
            <tr>
              <td>Allowances</td>
              <td style="text-align:right;">${formatCurrency(slip.allowances)}</td>
            </tr>
            <tr>
              <td style="border-top:1px solid #e5e7eb; font-weight:600;">Gross Salary</td>
              <td style="border-top:1px solid #e5e7eb; text-align:right; font-weight:600;">${formatCurrency(slip.gross)}</td>
            </tr>
          </table>
        </div>
        <div>
          <div style="font-weight:600; margin-bottom:4px;">Deductions</div>
          <table style="width:100%; border-collapse:collapse; font-size:0.78rem;">
            <tr>
              <td>PF (12%)</td>
              <td style="text-align:right;">${formatCurrency(slip.deductions.pf)}</td>
            </tr>
            <tr>
              <td>ESIC (0.75%)</td>
              <td style="text-align:right;">${formatCurrency(slip.deductions.esic)}</td>
            </tr>
            <tr>
              <td>Other</td>
              <td style="text-align:right;">${formatCurrency(slip.deductions.other)}</td>
            </tr>
            <tr>
              <td style="border-top:1px solid #e5e7eb; font-weight:600;">Total Deduction</td>
              <td style="border-top:1px solid #e5e7eb; text-align:right; font-weight:600;">${formatCurrency(slip.deductions.total)}</td>
            </tr>
          </table>
        </div>
      </div>
      <div style="margin-top:12px; padding:8px 10px; background:#f9fafb; border-radius:8px; display:flex; justify-content:space-between; align-items:center; font-size:0.8rem;">
        <div><strong>Net Pay (₹):</strong></div>
        <div style="font-size:1rem; font-weight:700;">${formatCurrency(slip.net)}</div>
      </div>
      <div style="margin-top:18px; font-size:0.7rem; color:#9ca3af; display:flex; justify-content:space-between;">
        <div>System generated slip. No signature required.</div>
        <div>Generated on ${new Date().toLocaleString()}</div>
      </div>
    </div>
  `;
}

function ensureHtml2Pdf() {
  if (typeof window.html2pdf === "undefined") {
    throw new Error("html2pdf library not loaded.");
  }
}

export async function downloadPayslipPdf(company, slip) {
  ensureHtml2Pdf();
  const html = buildPayslipHtml(company, slip);
  const wrapper = document.createElement("div");
  wrapper.innerHTML = html;
  const element = wrapper.firstElementChild;

  const opt = {
    margin: 0.5,
    filename: `Payslip-${slip.employeeId}-${slip.year}-${String(
      slip.month
    ).padStart(2, "0")}.pdf`,
    html2canvas: { scale: 2 },
    jsPDF: { unit: "in", format: "a4", orientation: "portrait" }
  };

  return window.html2pdf().set(opt).from(element).save();
}

export async function downloadAllPayslipsPdf(company, slips) {
  for (const slip of slips) {
    // eslint-disable-next-line no-await-in-loop
    await downloadPayslipPdf(company, slip);
  }
}

