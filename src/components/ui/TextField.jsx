import { LinkSimple } from '@phosphor-icons/react';

export default function TextField({ id, label, value, onChange, error, placeholder, disabled }) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
      </label>
      <div className="flex items-center gap-3 rounded-2xl border border-line bg-white px-4 py-3.5 transition-colors focus-within:border-accent/70">
        <LinkSimple size={20} className="shrink-0 text-muted" aria-hidden="true" />
        <input
          id={id}
          type="text"
          inputMode="url"
          autoComplete="off"
          spellCheck="false"
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className="w-full bg-transparent text-[15px] text-ink outline-none placeholder:text-muted/55"
        />
      </div>
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-sm text-accent">
          {error}
        </p>
      ) : null}
    </div>
  );
}
