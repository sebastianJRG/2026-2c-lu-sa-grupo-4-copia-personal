import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { colectivoService } from "../../api/colectivoService";
import { TituloPagina } from "../../components/TituloPagina";
import { ColectivoForm } from "./ColectivoForm";

export function ColectivoEdicionPage() {
  const { usuario, actualizarPerfil } = useAuth();
  const { mostrar } = useToast();
  const navigate = useNavigate();
  const colectivo = usuario.perfil;

  return (
    <>
      <TituloPagina bajada="Estos datos se muestran en cada proyecto que publiques.">Datos del colectivo</TituloPagina>
      <ColectivoForm
        key={colectivo.id}
        colectivo={colectivo}
        textoEnviar="Guardar cambios"
        textoEnviando="Guardando"
        onEnviar={async (datos) => {
          const actualizado = await colectivoService.actualizar(colectivo.id, datos);
          actualizarPerfil(actualizado);
          mostrar("Datos del colectivo guardados");
          navigate("/");
        }}
        onCancelar={() => navigate(-1)}
      />
    </>
  );
}
