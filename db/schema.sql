-- HR Payroll Management - PostgreSQL schema

-- Employees master
CREATE TABLE IF NOT EXISTS employees (
  id            varchar(32) PRIMARY KEY,  -- e.g. 'EMP-0001'
  name          text        NOT NULL,
  department    text,
  designation   text,
  joining_date  date,
  salary        numeric(12,2) NOT NULL DEFAULT 0,
  bank_account  text,
  pf_number     text,
  esic_number   text,
  status        text NOT NULL DEFAULT 'Active',  -- Active / Inactive / On Leave
  created_at    timestamptz NOT NULL DEFAULT now()
);

-- Raw attendance from biometric devices
CREATE TABLE IF NOT EXISTS attendance (
  id           bigserial PRIMARY KEY,
  employee_id  varchar(32) REFERENCES employees(id) ON DELETE CASCADE,
  work_date    date        NOT NULL,
  check_in     time,
  check_out    time,
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_attendance_emp_date
  ON attendance (employee_id, work_date);

-- Payroll run (one per month/year)
CREATE TABLE IF NOT EXISTS payroll_runs (
  id          varchar(32) PRIMARY KEY,       -- e.g. 'PAY-2026-03'
  month       int    NOT NULL,              -- 1–12
  year        int    NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now(),
  total_gross numeric(14,2) NOT NULL DEFAULT 0,
  total_net   numeric(14,2) NOT NULL DEFAULT 0
);

-- Individual payslips
CREATE TABLE IF NOT EXISTS payslips (
  id             bigserial PRIMARY KEY,
  run_id         varchar(32) REFERENCES payroll_runs(id) ON DELETE CASCADE,
  employee_id    varchar(32) REFERENCES employees(id) ON DELETE CASCADE,
  basic          numeric(12,2) NOT NULL,
  allowances     numeric(12,2) NOT NULL DEFAULT 0,
  gross          numeric(12,2) NOT NULL,
  pf             numeric(12,2) NOT NULL,
  esic           numeric(12,2) NOT NULL,
  other_deduct   numeric(12,2) NOT NULL DEFAULT 0,
  total_deduct   numeric(12,2) NOT NULL,
  net            numeric(12,2) NOT NULL,
  present_days   int    NOT NULL DEFAULT 0,
  absent_days    int    NOT NULL DEFAULT 0,
  overtime_hours numeric(8,2) NOT NULL DEFAULT 0
);

