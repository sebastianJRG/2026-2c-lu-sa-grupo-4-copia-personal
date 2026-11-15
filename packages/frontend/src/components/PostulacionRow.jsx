import { Button } from "./Button";
import { cx } from "./cx";
import { EstadoBadge } from "./EstadoBadge";

function iniciales(s) {
  return String(s || "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
}

/** Fila de una postulación en la bandeja del colectivo (ver README del componente en el design system). */
export function PostulacionRow({ persona, esAnonima, perfil, fecha, estado, onAceptar, onRechazar }) {
  const pendiente = estado === "PENDIENTE" && (onAceptar || onRechazar);
  const quien = esAnonima ? "Postulación anónima" : persona;
  return (
    <div className="g4-row">
      <div className={cx("g4-avatar", esAnonima && "g4-avatar-anon")} aria-hidden="true">
        {esAnonima ? "?" : iniciales(persona)}
      </div>
      <div className="g4-row-main">
        <p className="g4-row-title">{quien}</p>
        <p className="g4-row-sub">
          {`Perfil: ${perfil}`}
          {fecha ? <span className="g4-num">{` · ${fecha}`}</span> : null}
        </p>
      </div>
      <div className="g4-row-side">
        {pendiente ? (
          <>
            <Button size="sm" variant="danger" onClick={onRechazar} aria-label={`Rechazar a ${quien}`}>
              Rechazar
            </Button>
            <Button size="sm" variant="primary" onClick={onAceptar} aria-label={`Aceptar a ${quien}`}>
              Aceptar
            </Button>
          </>
        ) : (
          <EstadoBadge estado={estado} />
        )}
      </div>
    </div>
  );
}
