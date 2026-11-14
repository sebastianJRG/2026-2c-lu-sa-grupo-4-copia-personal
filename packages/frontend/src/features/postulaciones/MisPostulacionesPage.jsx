import { useCallback, useMemo } from "react";
import { Link } from "react-router-dom";
import { personaColaboradoraService } from "../../api/personaColaboradoraService";
import { postulacionService } from "../../api/postulacionService";
import { Button } from "../../components/Button";
import { EmptyState } from "../../components/EmptyState";
import { EstadoBadge } from "../../components/EstadoBadge";
import { Skeleton } from "../../components/Skeleton";
import { TituloPagina } from "../../components/TituloPagina";
import { useFetch } from "../../hooks/useFetch";
import { formatearFecha, ROLES } from "../../utils/formato";
import { ConfirmacionInline } from "../comun/ConfirmacionInline";
import { ErrorCarga } from "../comun/ErrorCarga";
import { RequiereRol } from "../comun/RequiereRol";
import { useAccionPostulacion } from "./useAccionPostulacion";
import { masRecientesPrimero, puedeDarseDeBaja } from "./postulaciones";

function MisPostulaciones({ personaId }) {
  const cargar = useCallback(() => postulacionService.listarDePersona(personaId), [personaId]);
  const postulaciones = useFetch(cargar);
  const accion = useAccionPostulacion();
  const { aplicar } = accion;

  const lista = useMemo(() => masRecientesPrimero((postulaciones.data ?? []).map(aplicar)), [postulaciones.data, aplicar]);

  const darDeBaja = (p) =>
    accion.ejecutar(
      p.id,
      () => personaColaboradoraService.darseDeBaja(personaId, p.id),
      `Te diste de baja de ${p.proyecto?.titulo ?? "la postulación"}`,
    );

  return (
    <>
      <TituloPagina bajada="Seguí el estado de cada postulación y date de baja si ya no podés participar.">
        Mis postulaciones
      </TituloPagina>

      {postulaciones.cargando ? (
        <Skeleton variante="fila" cantidad={3} etiqueta="Cargando tus postulaciones…" />
      ) : postulaciones.error ? (
        <ErrorCarga titulo="No pudimos cargar tus postulaciones" error={postulaciones.error} onReintentar={postulaciones.recargar} />
      ) : !lista.length ? (
        <EmptyState
          titulo="Todavía no te postulaste"
          descripcion="Cuando te postules a un perfil de un proyecto, vas a ver acá en qué estado está."
          accion={
            <Link to="/buscar-proyectos" className="g4-btn g4-btn-secondary g4-btn-md">
              Buscar proyectos
            </Link>
          }
        />
      ) : (
        <ul className="g4-rows g4-lista-filas">
          {lista.map((p) => {
            const titulo = p.proyecto?.titulo ?? "Proyecto";
            const confirmando = accion.pendiente?.id === p.id;
            const detalle = [p.perfil ? `Perfil: ${p.perfil.nombre}` : null, formatearFecha(p.fechaPostulacion), p.esAnonima ? "Contribución anónima" : null]
              .filter(Boolean)
              .join(" · ");
            return (
              <li key={p.id}>
                <div className="g4-row g4-row-sin-avatar">
                  <div className="g4-row-main">
                    <p className="g4-row-title">
                      {p.proyecto ? <Link to={`/proyecto?id=${encodeURIComponent(p.proyecto.id)}`}>{titulo}</Link> : titulo}
                    </p>
                    <p className="g4-row-sub">{detalle}</p>
                  </div>
                  <div className="g4-row-side">
                    <EstadoBadge estado={p.estado} />
                    {puedeDarseDeBaja(p) && !confirmando ? (
                      <Button size="sm" variant="danger" onClick={() => accion.pedir(p.id, "baja")}>
                        Darme de baja
                      </Button>
                    ) : null}
                  </div>
                </div>
                {confirmando ? (
                  <ConfirmacionInline
                    titulo={`¿Te das de baja de ${titulo}?`}
                    textoConfirmar="Darme de baja"
                    textoCargando="Dando de baja"
                    cargando={accion.ejecutando}
                    error={accion.error}
                    onCancelar={accion.cancelar}
                    onConfirmar={() => darDeBaja(p)}
                  >
                    Es permanente: si después querés volver, vas a tener que postularte de nuevo.
                  </ConfirmacionInline>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

export function MisPostulacionesPage() {
  return (
    <RequiereRol rol={ROLES.PERSONA_COLABORADORA}>
      {({ perfilId }) => <MisPostulaciones personaId={perfilId} />}
    </RequiereRol>
  );
}
