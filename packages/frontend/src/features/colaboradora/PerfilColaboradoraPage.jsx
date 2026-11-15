import { useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { personaColaboradoraService } from "../../api/personaColaboradoraService";
import { Alert } from "../../components/Alert";
import { HabilidadChip } from "../../components/HabilidadChip";
import { Skeleton } from "../../components/Skeleton";
import { TituloPagina } from "../../components/TituloPagina";
import { useFetch } from "../../hooks/useFetch";
import { useIdentidad } from "../../hooks/useIdentidad";
import { PRONOMBRES, TIPOS_CUENTA, TIPOS_MEDIO_CONTACTO } from "../../utils/formato";
import { NotFoundPage } from "../NotFoundPage";
import { ErrorCarga } from "../comun/ErrorCarga";
import { nombrePersona } from "../comun/persona";

const etiqueta = (opciones, valor) => opciones.find((o) => o.valor === valor)?.label ?? valor;

function MedioContacto({ medio }) {
  const tipo = etiqueta(TIPOS_MEDIO_CONTACTO, medio.tipo);
  const valor = medio.tipo === "EMAIL" ? <a href={`mailto:${medio.valor}`}>{medio.valor}</a> : medio.valor;
  return (
    <li>
      <span className="g4-overline">{tipo}</span> {valor}
    </li>
  );
}

function Contacto({ personaId, colectivoId, nombre }) {
  const cargar = useCallback(
    () => personaColaboradoraService.obtenerContacto(personaId, colectivoId),
    [personaId, colectivoId],
  );
  const contacto = useFetch(cargar);

  if (contacto.cargando) return <Skeleton variante="texto" cantidad={2} etiqueta="Cargando datos de contacto…" />;
  if (contacto.error?.status === 403) {
    return (
      <Alert tono="info" titulo="Todavía no podés ver sus datos de contacto">
        {`Los vas a ver cuando aceptes una postulación de ${nombre} en alguno de tus proyectos.`}
      </Alert>
    );
  }
  if (contacto.error) {
    return <ErrorCarga titulo="No pudimos cargar los datos de contacto" error={contacto.error} onReintentar={contacto.recargar} />;
  }
  if (!contacto.data.length) return <p className="g4-texto-ayuda">{`${nombre} no cargó medios de contacto.`}</p>;
  return (
    <ul className="g4-lista-simple">
      {contacto.data.map((medio) => (
        <MedioContacto key={`${medio.tipo}-${medio.valor}`} medio={medio} />
      ))}
    </ul>
  );
}

function PerfilColaboradora({ id }) {
  const navigate = useNavigate();
  const identidad = useIdentidad();
  const cargar = useCallback(() => personaColaboradoraService.obtener(id), [id]);
  const persona = useFetch(cargar);

  if (persona.cargando) return <Skeleton variante="texto" cantidad={4} etiqueta="Cargando perfil…" />;
  if (persona.error?.status === 404) return <NotFoundPage />;
  if (persona.error) {
    return <ErrorCarga titulo="No pudimos cargar el perfil" error={persona.error} onReintentar={persona.recargar} />;
  }

  const p = persona.data;
  const nombre = nombrePersona(p);
  const nombreReal = [p.nombre, p.apellido].filter(Boolean).join(" ");
  const subtitulo = [p.nombreFantasia ? nombreReal : null, p.pronombres ? etiqueta(PRONOMBRES, p.pronombres) : null]
    .filter(Boolean)
    .join(" · ");

  return (
    <>
      {/* Se puede llegar acá desde la búsqueda de colaboradoras o desde las
          postulaciones recibidas: navigate(-1) vuelve a donde sea que vino,
          en vez de un destino fijo que estaría mal la mitad de las veces.
          Mismo lugar y estilo que el "Volver" de DetalleProyectoPage/AvanceProyectoPage. */}
      <button type="button" className="g4-detalle-volver g4-boton-volver" onClick={() => navigate(-1)}>
        Volver
      </button>

      <TituloPagina contador={subtitulo || undefined} bajada={p.presentacion || undefined}>
        {nombre}
      </TituloPagina>

      <section className="g4-seccion" aria-labelledby="habilidades">
        <h2 id="habilidades" className="g4-seccion-titulo">Habilidades</h2>
        {p.habilidades?.length ? (
          <span className="g4-chip-row">
            {p.habilidades.map((h) => (
              <HabilidadChip key={h.id ?? h.codigo} codigo={h.codigo} titulo={h.titulo} />
            ))}
          </span>
        ) : (
          <p className="g4-texto-ayuda">Todavía no cargó habilidades.</p>
        )}
      </section>

      {p.cuentas?.length ? (
        <section className="g4-seccion" aria-labelledby="cuentas">
          <h2 id="cuentas" className="g4-seccion-titulo">Cuentas</h2>
          <ul className="g4-lista-simple">
            {p.cuentas.map((c) => (
              <li key={`${c.tipoCuenta}-${c.nombreUsuario}`}>
                <span className="g4-overline">{etiqueta(TIPOS_CUENTA, c.tipoCuenta)}</span> {c.nombreUsuario}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="g4-seccion" aria-labelledby="contacto">
        <h2 id="contacto" className="g4-seccion-titulo">Contacto</h2>
        {identidad.esColectivo && identidad.perfilId ? (
          <Contacto personaId={p.id} colectivoId={identidad.perfilId} nombre={nombre} />
        ) : (
          <Alert tono="info" titulo="Datos de contacto reservados">
            Solo los ven los colectivos que aceptaron una postulación de esta persona.
          </Alert>
        )}
      </section>
    </>
  );
}

export function PerfilColaboradoraPage() {
  const [params] = useSearchParams();
  const id = params.get("id");
  if (!id) return <NotFoundPage />;
  return <PerfilColaboradora key={id} id={id} />;
}
