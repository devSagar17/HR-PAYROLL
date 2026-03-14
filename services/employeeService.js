import { api } from "../core/api.js";
import { getState, setState } from "../core/state.js";

const USE_MOCK = !api.config.baseUrl;

function generateId() {
  return `EMP-${Date.now().toString(36)}-${Math.floor(Math.random() * 999)}`;
}

export async function fetchEmployees() {
  if (USE_MOCK) {
    return getState().employees;
  }
  const data = await api.get("/employees");
  setState({ employees: data });
  return data;
}

export async function addEmployee(payload) {
  if (USE_MOCK) {
    const all = [...getState().employees];
    const emp = { id: generateId(), status: "Active", ...payload };
    all.push(emp);
    setState({ employees: all });
    return emp;
  }
  const created = await api.post("/employees", payload);
  await fetchEmployees();
  return created;
}

export async function updateEmployee(id, payload) {
  if (USE_MOCK) {
    const all = getState().employees.map((e) =>
      e.id === id ? { ...e, ...payload } : e
    );
    setState({ employees: all });
    return all.find((e) => e.id === id);
  }
  const updated = await api.put(`/employees/${encodeURIComponent(id)}`, payload);
  await fetchEmployees();
  return updated;
}

export async function deleteEmployee(id) {
  if (USE_MOCK) {
    const all = getState().employees.filter((e) => e.id !== id);
    setState({ employees: all });
    return;
  }
  await api.delete(`/employees/${encodeURIComponent(id)}`);
  await fetchEmployees();
}

export function importEmployeesFromRows(rows) {
  const employees = [...getState().employees];

  for (const row of rows) {
    const id = row.EmployeeID || row.EmployeeId || row.id || generateId();
    const existing = employees.find((e) => e.id === id);
    const normalized = {
      id,
      name: row.Name || row.EmployeeName || "",
      department: row.Department || "",
      designation: row.Designation || "",
      joiningDate: row.JoiningDate || row.JoinDate || "",
      salary: Number(row.Salary || 0),
      bankAccount: row.BankAccount || "",
      pfNumber: row.PFNumber || row.PF || "",
      esicNumber: row.ESICNumber || row.ESIC || "",
      status: row.Status || "Active"
    };

    if (existing) {
      Object.assign(existing, normalized);
    } else {
      employees.push(normalized);
    }
  }

  setState({ employees });
  return employees;
}

