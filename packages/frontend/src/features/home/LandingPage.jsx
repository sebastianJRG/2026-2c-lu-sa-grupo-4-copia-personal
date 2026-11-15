import { Link } from "react-router-dom";
import { TituloPagina } from "../../components/TituloPagina";

const PASOS = [
  {
    titulo: "Publicá o postulate",
    texto: "Los colectivos publican proyectos con los perfiles que necesitan. Las personas colaboradoras se postulan con sus habilidades.",
  },
  {
    titulo: "Se conectan",
    texto: "El colectivo revisa las postulaciones y elige con quién colaborar en cada proyecto.",
  },
  {
    titulo: "Colaboran",
    texto: "La persona aporta su trabajo o su asesoramiento, y el colectivo gana la capacidad técnica que no podía costear.",
  },
];

const PUBLICOS = [
  {
    href: "/colaboradora/registro",
    eyebrow: "Personas colaboradoras",
    titulo: "Querés aportar tu trabajo en software",
    descripcion:
      "Sumá tus habilidades y tu tiempo a organizaciones que las necesitan: desarrollo, asesoramiento, lo que puedas dar. Elegí los proyectos que se ajustan a vos.",
  },
  {
    href: "/colectivo/registro",
    eyebrow: "Colectivos",
    titulo: "Necesitás software y no podés costearlo",
    descripcion:
      "Fundaciones, ONGs, asambleas, comunidades y organizaciones territoriales: publicá tus proyectos con los perfiles que buscás y encontrá personas que quieran aportar su trabajo.",
  },
];

export function LandingPage() {
  return (
    <>
      <TituloPagina
        bajada="Un punto de encuentro entre colectivos que necesitan producir software de clase profesional pero no cuentan con los recursos para costearlo, y personas colaboradoras que buscan aportar su trabajo y su asesoramiento en desarrollo."
      >
        Código a Voluntad
      </TituloPagina>

      <div className="g4-hero-cta">
        <Link to="/colaboradora/registro" className="g4-btn g4-btn-primary g4-btn-md">
          Quiero colaborar
        </Link>
        <Link to="/colectivo/registro" className="g4-btn g4-btn-secondary g4-btn-md">
          Soy un colectivo
        </Link>
      </div>
      <p className="g4-texto-ayuda">
        ¿Ya tenés cuenta? <Link to="/login">Ingresá</Link>
      </p>

      <section aria-label="Cómo funciona" className="g4-eleccion">
        {PASOS.map((paso, i) => (
          <article key={paso.titulo} className="g4-card">
            <span className="g4-landing-paso-num" aria-hidden="true">
              {i + 1}
            </span>
            <h2 className="g4-card-title">{paso.titulo}</h2>
            <p className="g4-card-desc">{paso.texto}</p>
          </article>
        ))}
      </section>

      <section aria-label="Para quién es Código a Voluntad" className="g4-eleccion">
        {PUBLICOS.map((publico) => (
          <article key={publico.href} className="g4-card">
            <p className="g4-eyebrow">{publico.eyebrow}</p>
            <h2 className="g4-card-title">
              <Link to={publico.href} className="g4-card-link">
                {publico.titulo}
              </Link>
            </h2>
            <p className="g4-card-desc">{publico.descripcion}</p>
          </article>
        ))}
      </section>
    </>
  );
}
