import { Children, cloneElement } from "react";
import { cx } from "./cx";
import { Icono } from "./Icono";

export function Field({ id, label, hint, error, opcional, children }) {
  const hintId = `${id}-hint`;
  const child = children ? Children.only(children) : null;
  const control = child
    ? cloneElement(child, {
        id,
        "aria-describedby": error || hint ? hintId : undefined,
        "aria-invalid": error ? "true" : undefined,
        "aria-required": opcional ? undefined : "true",
        className: cx("g4-input", child.props.className),
      })
    : null;
  return (
    <div className={cx("g4-field", error && "g4-field-error")}>
      <label className="g4-label" htmlFor={id}>
        {label}
        {opcional ? <span className="g4-label-opt"> (opcional)</span> : null}
      </label>
      {control}
      {error ? (
        <p id={hintId} className="g4-hint g4-hint-error">
          <Icono nombre="alerta" />
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="g4-hint">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
