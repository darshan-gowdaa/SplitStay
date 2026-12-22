/** Quote delimiters and force formula-like spreadsheet cells to text. */
function cell(input) {
  const value = String(input).replace(/[\r\n\t]/g, " ");
  const prefix = /^\s*[=+@\-＝＋＠－]/u.test(value) ? "'" : "";
  return '"' + prefix + value.replaceAll('"', '""') + '"';
}
export function csv(flat) {
  const rows = flat.expenses.map((e) => [
    e.date,
    e.title,
    e.category,
    flat.members.find((m) => m.uid === e.payer)?.name || "Former member",
    e.total,
  ]);
  return [["Date", "Expense", "Category", "Paid by", "Paise"], ...rows]
    .map((row) => row.map(cell).join(","))
    .join("\r\n");
}
export function report(flat) {
  const months = {};
  for (const e of flat.expenses) {
    const month = e.date.slice(0, 7);
    months[month] = (months[month] || 0) + e.total;
  }
  return {
    months,
    pending: flat.payments.filter((p) => p.status === "pending").length,
    disputed: flat.expenses.filter((e) => e.disputed).length,
  };
}
