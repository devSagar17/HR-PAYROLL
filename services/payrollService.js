import { getState, setState } from "../core/state.js";
import { calculateAttendanceSummaryForEmployee } from "./attendanceService.js";

const PF_RATE = 0.12;
const ESIC_RATE = 0.0075;

export function calculateGrossSalary(basicSalary, allowances = 0) {
  return Number(basicSalary || 0) + Number(allowances || 0);
}

export function calculateDeductions(gross) {
  const pf = gross * PF_RATE;
  const esic = gross * ESIC_RATE;
  const other = 0;
  const total = pf + esic + other;
  return { pf, esic, other, total };
}

export function calculateNetSalary(gross, deductionsTotal) {
  return gross - deductionsTotal;
}

export function generatePayrollRun({ month, year }) {
  const employees = getState().employees;
  const slips = [];

  let totalGross = 0;
  let totalNet = 0;

  for (const emp of employees) {
    const basic = emp.salary || 0;
    const allowances = 0;
    const gross = calculateGrossSalary(basic, allowances);
    const deductions = calculateDeductions(gross);
    const net = calculateNetSalary(gross, deductions.total);

    const attendance = calculateAttendanceSummaryForEmployee(
      emp.id,
      month,
      year
    );

    const slip = {
      employeeId: emp.id,
      name: emp.name,
      department: emp.department,
      designation: emp.designation,
      month,
      year,
      basic,
      allowances,
      gross,
      deductions,
      net,
      attendance
    };
    slips.push(slip);
    totalGross += gross;
    totalNet += net;
  }

  const run = {
    id: `PAY-${year}-${String(month).padStart(2, "0")}`,
    month,
    year,
    createdAt: new Date().toISOString(),
    totals: {
      gross: Number(totalGross.toFixed(2)),
      net: Number(totalNet.toFixed(2))
    },
    slips
  };

  const payrollRuns = [...getState().payrollRuns, run];
  setState({ payrollRuns });
  return run;
}

