import { useCallback, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { personaColaboradoraService } from "../../api/personaColaboradoraService";
import { catalogoService } from "../../api/catalogoService";
import { Button } from "../../components/Button";
import { EmptyState } from "../../components/EmptyState";
import { HabilidadChip } from "../../components/HabilidadChip";
import { ProyectoCard } from "../../components/ProyectoCard";
import { Skeleton } from "../../components/Skeleton";
import { TituloPagina } from "../../components/TituloPagina";
import { useFetch } from "../../hooks/useFetch";
import { ROLES } from "../../utils/formato";
import { ErrorCarga } from "../comun/ErrorCarga";
import { RequiereRol } from "../comun/RequiereRol";
import { aProyectoCardProps, codigosDeProyecto, filtrarPorHabilidades, proyectoTieneCuposCompletos } from "./proyectosCompatibles";

function BuscarProyectos({ personaId }) {
  const cargarProyectos = useCallback(() => personaColaboradoraService.proyectosCompatibles(personaId), [personaId]);
  const proyectos = useFetch(cargarProyectos);
  const habilidades = useFetch(catalogoService.habilidades);
  const [elegidas, setElegidas] = useState([]);

  const lista = useMemo(() => proyectos.data ?? [], [proyectos.data]);

  // Cuando se aplica un filtro de habilidad solo se muestran proyectos
  // publicados con búsqueda abierta y con cupos disponibles. Sin filtro,
  // está bien que aparezcan también los cerrados y con cupos alcanzados.
  const visibles = useMemo(() => {
    let resultado = filtrarPorHabilidades(lista, elegidas);
    if (elegidas.length) {
      resultado = resultado.filter(
        (p) => p.estado === "PUBLICADO" && p.busquedaAbierta && !proyectoTieneCuposCompletos(p),
      );
    }
    return resultado;
  }, [lista, elegidas]);
  // Solo se ofrecen como filtro las habilidades que pide algún proyecto de la lista.
  const opciones = useMemo(() => {
    const pedidas = new Set(lista.flatMap((p) => [...codigosDeProyecto(p)]));
    return (habilidades.data ?? []).filter((h) => pedidas.has(h.codigo));
  }, [habilidades.data, lista]);

  const alternar = (codigo) =>
    setElegidas((actual) => (actual.includes(codigo) ? actual.filter((c) => c !== codigo) : [...actual, codigo]));

  const contador = proyectos.data
    ? lista.length === 1 ? "1 proyecto compatible" : `${lista.length} proyectos compatibles`
    : undefined;

  return (
    <>
      <TituloPagina contador={contador} bajada="Proyectos con al menos un perfil cuyas habilidades requeridas tenés.">
        Proyectos para vos
      </TituloPagina>

      {opciones.length > 1 ? (
        <section aria-labelledby="filtro-habilidades" className="g4-filtros">
          <p id="filtro-habilidades" className="g4-overline">Filtrar por habilidad</p>
          <div className="g4-habilidades">
            {opciones.map((h) => (
              <button
                key={h.id}
                type="button"
                className="g4-habilidad-opcion"
                aria-pressed={elegidas.includes(h.codigo) ? "true" : "false"}
                onClick={() => alternar(h.codigo)}
              >
                <HabilidadChip codigo={h.codigo} titulo={h.titulo} />
              </button>
            ))}
          </div>
        </section>
      ) : null}

      {proyectos.cargando ? (
        <Skeleton variante="card" cantidad={3} etiqueta="Cargando proyectos…" />
      ) : proyectos.error ? (
        <ErrorCarga titulo="No pudimos cargar los proyectos" error={proyectos.error} onReintentar={proyectos.recargar} />
      ) : !lista.length ? (
        <EmptyState
          titulo="Todavía no hay proyectos para vos"
          descripcion="Aparecen acá los proyectos que piden habilidades que tenés. Agregá habilidades a tu perfil para encontrar más."
          accion={
            <Link to="/colaboradora/editar" className="g4-btn g4-btn-secondary g4-btn-md">
              Agregar habilidades
            </Link>
          }
        />
      ) : !visibles.length ? (
        <EmptyState
          titulo={`Ningún proyecto pide ${elegidas.join(" ni ")}`}
          descripcion="Probá con otras habilidades o mirá todos los proyectos compatibles."
          accion={
            <Button variant="quiet" onClick={() => setElegidas([])}>
              Limpiar filtros
            </Button>
          }
        />
      ) : (
        <div className="g4-grilla">
          {visibles.map((proyecto) => (
            <ProyectoCard key={proyecto.id} {...aProyectoCardProps(proyecto)} />
          ))}
        </div>
      )}
    </>
  );
}

export function BuscarProyectosPage() {
  return (
    <RequiereRol rol={ROLES.PERSONA_COLABORADORA}>
      {({ perfilId }) => <BuscarProyectos personaId={perfilId} />}
    </RequiereRol>
  );
}
