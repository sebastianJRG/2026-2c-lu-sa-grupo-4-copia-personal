import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { personaColaboradoraService } from "../../api/personaColaboradoraService";
import { TituloPagina } from "../../components/TituloPagina";
import { ColaboradoraForm } from "./ColaboradoraForm";

export function ColaboradoraEdicionPage() {
  const { usuario, actualizarPerfil } = useAuth();
  const { mostrar } = useToast();
  const navigate = useNavigate();
  const persona = usuario.perfil;

  return (
    <>
      <TituloPagina bajada="Mantené tus habilidades al día para que te lleguen los proyectos indicados.">Mi perfil</TituloPagina>
      <ColaboradoraForm
        key={persona.id}
        persona={persona}
        textoEnviar="Guardar cambios"
        textoEnviando="Guardando"
        onEnviar={async (datos) => {
          const actualizada = await personaColaboradoraService.actualizar(persona.id, datos);
          actualizarPerfil(actualizada);
          mostrar("Perfil guardado");
          navigate("/");
        }}
        onCancelar={() => navigate(-1)}
      />
    </>
  );
}
