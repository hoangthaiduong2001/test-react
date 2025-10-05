import type { ReactNode } from "react";

type TableColumn<R> = {
  key: Extract<keyof R, string>;
  title: string;
  renderRow?: (row: R) => ReactNode;
};

type TableProps<R> = {
  columns: TableColumn<R>[];
  rows: R[];
};

const Table = <R extends Record<string, string | number>>({
  columns,
  rows,
}: TableProps<R>) => {
  return (
    <table>
      <thead>
        <tr>
          {columns.map((col) => (
            <th key={col.key}>{col.title}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, index) => (
          <tr key={index}>
            {columns.map((col) => (
              <td key={col.key}>
                {col.renderRow ? col.renderRow(row) : row[col.key]}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default Table;
