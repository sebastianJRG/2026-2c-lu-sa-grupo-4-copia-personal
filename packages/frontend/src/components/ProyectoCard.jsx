import { Link } from "react-router-dom";
import { cx } from "./cx";
import { EstadoBadge } from "./EstadoBadge";
import { HabilidadChip } from "./HabilidadChip";
import { MODALIDADES, UNIDADES } from "../utils/formato";

function capital(s) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

function textoCupos({ ocupados, limite }) {
  if (limite === null || limite === undefined) return "Sin límite de cupos";
  return `${ocupados} de ${limite} cupos ocupados`;
}

function perfilAlcanzoCupo(perfil) {
  if (perfil?.cupos) {
    const { ocupados = 0, limite } = perfil.cupos;
    return limite !== null && limite !== undefined && ocupados >= limite;
  }
  if (perfil?.limiteColaboraciones !== null && perfil?.limiteColaboraciones !== undefined) {
    const ocupados = perfil.colaboracionesAceptadas ?? 0;
    return ocupados >= perfil.limiteColaboraciones;
  }
  return false;
}

export function ProyectoCard({
  titulo,
  descripcion,
  colectivo,
  ubicacion,
  estado,
  perfiles = [],
  compatibilidad,
  modalidad,
  compromiso,
  busquedaAbiertaHasta,
  href,
  accion,
  cuposAlcanzados,
}) {
  const tieneCuposAlcanzados =
    cuposAlcanzados ?? (perfiles.length > 0 && perfiles.every(perfilAlcanzoCupo));

  const estadoBadge =
    tieneCuposAlcanzados && estado !== "CERRADO"
      ? "CUPOS_ALCANZADOS"
      : estado;

  const partes = [];
  if (compromiso) partes.push(UNIDADES[compromiso.unidad] || compromiso.unidad);
  if (modalidad) partes.push(MODALIDADES[modalidad] || modalidad);
  if (busquedaAbiertaHasta) partes.push(`hasta ${busquedaAbiertaHasta}`);
  const meta = partes.join(" · ");

  return (
    <article className={cx("g4-card", estado === "CERRADO" && "g4-card-cerrado")}>
      <div className="g4-card-head">
        <p className="g4-eyebrow">
          {colectivo}
          {ubicacion ? ` · ${ubicacion}` : null}
        </p>
        {estadoBadge ? <EstadoBadge estado={estadoBadge} /> : null}
      </div>
      <h3 className="g4-card-title">
        {href ? (
          <Link to={href} className="g4-card-link">
            {titulo}
          </Link>
        ) : (
          titulo
        )}
      </h3>
      {descripcion ? <p className="g4-card-desc">{descripcion}</p> : null}
      {perfiles.length ? (
        <div className="g4-card-perfiles">
          <p className="g4-overline">{perfiles.length === 1 ? "Buscan 1 perfil" : `Buscan ${perfiles.length} perfiles`}</p>
          <ul className="g4-perfil-list">
            {perfiles.map((perfil, i) => (
              <li key={perfil.id ?? i} className="g4-perfil">
                <span className="g4-perfil-nombre">{perfil.nombre}</span>
                {perfil.cupos ? <span className="g4-perfil-cupos">{textoCupos(perfil.cupos)}</span> : null}
                <span className="g4-chip-row">
                  {(perfil.habilidades || []).map((hab) => (
                    <HabilidadChip key={`${hab.codigo}-${hab.opcional ? "o" : "r"}`} codigo={hab.codigo} opcional={hab.opcional} />
                  ))}
                </span>
              </li>
            ))}
          </ul>
          {compatibilidad ? (
            <p className="g4-match">
              <mark className={compatibilidad.cumplidas >= compatibilidad.requeridas ? undefined : "g4-match-parcial"}>
                Coincidencia {compatibilidad.cumplidas >= compatibilidad.requeridas ? "TOTAL" : "PARCIAL"}
              </mark>
              {` · cumplís ${compatibilidad.cumplidas} de ${compatibilidad.requeridas}`}
              {compatibilidad.requeridas === 1 ? " habilidad requerida" : " habilidades requeridas"}
            </p>
          ) : null}
        </div>
      ) : null}
      <div className="g4-card-foot">
        <div className="g4-compromiso">
          {compromiso ? <span className="g4-horas">{compromiso.cantidad} h</span> : null}
          {meta ? <span className="g4-compromiso-meta">{compromiso ? meta : capital(meta)}</span> : null}
        </div>
        {accion || null}
      </div>
    </article>
  );
}
