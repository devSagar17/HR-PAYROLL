const initialState = {
  employees: [],
  attendance: [],
  payrollRuns: [],
  ui: {
    loading: false,
    error: null
  },
  analytics: {
    totalEmployees: 0,
    monthlyPayroll: 0,
    averageSalary: 0,
    pendingPayslips: 0
  }
};

let state = { ...initialState };
const subscribers = new Set();

export const getState = () => state;

export function subscribe(listener) {
  subscribers.add(listener);
  return () => subscribers.delete(listener);
}

function notify() {
  for (const fn of subscribers) fn(state);
}

export function setState(partial) {
  state = { ...state, ...partial };
  recalcAnalytics();
  notify();
}

export function setUi(partial) {
  state = { ...state, ui: { ...state.ui, ...partial } };
  notify();
}

export function resetState() {
  state = { ...initialState };
  notify();
}

function recalcAnalytics() {
  const employees = state.employees || [];
  const runs = state.payrollRuns || [];

  const totalEmployees = employees.length;
  const latestRun = runs[runs.length - 1];
  const monthlyPayroll = latestRun ? latestRun.totals.gross : 0;
  const averageSalary = totalEmployees
    ? employees.reduce((sum, e) => sum + (e.salary || 0), 0) / totalEmployees
    : 0;
  const pendingPayslips = latestRun
    ? employees.length - (latestRun.slips?.length || 0)
    : 0;

  state.analytics = {
    totalEmployees,
    monthlyPayroll,
    averageSalary,
    pendingPayslips
  };
}

