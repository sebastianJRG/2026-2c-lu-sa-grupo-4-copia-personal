import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { proyectoService } from "../../api/proyectoService";
import { catalogoService } from "../../api/catalogoService";
import { useFetch } from "../../hooks/useFetch";
import { useAuth } from "../../context/AuthContext";
import { TituloPagina } from "../../components/TituloPagina";
import { ProyectoCard } from "../../components/ProyectoCard";
import { HabilidadChip } from "../../components/HabilidadChip";
import { Skeleton } from "../../components/Skeleton";
import { Alert } from "../../components/Alert";
import { EmptyState } from "../../components/EmptyState";
import { Button } from "../../components/Button";
import { formatearFecha, MODALIDADES, ROLES } from "../../utils/formato";
import { LandingPage } from "./LandingPage";
import { coincidenciaDeProyecto } from "./coincidencia";

export function perfilTieneCuposCompletos(perfil) {
  if (perfil?.cupos) {
    const { ocupados = 0, limite } = perfil.cupos;
    return limite !== null && limite !== undefined && ocupados >= limite;
  }
  return (
    perfil?.limiteColaboraciones != null &&
    (perfil.colaboracionesAceptadas ?? 0) >= perfil.limiteColaboraciones
  );
}

export function proyectoTieneCuposCompletos(proyecto) {
  const perfiles = proyecto?.perfiles ?? proyecto?.perfilesCompatibles ?? [];
  return perfiles.length > 0 && perfiles.every(perfilTieneCuposCompletos);
}

function aCard(proyecto, codigosPersona) {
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
      modalidadesColaboracion: perfil.modalidadesColaboracion ?? [],
      cupos: { ocupados: perfil.colaboracionesAceptadas ?? 0, limite: perfil.limiteColaboraciones ?? null },
    })),
    cuposAlcanzados: proyectoTieneCuposCompletos(proyecto),
    compatibilidad: codigosPersona ? coincidenciaDeProyecto(proyecto, codigosPersona) : undefined,
    compromiso: primero?.cantidadHoras ? { cantidad: primero.cantidadHoras, unidad: primero.unidadCompromiso } : undefined,
    modalidad: primero?.modalidadesColaboracion?.map(m => MODALIDADES[m] || m).join(" | "),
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

// Devuelve los códigos de habilidad (requeridas u opcionales) que piden los perfiles de un proyecto.
function codigosDeProyecto(proyecto) {
  return new Set(
    (proyecto.perfiles ?? []).flatMap((perfil) => [
      ...(perfil.habilidadesRequeridas ?? []).map((h) => h.codigo),
      ...(perfil.habilidadesOpcionales ?? []).map((h) => h.codigo),
    ]),
  );
}

// Devuelve las modalidades de colaboración que piden los perfiles de un proyecto.
function modalidadesDeProyecto(proyecto) {
  return new Set(
    (proyecto.perfiles ?? []).flatMap((perfil) => perfil.modalidadesColaboracion ?? []),
  );
}

