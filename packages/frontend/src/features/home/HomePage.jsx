import { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { proyectoService } from "../../api/proyectoService";
import { useFetch } from "../../hooks/useFetch";
import { useAuth } from "../../context/AuthContext";
import { TituloPagina } from "../../components/TituloPagina";
import { ProyectoCard } from "../../components/ProyectoCard";
import { Skeleton } from "../../components/Skeleton";
import { Alert } from "../../components/Alert";
import { EmptyState } from "../../components/EmptyState";
import { Button } from "../../components/Button";
import { formatearFecha } from "../../utils/formato";

function aCard(proyecto) {
  const perfiles = proyecto.perfiles ?? [];
  const primero = perfiles[0];
  return {
    id: proyecto.id,
    titulo: proyecto.titulo,
    descripcion: proyecto.descripcion,
    colectivo: proyecto.colectivo?.nombre,
    estado: proyecto.estado,
    perfiles: perfiles.map((perfil) => ({
      id: perfil.id,
      nombre: perfil.nombre,
      habilidades: [
        ...(perfil.habilidadesRequeridas ?? []).map((h) => ({ codigo: h.codigo })),
        ...(perfil.habilidadesOpcionales ?? []).map((h) => ({ codigo: h.codigo, opcional: true })),
      ],
    })),
    compromiso: primero?.cantidadHoras ? { cantidad: primero.cantidadHoras, unidad: primero.unidadCompromiso } : undefined,
    modalidad: primero?.modalidadesColaboracion?.[0],
    busquedaAbiertaHasta: proyecto.busquedaAbierta ? formatearFecha(proyecto.busquedaAbiertaHasta) : undefined,
    href: `/proyecto?id=${proyecto.id}`,
  };
}

function coincide(proyecto, texto) {
  const buscado = texto.toLowerCase();
  if (proyecto.titulo?.toLowerCase().includes(buscado)) return true;
  return (proyecto.perfiles ?? []).some((perfil) =>
    [...(perfil.habilidadesRequeridas ?? []), ...(perfil.habilidadesOpcionales ?? [])].some(
      (h) => h.codigo?.toLowerCase().includes(buscado) || h.titulo?.toLowerCase().includes(buscado),
    ),
  );
}

export function HomePage() {
  const [params, setParams] = useSearchParams();
  const busqueda = params.get("q")?.trim() ?? "";
  const { usuario } = useAuth();
  const { data, cargando, error, recargar } = useFetch(proyectoService.listar);

  const proyectos = useMemo(() => {
    const lista = (data ?? []).filter((p) => !busqueda || coincide(p, busqueda));
    return [...lista].sort((a, b) => (a.estado === "CERRADO") - (b.estado === "CERRADO"));
  }, [data, busqueda]);

  const abiertos = (data ?? []).filter((p) => p.estado !== "CERRADO").length;

  return (
    <>
      <TituloPagina
        contador={data ? (abiertos === 1 ? "1 proyecto abierto" : `${abiertos} proyectos abiertos`) : undefined}
        bajada={
          busqueda
            ? `Resultados para "${busqueda}".`
            : "Colectivos y organizaciones que necesitan software y buscan personas que quieran sumarse."
        }
      >
        Proyectos que buscan gente
      </TituloPagina>

      {!usuario ? (
        <Alert
          tono="info"
          titulo="¿Querés sumarte o publicar un proyecto?"
          accion={
            <Link to="/registro" className="g4-btn g4-btn-primary g4-btn-sm">
              Crear cuenta
            </Link>
          }
        >
          Creá tu cuenta como persona colaboradora o como colectivo. Es gratis.
        </Alert>
      ) : null}

      {cargando ? (
        <Skeleton variante="card" cantidad={6} etiqueta="Cargando proyectos…" />
      ) : error ? (
        <Alert
          tono="danger"
          titulo="No pudimos cargar los proyectos"
          accion={
            <Button size="sm" onClick={recargar}>
              Reintentar
            </Button>
          }
        >
          {error.message}
        </Alert>
      ) : proyectos.length === 0 ? (
        busqueda ? (
          <EmptyState
            titulo={`Ningún proyecto coincide con "${busqueda}"`}
            descripcion="Probá con otra palabra o con el código de una habilidad, por ejemplo REACT."
            accion={<Button onClick={() => setParams({})}>Ver todos los proyectos</Button>}
          />
        ) : (
          <EmptyState
            titulo="Todavía no hay proyectos"
            descripcion="Cuando un colectivo publique su primer proyecto, lo vas a ver acá."
          />
        )
      ) : (
        <section aria-label="Listado de proyectos" className="g4-grilla">
          {proyectos.map((proyecto) => {
            const { id, ...card } = aCard(proyecto);
            return <ProyectoCard key={id} {...card} />;
          })}
        </section>
      )}
    </>
  );
}
