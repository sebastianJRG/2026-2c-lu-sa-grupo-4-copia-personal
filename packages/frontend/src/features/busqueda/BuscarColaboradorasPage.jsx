import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { perfilService } from "../../api/perfilService";
import { proyectoService } from "../../api/proyectoService";
import { Button } from "../../components/Button";
import { EmptyState } from "../../components/EmptyState";
import { Field } from "../../components/Field";
import { HabilidadChip } from "../../components/HabilidadChip";
import { Skeleton } from "../../components/Skeleton";
import { TituloPagina } from "../../components/TituloPagina";
import { useFetch } from "../../hooks/useFetch";
import { ROLES } from "../../utils/formato";
import { ErrorCarga } from "../comun/ErrorCarga";
import { iniciales, nombrePersona } from "../comun/persona";
import { RequiereRol } from "../comun/RequiereRol";
import { ContactoInline } from "./ContactoInline";

const ESTADO_CERRADO = "CERRADO";

function FilaPersona({ persona, colectivoId, perfilId, abierta, onAbrir, onCerrar }) {
  const nombre = nombrePersona(persona);
  return (
    <li>
      <div className="g4-row">
        <div className="g4-avatar" aria-hidden="true">{iniciales(nombre)}</div>
        <div className="g4-row-main">
          <p className="g4-row-title">
            <Link to={`/colaboradora?id=${encodeURIComponent(persona.id)}`}>{nombre}</Link>
          </p>
          {persona.presentacion ? <p className="g4-row-sub">{persona.presentacion}</p> : null}
          <span className="g4-chip-row">
            {(persona.habilidades ?? []).map((h) => (
              <HabilidadChip key={h.id ?? h.codigo} codigo={h.codigo} />
            ))}
          </span>
        </div>
        <div className="g4-row-side">
          {persona.aceptaMensajeriaInterna ? (
            abierta ? null : (
              <Button size="sm" onClick={onAbrir}>
                Contactar
              </Button>
            )
          ) : (
            <p className="g4-row-sub">No recibe mensajes por la plataforma</p>
          )}
        </div>
      </div>
      {abierta ? (
        <ContactoInline persona={persona} nombre={nombre} colectivoId={colectivoId} perfilId={perfilId} onCerrar={onCerrar} />
      ) : null}
    </li>
  );
}

/** Arma las opciones del filtro: los perfiles de los proyectos no cerrados del colectivo. */
export function opcionesDePerfiles(proyectos) {
  return (proyectos ?? [])
    .filter((proyecto) => proyecto.estado !== ESTADO_CERRADO)
    .flatMap((proyecto) =>
      (proyecto.perfiles ?? []).map((perfil) => ({ id: perfil.id, label: `${perfil.nombre} - ${proyecto.titulo}` }))
    );
}

function FiltroPerfil({ colectivoId, perfilId, onBuscar }) {
  const cargarProyectos = useCallback(() => proyectoService.listarPorColectivo(colectivoId), [colectivoId]);
  const proyectos = useFetch(cargarProyectos);
  const [seleccionado, setSeleccionado] = useState(perfilId ?? "");

  useEffect(() => {
    setSeleccionado(perfilId ?? "");
  }, [perfilId]);

  const opciones = useMemo(() => opcionesDePerfiles(proyectos.data), [proyectos.data]);

  if (proyectos.cargando) return <Skeleton variante="texto" cantidad={1} etiqueta="Cargando tus perfiles…" />;
  if (proyectos.error) {
    return <ErrorCarga titulo="No pudimos cargar tus perfiles" error={proyectos.error} onReintentar={proyectos.recargar} />;
  }
  if (!opciones.length) {
    return (
      <EmptyState
        titulo="Todavía no tenés perfiles para cubrir"
        descripcion="Para buscar colaboradoras necesitás un proyecto abierto con al menos un perfil."
        accion={<Link to="/mis-proyectos">Ir a mis proyectos</Link>}
      />
    );
  }

  return (
    <form
      className="g4-filtros-fila g4-filtros-accion"
      aria-label="Buscar colaboradoras por perfil"
      onSubmit={(e) => {
        e.preventDefault();
        if (seleccionado) onBuscar(seleccionado);
      }}
    >
      <Field id="filtro-perfil" label="Perfil">
        <select value={seleccionado} onChange={(e) => setSeleccionado(e.target.value)}>
          <option value="">Elegí un perfil</option>
          {opciones.map((o) => (
            <option key={o.id} value={o.id}>{o.label}</option>
          ))}
        </select>
      </Field>
      <div>
        <Button type="submit" variant="primary" disabled={!seleccionado}>
          Buscar
        </Button>
      </div>
    </form>
  );
}

