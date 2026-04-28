type FieldHintProps = {
  text: string;
};

export function FieldHint({ text }: FieldHintProps) {
  return (
    <span
      aria-label={text}
      className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-slate-300 text-[11px] font-semibold text-slate-500"
      tabIndex={0}
      title={text}
    >
      i
    </span>
  );
}
