import { cx } from "./cx";

function SkeletonCard() {
  return (
    <div className="g4-sk-card">
      <div className="g4-sk-line" style={{ width: "45%" }} />
      <div className="g4-sk-line g4-sk-title" style={{ width: "75%" }} />
      <div className="g4-sk-line" />
      <div className="g4-sk-line" style={{ width: "85%" }} />
      <div className="g4-sk-chips">
        <div className="g4-sk-chip" />
        <div className="g4-sk-chip" />
        <div className="g4-sk-chip" />
      </div>
    </div>
  );
}

function SkeletonFila() {
  return (
    <div className="g4-sk-row">
      <div className="g4-sk-avatar" />
      <div className="g4-sk-rowmain">
        <div className="g4-sk-line" style={{ width: "40%" }} />
        <div className="g4-sk-line" style={{ width: "60%" }} />
      </div>
    </div>
  );
}

export function Skeleton({ variante = "texto", cantidad = 1, etiqueta = "Cargando…" }) {
  const items = Array.from({ length: cantidad }, (_, i) => {
    if (variante === "card") return <SkeletonCard key={i} />;
    if (variante === "fila") return <SkeletonFila key={i} />;
    return <div key={i} className="g4-sk-line" style={{ width: i === cantidad - 1 && cantidad > 1 ? "60%" : "100%" }} />;
  });
  return (
    <div className={cx("g4-skeleton", `g4-skeleton-${variante}`)} role="status" aria-busy="true">
      <span className="g4-sr-only">{etiqueta}</span>
      {items}
    </div>
  );
}
