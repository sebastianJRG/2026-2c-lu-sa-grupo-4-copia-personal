import { useCallback, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { colectivoService } from "../../api/colectivoService";
import { postulacionService } from "../../api/postulacionService";
import { Alert } from "../../components/Alert";
import { Button } from "../../components/Button";
import { EmptyState } from "../../components/EmptyState";
import { Field } from "../../components/Field";
import { PostulacionRow } from "../../components/PostulacionRow";
import { Skeleton } from "../../components/Skeleton";
import { TituloPagina } from "../../components/TituloPagina";
import { useFetch } from "../../hooks/useFetch";
import { formatearFecha, ROLES } from "../../utils/formato";
import { ConfirmacionInline } from "../comun/ConfirmacionInline";
import { ErrorCarga } from "../comun/ErrorCarga";
import { nombrePersona } from "../comun/persona";
import { RequiereRol } from "../comun/RequiereRol";
import { cupoPorPerfil, filtrarPostulaciones, masRecientesPrimero, puedeDesasociar } from "./postulaciones";
import { useAccionPostulacion } from "./useAccionPostulacion";

const ESTADOS = [
  { valor: "PENDIENTE", label: "Pendientes" },
  { valor: "ACEPTADA", label: "Aceptadas" },
  { valor: "RECHAZADA", label: "Rechazadas" },
  { valor: "BAJA", label: "Dadas de baja" },
];

const SIN_FILTROS = { proyectoId: "", perfilId: "", estado: "" };

function textoCupo({ aceptadas, limite, lleno }) {
  if (limite === null) return aceptadas === 1 ? "1 aceptada · sin límite" : `${aceptadas} aceptadas · sin límite`;
  if (lleno) return `Cupo completo: ${aceptadas} de ${limite}`;
  return `${aceptadas} de ${limite} lugares cubiertos`;
}

/** Opciones únicas de proyecto y de perfil (este último, del proyecto elegido). */
function opcionesDeFiltro(postulaciones, proyectoId) {
  const proyectos = new Map();
  const perfiles = new Map();
  postulaciones.forEach((p) => {
    if (p.proyecto) proyectos.set(p.proyecto.id, p.proyecto.titulo);
    if (p.perfil && (!proyectoId || p.proyecto?.id === proyectoId)) perfiles.set(p.perfil.id, p.perfil.nombre);
  });
  return { proyectos: [...proyectos], perfiles: [...perfiles] };
}

/** Agrupa por perfil, manteniendo el orden de aparición. */
function agruparPorPerfil(postulaciones) {
  const grupos = new Map();
  postulaciones.forEach((p) => {
    const clave = p.perfil?.id ?? "sin-perfil";
    if (!grupos.has(clave)) grupos.set(clave, { perfil: p.perfil, proyecto: p.proyecto, postulaciones: [] });
    grupos.get(clave).postulaciones.push(p);
  });
  return [...grupos.values()];
}

function PostulacionesRecibidas({ colectivoId }) {
  const cargar = useCallback(() => colectivoService.postulaciones(colectivoId), [colectivoId]);
  const postulaciones = useFetch(cargar);
  const accion = useAccionPostulacion();
  const { aplicar } = accion;
  const [filtros, setFiltros] = useState(SIN_FILTROS);
  const [avisoCupo, setAvisoCupo] = useState(null);

  const todas = useMemo(() => masRecientesPrimero((postulaciones.data ?? []).map(aplicar)), [postulaciones.data, aplicar]);
  const cupos = useMemo(() => cupoPorPerfil(todas), [todas]);
  const visibles = useMemo(() => filtrarPostulaciones(todas, filtros), [todas, filtros]);
  const opciones = useMemo(() => opcionesDeFiltro(todas, filtros.proyectoId), [todas, filtros.proyectoId]);
  const pendientes = todas.filter((p) => p.estado === "PENDIENTE").length;

  const cambiarFiltro = (campo) => (e) =>
    setFiltros((actual) => ({ ...actual, [campo]: e.target.value, ...(campo === "proyectoId" ? { perfilId: "" } : {}) }));

  const aceptar = (p, nombre) => {
    if (cupos[p.perfil?.id]?.lleno) {
      setAvisoCupo(p.id);
      return;
    }
    if (accion.ejecutando) return;
    setAvisoCupo(null);
    accion.ejecutar(p.id, () => postulacionService.cambiarEstado(p.id, "ACEPTADA"), `Aceptaste a ${nombre}`);
  };

  const rechazar = (p, nombre) =>
    accion.ejecutar(p.id, () => postulacionService.cambiarEstado(p.id, "RECHAZADA"), `Rechazaste la postulación de ${nombre}`);

  const desasociar = (p, nombre) =>
    accion.ejecutar(
      p.id,
      () => colectivoService.desasociar(p.personaColaboradoraId, p.id),
      `Desasociaste a ${nombre} del perfil`,
    );

  const contador = postulaciones.data
    ? pendientes === 1 ? "1 postulación para revisar" : `${pendientes} postulaciones para revisar`
    : undefined;

  return (
    <>
      <TituloPagina contador={contador} bajada="Revisá quién se postuló a los perfiles de tus proyectos.">
        Postulaciones recibidas
      </TituloPagina>

      {postulaciones.cargando ? (
        <Skeleton variante="fila" cantidad={4} etiqueta="Cargando postulaciones…" />
      ) : postulaciones.error ? (
        <ErrorCarga titulo="No pudimos cargar las postulaciones" error={postulaciones.error} onReintentar={postulaciones.recargar} />
      ) : !todas.length ? (
        <EmptyState
          titulo="Todavía no hay postulaciones"
          descripcion="Cuando alguien se postule a un perfil de tus proyectos, vas a verlo acá para aceptarlo o rechazarlo."
        />
      ) : (
        <>
          <form className="g4-filtros-fila" aria-label="Filtrar postulaciones" onSubmit={(e) => e.preventDefault()}>
            <Field id="filtro-proyecto" label="Proyecto" opcional>
              <select value={filtros.proyectoId} onChange={cambiarFiltro("proyectoId")}>
                <option value="">Todos</option>
                {opciones.proyectos.map(([id, titulo]) => (
                  <option key={id} value={id}>{titulo}</option>
                ))}
              </select>
            </Field>
            <Field id="filtro-perfil" label="Perfil" opcional>
              <select value={filtros.perfilId} onChange={cambiarFiltro("perfilId")}>
                <option value="">Todos</option>
                {opciones.perfiles.map(([id, nombre]) => (
                  <option key={id} value={id}>{nombre}</option>
                ))}
              </select>
            </Field>
            <Field id="filtro-estado" label="Estado" opcional>
              <select value={filtros.estado} onChange={cambiarFiltro("estado")}>
                <option value="">Todos</option>
                {ESTADOS.map((e) => (
                  <option key={e.valor} value={e.valor}>{e.label}</option>
                ))}
              </select>
            </Field>
          </form>

          {!visibles.length ? (
            <EmptyState
              titulo="Ninguna postulación coincide con los filtros"
              descripcion="Probá con otro proyecto, perfil o estado."
              accion={
                <Button variant="quiet" onClick={() => setFiltros(SIN_FILTROS)}>
                  Limpiar filtros
                </Button>
              }
            />
          ) : (
            agruparPorPerfil(visibles).map((grupo) => {
              const cupo = grupo.perfil ? cupos[grupo.perfil.id] : null;
              const tituloGrupo = [grupo.proyecto?.titulo, grupo.perfil?.nombre].filter(Boolean).join(" · ");
              return (
                <section key={grupo.perfil?.id ?? "sin-perfil"} className="g4-seccion" aria-label={tituloGrupo}>
                  <div className="g4-grupo-head">
                    <h2 className="g4-seccion-titulo">{tituloGrupo}</h2>
                    {cupo ? <p className="g4-overline">{textoCupo(cupo)}</p> : null}
                  </div>
                  <ul className="g4-rows g4-lista-filas">
                    {grupo.postulaciones.map((p) => {
                      const nombre = p.esAnonima ? "la persona" : nombrePersona(p.persona);
                      const pendiente = accion.pendiente?.id === p.id ? accion.pendiente.tipo : null;
                      return (
                        <li key={p.id}>
                          <PostulacionRow
                            persona={nombrePersona(p.persona)}
                            esAnonima={p.esAnonima}
                            perfil={p.perfil?.nombre ?? "—"}
                            fecha={formatearFecha(p.fechaPostulacion)}
                            estado={p.estado}
                            onAceptar={() => aceptar(p, nombre)}
                            onRechazar={() => accion.pedir(p.id, "rechazo")}
                          />
                          {!p.esAnonima || puedeDesasociar(p) ? (
                            <div className="g4-row-acciones">
                              {!p.esAnonima && p.persona ? (
                                <Link to={`/colaboradora?id=${encodeURIComponent(p.persona.id)}`}>Ver perfil</Link>
                              ) : null}
                              {puedeDesasociar(p) && !pendiente ? (
                                <Button size="sm" variant="danger" onClick={() => accion.pedir(p.id, "desasociar")}>
                                  Desasociar
                                </Button>
                              ) : null}
                            </div>
                          ) : null}
                          {avisoCupo === p.id ? (
                            <div className="g4-confirmacion">
                              <Alert tono="warning" titulo="Este perfil ya completó su cupo">
                                {`Para aceptar a alguien más, desasociá a una persona aceptada o subí el límite del perfil.`}
                              </Alert>
                            </div>
                          ) : null}
                          {pendiente === "rechazo" ? (
                            <ConfirmacionInline
                              titulo={`¿Rechazás la postulación de ${nombre}?`}
                              textoConfirmar="Rechazar"
                              textoCargando="Rechazando"
                              cargando={accion.ejecutando}
                              error={accion.error}
                              onCancelar={accion.cancelar}
                              onConfirmar={() => rechazar(p, nombre)}
                            >
                              No se puede deshacer.
                            </ConfirmacionInline>
                          ) : null}
                          {pendiente === "desasociar" ? (
                            <ConfirmacionInline
                              titulo={`¿Desasociás a ${nombre} del perfil?`}
                              textoConfirmar="Desasociar"
                              textoCargando="Desasociando"
                              cargando={accion.ejecutando}
                              error={accion.error}
                              onCancelar={accion.cancelar}
                              onConfirmar={() => desasociar(p, nombre)}
                            >
                              Es permanente: deja de colaborar en el proyecto y se libera su lugar.
                            </ConfirmacionInline>
                          ) : null}
                          {accion.error && !pendiente && accion.errorId === p.id ? (
                            <div className="g4-confirmacion">
                              <Alert tono="danger" titulo="No se pudo completar">
                                {accion.error}
                              </Alert>
                            </div>
                          ) : null}
                        </li>
                      );
                    })}
                  </ul>
                </section>
              );
            })
          )}
        </>
      )}
    </>
  );
}

export function PostulacionesRecibidasPage() {
  return (
    <RequiereRol rol={ROLES.COLECTIVO}>
      {({ perfilId }) => <PostulacionesRecibidas colectivoId={perfilId} />}
    </RequiereRol>
  );
}
