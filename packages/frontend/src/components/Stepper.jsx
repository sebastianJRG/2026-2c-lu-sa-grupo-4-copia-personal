import { Icono } from "./Icono";

export function Stepper({ pasos = [], actual = 0, ariaLabel = "Pasos" }) {
  return (
    <nav aria-label={ariaLabel}>
      <ol className="g4-stepper">
        {pasos.map((paso, i) => {
          const estado = i < actual ? "hecho" : i === actual ? "actual" : "pendiente";
          return (
            <li key={paso} className={`g4-step g4-step-${estado}`} aria-current={estado === "actual" ? "step" : undefined}>
              <span className="g4-step-num">{estado === "hecho" ? <Icono nombre="check" /> : i + 1}</span>
              <span className="g4-step-label">{paso}</span>
              {estado === "hecho" ? <span className="g4-sr-only"> (completado)</span> : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
