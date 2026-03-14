import { importAttendanceRows } from "../services/attendanceService.js";
import { showToast } from "../components/toast.js";
import { parseCsvFile } from "../utils/date.js";

export function renderAttendanceUploader(container) {
  container.innerHTML = `
    <div class="table-wrapper">
      <div class="table-header-row">
        <div>
          <h2>Attendance Upload</h2>
          <p>Upload CSV/Excel exported from biometric devices</p>
        </div>
        <div class="table-controls">
          <label class="btn btn-upload">
            Upload Attendance File
            <input type="file" accept=".csv, application/vnd.ms-excel, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" style="display:none;" />
          </label>
        </div>
      </div>
      <div style="font-size:0.8rem; color:#6b7280; margin-bottom:10px;">
        Expected columns: <strong>EmployeeID</strong>, <strong>Date</strong>, <strong>CheckIn</strong>, <strong>CheckOut</strong>
      </div>
      <div id="attendance-summary"></div>
    </div>
  `;

  const fileInput = container.querySelector("input[type=file]");
  const summary = container.querySelector("#attendance-summary");

  fileInput.addEventListener("change", async () => {
    const file = fileInput.files?.[0];
    if (!file) return;

    try {
      const rows = await parseCsvFile(file);
      importAttendanceRows(rows);
      showToast(`Imported ${rows.length} attendance records`, "success");
      summary.innerHTML = `
        <div class="card">
          <div class="card-header">
            <span>Upload Complete</span>
          </div>
          <div class="card-value">${rows.length} records</div>
          <div class="card-meta">You can now generate payroll for this month.</div>
        </div>
      `;
    } catch (err) {
      console.error(err);
      showToast("Failed to parse attendance file", "error");
    } finally {
      fileInput.value = "";
    }
  });
}

