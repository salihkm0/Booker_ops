import type { ReactNode } from "react";

/**
 * Server Component by design. Column renderers and rowKey are ordinary functions
 * evaluated on the server, so they must not cross a Server/Client Component boundary.
 * Cells may still contain Client Components (for example, the shared Badge).
 */
export type TableColumn<T> = {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  align?: "left" | "right";
};

type DataTableProps<T> = {
  columns: TableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  emptyLabel?: string;
};

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  emptyLabel = "No records to display",
}: DataTableProps<T>) {
  return (
    <div className="bo-table-wrap">
      <table className="bo-table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key} style={{ textAlign: column.align ?? "left" }}>
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length ? (
            rows.map((row) => (
              <tr key={rowKey(row)}>
                {columns.map((column) => (
                  <td key={column.key} style={{ textAlign: column.align ?? "left" }}>
                    {column.render(row)}
                  </td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={columns.length}>
                <div className="bo-empty">
                  <h3>{emptyLabel}</h3>
                  <p>Try changing the filters or create a new record.</p>
                </div>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
