import { getState, setState } from "../core/state.js";

export function importAttendanceRows(rows) {
  const attendance = [...getState().attendance];

  for (const row of rows) {
    if (!row.EmployeeID || !row.Date) continue;
    attendance.push({
      employeeId: String(row.EmployeeID),
      date: row.Date,
      checkIn: row.CheckIn || null,
      checkOut: row.CheckOut || null
    });
  }

  setState({ attendance });
  return attendance;
}

export function calculateAttendanceSummaryForEmployee(employeeId, month, year) {
  const all = getState().attendance.filter((a) => {
    const d = new Date(a.date);
    return (
      String(a.employeeId) === String(employeeId) &&
      d.getMonth() + 1 === month &&
      d.getFullYear() === year
    );
  });

  let presentDays = 0;
  let absentDays = 0;
  let overtimeHours = 0;

  const days = new Map();
  for (const rec of all) {
    const key = rec.date;
    if (!days.has(key)) days.set(key, []);
    days.get(key).push(rec);
  }

  for (const records of days.values()) {
    const rec = records[0];
    if (rec.checkIn && rec.checkOut) {
      presentDays += 1;
      const inTime = new Date(`${rec.date}T${rec.checkIn}`);
      const outTime = new Date(`${rec.date}T${rec.checkOut}`);
      const hours = (outTime - inTime) / (1000 * 60 * 60);
      if (hours > 8) overtimeHours += hours - 8;
    } else {
      absentDays += 1;
    }
  }

  return {
    presentDays,
    absentDays,
    overtimeHours: Number(overtimeHours.toFixed(2))
  };
}

