const formatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2
});

export function formatCurrency(value) {
  const num = Number(value || 0);
  return formatter.format(num);
}

