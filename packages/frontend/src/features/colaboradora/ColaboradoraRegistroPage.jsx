import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { TituloPagina } from "../../components/TituloPagina";
import { ColaboradoraForm } from "./ColaboradoraForm";

export function ColaboradoraRegistroPage() {
  const { usuario, registrarPersona } = useAuth();
  const { mostrar } = useToast();
  const navigate = useNavigate();

  if (usuario) return <Navigate to="/" replace />;

  return (
    <>
      <TituloPagina bajada="Son cuatro pasos. Podés volver atrás sin perder lo que cargaste.">Sumate como colaboradora</TituloPagina>
      <ColaboradoraForm
        textoEnviar="Crear cuenta"
        textoEnviando="Creando cuenta"
        onEnviar={async (datos) => {
          await registrarPersona(datos);
          mostrar("Cuenta creada. Ya podés postularte a proyectos");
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
