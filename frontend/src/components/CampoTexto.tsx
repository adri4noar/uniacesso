import type { ChangeEvent, FocusEvent, HTMLAttributes } from "react";

interface CampoTextoProps {
  label: string;
  name: string;
  type?: string;
  value: string;
  erro?: string;
  autoComplete?: string;
  inputMode?: HTMLAttributes<HTMLInputElement>["inputMode"];
  autoFocus?: boolean;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onBlur?: (e: FocusEvent<HTMLInputElement>) => void;
}

export function CampoTexto({
  label,
  name,
  type = "text",
  value,
  erro,
  autoComplete,
  inputMode,
  autoFocus,
  onChange,
  onBlur,
}: CampoTextoProps) {
  return (
    <div className="campo">
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        autoComplete={autoComplete}
        inputMode={inputMode}
        autoFocus={autoFocus}
        onChange={onChange}
        onBlur={onBlur}
        className={erro ? "input input-erro" : "input"}
        aria-invalid={!!erro}
        aria-describedby={erro ? `${name}-erro` : undefined}
      />
      {erro && (
        <p id={`${name}-erro`} className="msg-erro" role="alert">
          {erro}
        </p>
      )}
    </div>
  );
}
