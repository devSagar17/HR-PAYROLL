import { formatCurrency } from "../utils/currency.js";

export class Table {
  constructor(host, { columns, rows = [], pageSize = 50, renderCell }) {
    this.host = host;
    this.columns = columns;
    this.rows = rows;
    this.pageSize = pageSize;
    this.page = 1;
    this.renderCell = renderCell;
    this.render();
  }

  updateRows(rows) {
    this.rows = rows || [];
    this.page = 1;
    this.render();
  }

  render() {
    const totalPages = Math.max(1, Math.ceil(this.rows.length / this.pageSize));
    if (this.page > totalPages) this.page = totalPages;

    const start = (this.page - 1) * this.pageSize;
    const slice = this.rows.slice(start, start + this.pageSize);

    this.host.innerHTML = `
      <table>
        <thead>
          <tr>${this.columns.map((c) => `<th>${c.label}</th>`).join("")}</tr>
        </thead>
        <tbody>
          ${slice.map((row) => this.renderRow(row)).join("")}
        </tbody>
      </table>
      <div class="pagination">
        <button data-dir="prev"${this.page === 1 ? " disabled" : ""}>&lt;</button>
        <span>Page ${this.page} of ${totalPages}</span>
        <button data-dir="next"${
          this.page === totalPages ? " disabled" : ""
        }>&gt;</button>
      </div>
    `;

    const [prev, next] = this.host.querySelectorAll(".pagination button");
    prev.addEventListener("click", () => {
      if (this.page > 1) {
        this.page -= 1;
        this.render();
      }
    });
    next.addEventListener("click", () => {
      const maxPage = Math.max(1, Math.ceil(this.rows.length / this.pageSize));
      if (this.page < maxPage) {
        this.page += 1;
        this.render();
      }
    });
  }

  renderRow(row) {
    return `
      <tr>
        ${this.columns
          .map((col) => {
            const custom = this.renderCell?.(col, row);
            if (custom != null) return `<td>${custom}</td>`;

            let value = row[col.key];
            if (col.type === "currency") value = formatCurrency(value || 0);
            if (col.type === "badge") {
              const cls =
                value === "Active"
                  ? "badge success"
                  : value === "Inactive"
                  ? "badge danger"
                  : "badge muted";
              return `<td><span class="${cls}">${value || "-"}</span></td>`;
            }
            return `<td>${value == null ? "-" : value}</td>`;
          })
          .join("")}
      </tr>
    `;
  }
}

