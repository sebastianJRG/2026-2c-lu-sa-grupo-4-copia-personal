import { Icono } from "./Icono";

const ESTADOS = {
  PENDIENTE: { label: "Pendiente", clase: "pendiente", icono: "reloj" },
  ACEPTADA: { label: "Aceptada", clase: "aceptada", icono: "check" },
  RECHAZADA: { label: "Rechazada", clase: "rechazada", icono: "x" },
  BAJA: { label: "Dada de baja", clase: "baja", icono: "menos" },
  PUBLICADO: { label: "Búsqueda abierta", clase: "abierto", icono: "abierto" },
  CERRADO: { label: "Cerrado", clase: "cerrado", icono: "candado" },
  CUPOS_ALCANZADOS: { label: "Cupos alcanzados", clase: "cupos-alcanzados", icono: "candado" },
};

export function EstadoBadge({ estado }) {
  const clave = typeof estado === "string" ? estado.toUpperCase().replace(/\s+/g, "_") : estado;
  const e = ESTADOS[clave] || ESTADOS[estado] || { label: estado, clase: "baja", icono: "info" };
  return (
    <span className={`g4-badge g4-badge-${e.clase}`}>
      <Icono nombre={e.icono} />
      <span className="g4-badge-text">{e.label}</span>
    </span>
  );
}
