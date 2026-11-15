import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { TituloPagina } from "../../components/TituloPagina";

const OPCIONES = [
  {
    href: "/colaboradora/registro",
    eyebrow: "Persona colaboradora",
    titulo: "Quiero colaborar",
    descripcion: "Cargá tus habilidades, encontrá proyectos que las necesiten y postulate. Podés usar un nombre de fantasía.",
  },
  {
    href: "/colectivo/registro",
    eyebrow: "Colectivo u organización",
    titulo: "Soy un colectivo",
    descripcion: "Registrá tu organización, publicá proyectos con los perfiles que necesitás y revisá las postulaciones.",
  },
];

export function RegistroPage() {
  const { usuario } = useAuth();
  if (usuario) return <Navigate to="/" replace />;

  return (
    <>
      <TituloPagina bajada="Elegí cómo vas a usar la plataforma. Después podés editar tus datos cuando quieras.">Crear cuenta</TituloPagina>
      <div className="g4-eleccion">
        {OPCIONES.map((opcion) => (
          <article key={opcion.href} className="g4-card">
            <p className="g4-eyebrow">{opcion.eyebrow}</p>
            <h2 className="g4-card-title">
              <Link to={opcion.href} className="g4-card-link">
                {opcion.titulo}
              </Link>
            </h2>
            <p className="g4-card-desc">{opcion.descripcion}</p>
          </article>
        ))}
      </div>
      <p className="g4-texto-ayuda">
        ¿Ya tenés cuenta? <Link to="/login">Ingresá</Link>
      </p>
    </>
  );
}
