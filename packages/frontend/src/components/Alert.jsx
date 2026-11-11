import { Icono } from "./Icono";

const TONO_ICONO = { success: "check", danger: "alerta", warning: "alerta", info: "info" };

export function Alert({ tono = "info", titulo, children, accion }) {
  return (
    <div className={`g4-alert g4-alert-${tono}`} role={tono === "danger" ? "alert" : "status"}>
      <Icono nombre={TONO_ICONO[tono]} />
      <div className="g4-alert-body">
        {titulo ? <p className="g4-alert-title">{titulo}</p> : null}
        {children ? <div className="g4-alert-text">{children}</div> : null}
      </div>
      {accion ? <div className="g4-alert-action">{accion}</div> : null}
    </div>
  );
}
