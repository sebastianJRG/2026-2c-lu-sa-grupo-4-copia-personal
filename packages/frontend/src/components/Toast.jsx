import { Icono } from "./Icono";

const TONO_ICONO = { success: "check", danger: "alerta" };

export function Toast({ tono = "success", mensaje, accion, onCerrar }) {
  return (
    <div
      className={`g4-toast g4-toast-${tono}`}
      role={tono === "danger" ? "alert" : "status"}
      aria-live={tono === "danger" ? "assertive" : "polite"}
    >
      <Icono nombre={TONO_ICONO[tono]} />
      <p className="g4-toast-text">{mensaje}</p>
      {accion ? <div className="g4-toast-action">{accion}</div> : null}
      {onCerrar ? (
        <button type="button" className="g4-toast-close" onClick={onCerrar} aria-label="Cerrar aviso">
          <Icono nombre="x" />
        </button>
      ) : null}
    </div>
  );
}
