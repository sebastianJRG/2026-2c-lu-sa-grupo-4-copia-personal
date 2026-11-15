import { useCallback, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { perfilService } from "../../api/perfilService";
import { Alert } from "../../components/Alert";
import { Button } from "../../components/Button";
import { EmptyState } from "../../components/EmptyState";
import { HabilidadChip } from "../../components/HabilidadChip";
import { Skeleton } from "../../components/Skeleton";
import { TituloPagina } from "../../components/TituloPagina";
import { useFetch } from "../../hooks/useFetch";
import { ROLES } from "../../utils/formato";
import { ErrorCarga } from "../comun/ErrorCarga";
import { iniciales, nombrePersona } from "../comun/persona";
import { RequiereRol } from "../comun/RequiereRol";
import { ContactoInline } from "./ContactoInline";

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

function BuscarColaboradoras({ colectivoId, perfilId }) {
  const cargarPerfil = useCallback(() => perfilService.obtener(perfilId), [perfilId]);
  const cargarPersonas = useCallback(() => perfilService.colaboradoresCompatibles(perfilId), [perfilId]);
  const perfil = useFetch(cargarPerfil);
  const personas = useFetch(cargarPersonas);
  const [abierta, setAbierta] = useState(null);

  const lista = personas.data ?? [];
  const contador = personas.data ? (lista.length === 1 ? "1 persona compatible" : `${lista.length} personas compatibles`) : undefined;

  return (
    <>
      <TituloPagina
        contador={contador}
        bajada={perfil.data ? `Personas que tienen todas las habilidades que pide el perfil ${perfil.data.nombre}.` : undefined}
      >
        Buscar colaboradoras
      </TituloPagina>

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
    </>
  );
}

export function BuscarColaboradorasPage() {
  const [params] = useSearchParams();
  const perfilId = params.get("perfilId");
  return (
    <RequiereRol rol={ROLES.COLECTIVO}>
      {({ perfilId: colectivoId }) =>
        perfilId ? (
          <BuscarColaboradoras colectivoId={colectivoId} perfilId={perfilId} />
        ) : (
          <Alert tono="info" titulo="Elegí un perfil para buscar colaboradoras">
            Entrá a uno de tus proyectos y tocá “Buscar colaboradoras” en el perfil que querés cubrir.
          </Alert>
        )
      }
    </RequiereRol>
  );
}
