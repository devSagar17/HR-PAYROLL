export function formatMonthYear(month, year) {
  const d = new Date(year, month - 1, 1);
  return d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

export function parseCsv(text) {
  const [headerLine, ...lines] = text
    .split(/\r?\n/)
    .filter((l) => l.trim().length > 0);
  if (!headerLine) return [];

  const headers = headerLine.split(",").map((h) => h.trim());
  const rows = [];

  for (const line of lines) {
    const cells = line.split(",");
    const obj = {};
    headers.forEach((h, i) => {
      obj[h] = (cells[i] || "").trim();
    });
    rows.push(obj);
  }
  return rows;
}

export function parseCsvFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error);
    reader.onload = () => {
      try {
        const text = String(reader.result || "");
        resolve(parseCsv(text));
      } catch (err) {
        reject(err);
      }
    };
    reader.readAsText(file);
  });
}

