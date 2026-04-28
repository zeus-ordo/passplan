'use client';

type RepeatableColumn = {
  key: string;
  label: string;
  placeholder?: string;
  inputMode?: 'text' | 'numeric';
};

type RepeatableRow = {
  id: string;
  values: Record<string, string>;
};

type RepeatableTableFieldProps = {
  title: string;
  columns: RepeatableColumn[];
  rows: RepeatableRow[];
  addLabel: string;
  onChange: (rows: RepeatableRow[]) => void;
};

function createEmptyRow(columns: RepeatableColumn[]) {
  return {
    id: crypto.randomUUID(),
    values: Object.fromEntries(columns.map((column) => [column.key, ''])),
  } satisfies RepeatableRow;
}

export function RepeatableTableField({ title, columns, rows, addLabel, onChange }: RepeatableTableFieldProps) {
  function handleRowValueChange(rowId: string, key: string, nextValue: string) {
    onChange(
      rows.map((row) =>
        row.id === rowId
          ? {
              ...row,
              values: {
                ...row.values,
                [key]: nextValue,
              },
            }
          : row,
      ),
    );
  }

  function handleAddRow() {
    onChange([...rows, createEmptyRow(columns)]);
  }

  function handleRemoveRow(rowId: string) {
    onChange(rows.filter((row) => row.id !== rowId));
  }

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 p-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-medium text-slate-900">{title}</h3>
        <button className="rounded-full border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700" onClick={handleAddRow} type="button">
          {addLabel}
        </button>
      </div>

      <div className="space-y-3">
        {rows.length === 0 ? <p className="text-sm text-slate-500">No rows added yet.</p> : null}
        {rows.map((row, index) => (
          <div key={row.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <span className="text-sm font-medium text-slate-700">Row {index + 1}</span>
              <button className="rounded-full border border-rose-300 px-3 py-1 text-xs font-medium text-rose-700" onClick={() => handleRemoveRow(row.id)} type="button">
                Remove
              </button>
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              {columns.map((column) => (
                <label key={`${row.id}-${column.key}`} className="space-y-2 text-sm font-medium text-slate-800">
                  <span>{column.label}</span>
                  <input
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2"
                    inputMode={column.inputMode === 'numeric' ? 'numeric' : 'text'}
                    onChange={(event) => handleRowValueChange(row.id, column.key, event.target.value)}
                    placeholder={column.placeholder}
                    value={row.values[column.key] ?? ''}
                  />
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export type { RepeatableColumn, RepeatableRow };
