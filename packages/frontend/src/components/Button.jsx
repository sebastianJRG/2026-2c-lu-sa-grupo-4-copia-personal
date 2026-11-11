import { cx } from "./cx";

export function Button({ variant = "secondary", size = "md", className, children, cargando, disabled, type = "button", ...rest }) {
  return (
    <button
      type={type}
      {...rest}
      className={cx("g4-btn", `g4-btn-${variant}`, `g4-btn-${size}`, cargando && "g4-btn-cargando", className)}
      disabled={disabled || cargando}
      aria-busy={cargando ? "true" : undefined}
    >
      {cargando ? <span className="g4-spinner" aria-hidden="true" /> : null}
      {children}
    </button>
  );
}