function ResultadosBusqueda({ colectivoId, perfilId }) {
  const cargarPerfil = useCallback(() => perfilService.obtener(perfilId), [perfilId]);
  const cargarPersonas = useCallback(() => perfilService.colaboradoresCompatibles(perfilId), [perfilId]);
  const perfil = useFetch(cargarPerfil);
  const personas = useFetch(cargarPersonas);
  const [abierta, setAbierta] = useState(null);

  const lista = personas.data ?? [];
  const contador = personas.data ? (lista.length === 1 ? "1 persona compatible" : `${lista.length} personas compatibles`) : null;

  return (
    <section className="g4-seccion" aria-label="Resultados de la búsqueda">
      {contador ? <p className="g4-overline">{contador}</p> : null}
      {perfil.data ? (
        <p className="g4-titulo-bajada">Personas que tienen todas las habilidades que pide el perfil {perfil.data.nombre}.</p>
      ) : null}

      {perfil.data?.habilidadesRequeridas?.length ? (
        <div className="g4-filtros">
          <p className="g4-overline">Habilidades requeridas</p>
          <span className="g4-chip-row">
            {perfil.data.habilidadesRequeridas.map((h) => (
              <HabilidadChip key={h.id} codigo={h.codigo} titulo={h.titulo} />
            ))}
          </span>
        </div>
      ) : null}

      {personas.cargando ? (
        <Skeleton variante="fila" cantidad={3} etiqueta="Buscando personas compatibles…" />
      ) : personas.error ? (
        <ErrorCarga titulo="No pudimos buscar personas compatibles" error={personas.error} onReintentar={personas.recargar} />
      ) : !lista.length ? (
        <EmptyState
          titulo="Todavía no hay personas compatibles"
          descripcion="Aparecen acá las personas que tienen todas las habilidades requeridas del perfil. Si pedís menos habilidades obligatorias, vas a encontrar más."
        />
      ) : (
        <ul className="g4-rows g4-lista-filas">
          {lista.map((persona) => (
            <FilaPersona
              key={persona.id}
              persona={persona}
              colectivoId={colectivoId}
              perfilId={perfilId}
              abierta={abierta === persona.id}
              onAbrir={() => setAbierta(persona.id)}
              onCerrar={() => setAbierta(null)}
            />
          ))}
        </ul>
      )}
    </section>
  );
}

export function BuscarColaboradorasPage() {
  const [params, setParams] = useSearchParams();
  const perfilId = params.get("perfilId");
  return (
    <RequiereRol rol={ROLES.COLECTIVO}>
      {({ perfilId: colectivoId }) => (
        <>
          <TituloPagina bajada="Elegí uno de los perfiles de tus proyectos y buscá personas que tengan las habilidades que pide.">
            Buscar colaboradoras
          </TituloPagina>
          <FiltroPerfil colectivoId={colectivoId} perfilId={perfilId} onBuscar={(id) => setParams({ perfilId: id })} />
          {perfilId ? <ResultadosBusqueda key={perfilId} colectivoId={colectivoId} perfilId={perfilId} /> : null}
        </>
      )}
    </RequiereRol>
  );
}
