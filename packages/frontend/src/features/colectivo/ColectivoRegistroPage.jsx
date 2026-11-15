import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { TituloPagina } from "../../components/TituloPagina";
import { ColectivoForm } from "./ColectivoForm";

export function ColectivoRegistroPage() {
  const { usuario, registrarColectivo } = useAuth();
  const { mostrar } = useToast();
  const navigate = useNavigate();

  if (usuario) return <Navigate to="/" replace />;

  return (
    <>
      <TituloPagina bajada="Con estos datos las personas van a saber quiénes publican los proyectos.">Registrá tu colectivo</TituloPagina>
      <ColectivoForm
        textoEnviar="Crear cuenta"
        textoEnviando="Creando cuenta"
        onEnviar={async (datos) => {
          await registrarColectivo(datos);
          mostrar("Colectivo registrado");
          navigate("/", { replace: true });
        }}
        onCancelar={() => navigate("/registro")}
      />
      <p className="g4-texto-ayuda">
        ¿Ya tenés cuenta? <Link to="/login">Ingresá</Link>
      </p>
    </>
  );
}
