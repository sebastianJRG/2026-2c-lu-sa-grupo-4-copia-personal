import { cx } from "./cx";

export function HabilidadChip({ codigo, titulo, opcional }) {
  return (
    <span className={cx("g4-chip", opcional && "g4-chip-opcional")}>
      <span className="g4-chip-code">{codigo}</span>
      {titulo ? <span className="g4-chip-title">{titulo}</span> : null}
      {opcional ? <span className="g4-sr-only"> (opcional)</span> : null}
    </span>
  );
}
