import { Table } from "../components/table.js";
import { openModal } from "../components/modal.js";
import { showToast } from "../components/toast.js";
import {
  fetchEmployees,
  addEmployee,
  updateEmployee,
  deleteEmployee,
  importEmployeesFromRows
} from "../services/employeeService.js";
import { parseCsvFile } from "../utils/date.js";

export async function renderEmployeeManager(container) {
  container.innerHTML = "";

  const wrapper = document.createElement("div");
  wrapper.className = "table-wrapper";
  wrapper.innerHTML = `
    <div class="table-header-row">
      <div>
        <h2>Employees</h2>
        <p>Manage up to 3000 employee records</p>
      </div>
      <div class="table-controls">
        <input type="text" placeholder="Search name / ID" class="table-search-input" />
        <label class="btn btn-upload">
          Import Excel/CSV
          <input type="file" accept=".csv, application/vnd.ms-excel, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" style="display:none;" />
        </label>
        <button class="btn btn-action" id="btn-add-employee" type="button">+ Add Employee</button>
      </div>
    </div>
    <div id="employee-table-host"></div>
  `;
  container.appendChild(wrapper);

  const searchInput = wrapper.querySelector(".table-search-input");
  const fileInput = wrapper.querySelector("input[type=file]");
  const addBtn = wrapper.querySelector("#btn-add-employee");
  const host = wrapper.querySelector("#employee-table-host");

  const columns = [
    { key: "id", label: "Employee ID" },
    { key: "name", label: "Name" },
    { key: "department", label: "Department" },
    { key: "designation", label: "Designation" },
    { key: "salary", label: "Salary", type: "currency" },
    { key: "status", label: "Status", type: "badge" },
    { key: "__actions", label: "Actions" }
  ];

  let allRows = await fetchEmployees();
  let filteredRows = [...allRows];

  const table = new Table(host, {
    columns,
    pageSize: 50,
    rows: filteredRows,
    renderCell: (col, row) => {
      if (col.key === "__actions") {
        return `
          <button class="btn btn-ghost btn-edit" data-id="${row.id}">Edit</button>
          <button class="btn btn-danger btn-delete" data-id="${row.id}">Delete</button>
        `;
      }
      return null;
    }
  });

  searchInput.addEventListener("input", () => {
    const q = searchInput.value.toLowerCase();
    filteredRows = allRows.filter(
      (e) =>
        String(e.id).toLowerCase().includes(q) ||
        (e.name || "").toLowerCase().includes(q)
    );
    table.updateRows(filteredRows);
  });

  addBtn.addEventListener("click", () => {
    openEmployeeModal(null, async (payload) => {
      await addEmployee(payload);
      allRows = await fetchEmployees();
      filteredRows = allRows;
      table.updateRows(filteredRows);
      showToast("Employee created", "success");
    });
  });

  host.addEventListener("click", async (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    const id = btn.dataset.id;
    if (!id) return;

    if (btn.classList.contains("btn-edit")) {
      const emp = allRows.find((x) => x.id === id);
      if (!emp) return;
      openEmployeeModal(emp, async (payload) => {
        await updateEmployee(id, payload);
        allRows = await fetchEmployees();
        filteredRows = allRows;
        table.updateRows(filteredRows);
        showToast("Employee updated", "success");
      });
    }

    if (btn.classList.contains("btn-delete")) {
      if (!confirm("Delete this employee? This cannot be undone.")) return;
      await deleteEmployee(id);
      allRows = await fetchEmployees();
      filteredRows = allRows;
      table.updateRows(filteredRows);
      showToast("Employee deleted", "success");
    }
  });

  fileInput.addEventListener("change", async () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    try {
      const rows = await parseCsvFile(file);
      importEmployeesFromRows(rows);
      allRows = await fetchEmployees();
      filteredRows = allRows;
      table.updateRows(filteredRows);
      showToast(`Imported ${rows.length} employees`, "success");
    } catch (err) {
      console.error(err);
      showToast("Failed to import file", "error");
    } finally {
      fileInput.value = "";
    }
  });
}