// GET /proyecto exige sesión, así que esto solo se monta (y solo ahí se dispara
// el fetch) cuando ya hay un usuario logueado. Ver LandingPage para el caso anónimo.
function ListadoProyectos() {
  const [params, setParams] = useSearchParams();
  const busqueda = params.get("q")?.trim() ?? "";
  const { usuario } = useAuth();
  const codigosPersona = useMemo(
    () =>
      usuario?.rol === ROLES.PERSONA_COLABORADORA
        ? (usuario.perfil?.habilidades ?? []).map((h) => h.codigo)
        : undefined,
    [usuario],
  );
  const { data, cargando, error, recargar } = useFetch(proyectoService.listar);
  const { data: habilidadesData } = useFetch(catalogoService.habilidades);

  const [habilidadesElegidas, setHabilidadesElegidas] = useState([]);
  const [modalidadElegida, setModalidadElegida] = useState("");
  const [orden, setOrden] = useState("recientes");

  const proyectos = useMemo(() => {
    let filtrados = (data ?? []).filter((p) => !busqueda || coincide(p, busqueda));

    if (habilidadesElegidas.length) {
      filtrados = filtrados.filter((p) =>
        habilidadesElegidas.some((codigo) => codigosDeProyecto(p).has(codigo)),
      );
    }

    if (modalidadElegida) {
      filtrados = filtrados.filter((p) => modalidadesDeProyecto(p).has(modalidadElegida));
    }

    // Cuando se aplica algún filtro (búsqueda, habilidad o modalidad) solo
    // se muestran proyectos disponibles para postularse: publicados con
    // búsqueda abierta y con cupos disponibles (es decir, no tener todos sus
    // perfiles con cupos alcanzados). Un proyecto cerrado o con todos sus cupos
    // ocupados nunca aparece entre los filtrados. Sin filtros, figuran todos
    // los proyectos del sistema (abiertos, con cupos alcanzados, con cupos
    // disponibles y cerrados).
    const hayFiltro = Boolean(busqueda || habilidadesElegidas.length || modalidadElegida);
    if (hayFiltro) {
      filtrados = filtrados.filter(
        (p) => p.estado === "PUBLICADO" && p.busquedaAbierta && !proyectoTieneCuposCompletos(p),
      );
    }

    // Orden por defecto: más recientes primero (fechaAlta descendente).
    return [...filtrados].sort((a, b) => {
      const fa = new Date(a.fechaAlta ?? 0).getTime();
      const fb = new Date(b.fechaAlta ?? 0).getTime();
      return orden === "antiguos" ? fa - fb : fb - fa;
    });
  }, [data, busqueda, habilidadesElegidas, modalidadElegida, orden]);

  const abiertos = (data ?? []).filter((p) => p.estado !== "CERRADO").length;
  const opciones = useMemo(() => (habilidadesData ?? []), [habilidadesData]);

  const alternarHabilidad = (codigo) =>
    setHabilidadesElegidas((actual) =>
      actual.includes(codigo) ? actual.filter((c) => c !== codigo) : [...actual, codigo],
    );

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

      <section aria-labelledby="filtros-proyectos" className="g4-filtros">
        <div className="g4-filtros-columna">
          {opciones.length > 1 && (
            <div style={{ marginBottom: "12px" }}>
              <label id="filtro-habilidades" className="g4-overline" style={{ display: "block", marginBottom: "6px" }}>
                Filtrar por habilidad:
              </label>
              <div className="g4-habilidades" style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                {opciones.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    className="g4-habilidad-opcion"
                    aria-pressed={habilidadesElegidas.includes(h.codigo) ? "true" : "false"}
                    onClick={() => alternarHabilidad(h.codigo)}
                  >
                    <HabilidadChip codigo={h.codigo} titulo={h.titulo} />
                  </button>
                ))}
              </div>
            </div>
          )}
          <div style={{ marginBottom: "12px" }}>
            <label htmlFor="filtro-modalidad" className="g4-overline" style={{ display: "block", marginBottom: "6px" }}>
              Filtrar por modalidad de colaboración:
            </label>
            <select
              id="filtro-modalidad"
              value={modalidadElegida}
              onChange={(e) => setModalidadElegida(e.target.value)}
              style={{ width: "100%", padding: "6px 10px", boxSizing: "border-box" }}
            >
              <option value="">Todas</option>
              {Object.entries(MODALIDADES).map(([clave, label]) => (
                <option key={clave} value={clave}>{label.toUpperCase()}</option>
              ))}
            </select>
          </div>
          <div style={{ marginBottom: "12px" }}>
            <label htmlFor="filtro-orden" className="g4-overline" style={{ display: "block", marginBottom: "6px" }}>
              Ordenar por fecha de alta:
            </label>
            <select
              id="filtro-orden"
              value={orden}
              onChange={(e) => setOrden(e.target.value)}
              style={{ width: "100%", padding: "6px 10px", boxSizing: "border-box" }}
            >
              <option value="recientes">MÁS RECIENTES</option>
              <option value="antiguos">MÁS ANTIGUOS</option>
            </select>
          </div>
          <button
            type="button"
            className="g4-btn g4-btn-secondary g4-btn-sm"
            onClick={() => {
              setHabilidadesElegidas([]);
              setModalidadElegida("");
              setOrden("recientes");
              setParams({});
            }}
            style={{ width: "100%" }}
          >
            Limpiar filtros
          </button>
        </div>
      </section>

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
        busqueda || habilidadesElegidas.length || modalidadElegida ? (
          <EmptyState
            titulo={
              busqueda
                ? `Ningún proyecto coincide con "${busqueda}"`
                : "Ningún proyecto disponible coincide con los filtros aplicados"
            }
            descripcion="Probá con otras opciones o limpiá los filtros para ver todos los proyectos."
            accion={
              <Button
                onClick={() => {
                  setHabilidadesElegidas([]);
                  setModalidadElegida("");
                  setOrden("recientes");
                  setParams({});
                }}
              >
                Ver todos los proyectos
              </Button>
            }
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
            const { id, ...card } = aCard(proyecto, codigosPersona);
            return <ProyectoCard key={id} {...card} />;
          })}
        </section>
      )}
    </>
  );
}

export function HomePage() {
  const { usuario, cargando } = useAuth();

  // Mientras se resuelve la sesión guardada (GET /usuario/perfil en el primer
  // render), usuario todavía es null aunque despues vaya a estar logueado.
  // Sin este chequeo, un usuario que recarga la pagina ve un flash de la
  // landing publica antes de pasar al listado.
  if (cargando) {
    return (
      <div className="g4-cargando-pagina">
        <Skeleton variante="texto" cantidad={4} etiqueta="Cargando tu sesión…" />
      </div>
    );
  }

  return usuario ? <ListadoProyectos /> : <LandingPage />;
}
