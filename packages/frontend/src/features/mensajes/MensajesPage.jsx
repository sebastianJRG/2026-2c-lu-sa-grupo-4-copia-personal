import { useCallback } from "react";
import { Link } from "react-router-dom";
import { notificacionService } from "../../api/notificacionService";
import { Alert } from "../../components/Alert";
import { EmptyState } from "../../components/EmptyState";
import { Skeleton } from "../../components/Skeleton";
import { TituloPagina } from "../../components/TituloPagina";
import { useFetch } from "../../hooks/useFetch";
import { useIdentidad } from "../../hooks/useIdentidad";
import { ErrorCarga } from "../comun/ErrorCarga";
import { iniciales } from "../comun/persona";
import { contraparte, detalleMensaje, textoMediosExternos } from "./mensajes";

const TEXTOS = {
  colectivo: {
    titulo: "Mensajes enviados",
    bajada: "Los mensajes que le mandaste a personas colaboradoras desde la plataforma.",
    cargando: "Cargando mensajes enviados…",
    vacioTitulo: "Todavía no enviaste mensajes",
    vacioDescripcion: "Buscá colaboradoras desde un perfil de tus proyectos y contactalas: los mensajes que mandes van a aparecer acá.",
  },
  persona: {
    titulo: "Mensajes recibidos",
    bajada: "Lo que te escribieron los colectivos interesados en tu perfil.",
    cargando: "Cargando tus mensajes…",
    vacioTitulo: "Todavía no recibiste mensajes",
    vacioDescripcion: "Cuando un colectivo busque un perfil con tus habilidades y te escriba, vas a ver el mensaje acá.",
  },
};

function FilaMensaje({ mensaje, esColectivo }) {
  const quien = contraparte(mensaje, esColectivo);
  const medios = textoMediosExternos(mensaje);
  return (
    <li>
      <article className="g4-row g4-mensaje">
        <div className="g4-avatar" aria-hidden="true">{iniciales(quien.nombre)}</div>
        <div className="g4-row-main">
          <h2 className="g4-row-title">
            {quien.href ? <Link to={quien.href}>{quien.nombre}</Link> : quien.nombre}
          </h2>
          <p className="g4-row-sub">{detalleMensaje(mensaje)}</p>
          <p className="g4-mensaje-texto">{mensaje.contenido}</p>
          {medios ? <p className="g4-row-sub">{medios}</p> : null}
        </div>
      </article>
    </li>
  );
}

function Mensajes({ perfilId, esColectivo }) {
  const textos = esColectivo ? TEXTOS.colectivo : TEXTOS.persona;
  const cargar = useCallback(
    () => notificacionService.listar(esColectivo ? { colectivoId: perfilId } : { personaColaboradoraId: perfilId }),
    [perfilId, esColectivo],
  );
  const mensajes = useFetch(cargar);
  const lista = mensajes.data ?? [];
  const contador = mensajes.data ? (lista.length === 1 ? "1 mensaje" : `${lista.length} mensajes`) : undefined;

  return (
    <>
      <TituloPagina contador={contador} bajada={textos.bajada}>
        {textos.titulo}
      </TituloPagina>
      {mensajes.cargando ? (
        <Skeleton variante="fila" cantidad={3} etiqueta={textos.cargando} />
      ) : mensajes.error ? (
        <ErrorCarga titulo="No pudimos cargar los mensajes" error={mensajes.error} onReintentar={mensajes.recargar} />
      ) : !lista.length ? (
        <EmptyState
          titulo={textos.vacioTitulo}
          descripcion={textos.vacioDescripcion}
          accion={
            esColectivo ? (
              <Link to="/mis-proyectos" className="g4-btn g4-btn-secondary g4-btn-md">
                Ir a mis proyectos
              </Link>
            ) : null
          }
        />
      ) : (
        <ul className="g4-rows g4-lista-filas">
          {lista.map((mensaje) => (
            <FilaMensaje key={mensaje.id} mensaje={mensaje} esColectivo={esColectivo} />
          ))}
        </ul>
      )}
    </>
  );
}

export function MensajesPage() {
  const { cargando, perfilId, esColectivo, esPersona } = useIdentidad();
  if (cargando) return <Skeleton variante="texto" cantidad={3} etiqueta="Cargando tu sesión…" />;
  if (!perfilId || (!esColectivo && !esPersona)) {
    return (
      <Alert tono="info" titulo="Ingresá para ver tus mensajes">
        Las personas colaboradoras ven los mensajes que recibieron; los colectivos, los que enviaron.
      </Alert>
    );
  }
  return <Mensajes key={`${esColectivo}-${perfilId}`} perfilId={perfilId} esColectivo={esColectivo} />;
}
