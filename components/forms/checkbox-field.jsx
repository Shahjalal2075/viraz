// A labelled ON/OFF box with a short explanation.
export function CheckboxField({ name, label, description, defaultChecked, id }) {
  const inputId = id ?? name;
  return (
    <label htmlFor={inputId} className="flex cursor-pointer items-start gap-3 rounded-lg border p-4 has-[:checked]:border-primary/50 has-[:checked]:bg-accent/30">
      <input
        id={inputId}
        type="checkbox"
        name={name}
        defaultChecked={defaultChecked}
        className="mt-1 size-4 shrink-0 accent-[var(--primary)]"
      />
      <span className="grid gap-0.5">
        <span className="text-sm font-medium">{label}</span>
        {description ? <span className="text-sm text-muted-foreground">{description}</span> : null}
      </span>
    </label>
  );
}
