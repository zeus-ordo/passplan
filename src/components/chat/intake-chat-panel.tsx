'use client';

type IntakeChatPanelProps = {
  promptLabel: string;
  value?: string;
  onChange?: (value: string) => void;
  actionLabel?: string;
  onAction?: () => void;
  disabled?: boolean;
};

export function IntakeChatPanel({ promptLabel, value = '', onChange, actionLabel, onAction, disabled = false }: IntakeChatPanelProps) {
  return (
    <section className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-6">
      <h3 className="text-lg font-semibold text-slate-900">AI intake chat</h3>
      <p className="mt-2 text-sm text-slate-600">{promptLabel}</p>
      <textarea
        className="mt-4 min-h-36 w-full rounded-2xl border border-slate-300 bg-white p-4 text-sm"
        disabled={disabled}
        onChange={(event) => onChange?.(event.target.value)}
        placeholder="e.g. I want to open a cross-border trade startup in Fukuoka..."
        value={value}
      />
      {actionLabel && onAction ? (
        <button
          className="mt-4 rounded-full bg-slate-900 px-5 py-3 text-sm font-medium text-white disabled:opacity-60"
          disabled={disabled}
          onClick={onAction}
          type="button"
        >
          {actionLabel}
        </button>
      ) : null}
    </section>
  );
}