function openEmployeeModal(employee, onSave) {
  const isEdit = !!employee;
  openModal({
    title: isEdit ? "Edit Employee" : "Add Employee",
    body: renderForm(employee),
    onConfirm: async (modalEl) => {
      const form = modalEl.querySelector("form");
      const data = new FormData(form);
      const pfField = form.querySelector('[name="pfNumber"]').closest(".field");
      const esicField = form.querySelector('[name="esicNumber"]').closest(".field");
      pfField.classList.remove("field-error");
      esicField.classList.remove("field-error");
      const oldErrors = form.querySelectorAll(".field-error-text");
      oldErrors.forEach((el) => el.remove());

      const pfValue = String(data.get("pfNumber") || "").trim();
      const esicValue = String(data.get("esicNumber") || "").trim();

      const errors = [];

      // Example standardized formats:
      // PF: AA/AAA/0000000/000/0000 (EPFO format)
      const pfPattern = /^[A-Z]{2}\/[A-Z]{3}\/\d{7}\/\d{3}\/\d{4}$/;
      if (pfValue && !pfPattern.test(pfValue)) {
        errors.push("PF number must be like TN/ABC/0000000/000/0000");
        pfField.classList.add("field-error");
        pfField.insertAdjacentHTML(
          "beforeend",
          '<div class="field-error-text">Enter PF in format TN/ABC/0000000/000/0000</div>'
        );
      }

      // ESIC: 17 digits strictly
      const esicPattern = /^\d{17}$/;
      if (esicValue && !esicPattern.test(esicValue)) {
        errors.push("ESIC number must be 17 digits.");
        esicField.classList.add("field-error");
        esicField.insertAdjacentHTML(
          "beforeend",
          '<div class="field-error-text">Enter ESIC as 17-digit number</div>'
        );
      }

      if (errors.length) {
        showToast("Please correct PF / ESIC formats.", "error");
        return; // do not save/close modal
      }

      const payload = {
        name: data.get("name"),
        department: data.get("department"),
        designation: data.get("designation"),
        joiningDate: data.get("joiningDate"),
        salary: Number(data.get("salary") || 0),
        bankAccount: data.get("bankAccount"),
        pfNumber: data.get("pfNumber"),
        esicNumber: data.get("esicNumber"),
        status: data.get("status")
      };
      await onSave(payload);
    }
  });
}

function renderForm(employee) {
  const e = employee || {};
  return `
    <form>
      <div class="form-grid">
        <div class="field">
          <label>Name</label>
          <input name="name" value="${e.name || ""}" required />
        </div>
        <div class="field">
          <label>Department</label>
          <input name="department" value="${e.department || ""}" />
        </div>
        <div class="field">
          <label>Designation</label>
          <input name="designation" value="${e.designation || ""}" />
        </div>
        <div class="field">
          <label>Joining Date</label>
          <input type="date" name="joiningDate" value="${e.joiningDate || ""}" />
        </div>
        <div class="field">
          <label>Salary</label>
          <input type="number" name="salary" value="${e.salary || ""}" min="0" step="0.01" />
        </div>
        <div class="field">
          <label>Bank Account</label>
          <input name="bankAccount" value="${e.bankAccount || ""}" />
        </div>
        <div class="field">
          <label>PF Number</label>
          <input name="pfNumber" value="${e.pfNumber || ""}" />
        </div>
        <div class="field">
          <label>ESIC Number</label>
          <input name="esicNumber" value="${e.esicNumber || ""}" />
        </div>
        <div class="field">
          <label>Status</label>
          <select name="status">
            <option value="Active" ${e.status === "Active" ? "selected" : ""}>Active</option>
            <option value="Inactive" ${e.status === "Inactive" ? "selected" : ""}>Inactive</option>
            <option value="On Leave" ${e.status === "On Leave" ? "selected" : ""}>On Leave</option>
          </select>
        </div>
      </div>
    </form>
  `;
}

