import { useState } from "react";
import { notificacionService } from "../../api/notificacionService";
import { Button } from "../../components/Button";
import { Field } from "../../components/Field";
import { useToast } from "../../context/ToastContext";

/**
 * Formulario de mensaje interno que se despliega debajo de la persona (sin modal: el design system no tiene).
 */
export function ContactoInline({ persona, nombre, colectivoId, perfilId, onCerrar }) {
  const { mostrar } = useToast();
  const [contenido, setContenido] = useState("");
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const id = `contacto-${persona.id}`;

  const enviar = async (e) => {
    e.preventDefault();
    if (!contenido.trim()) {
      setError(`Escribí el mensaje que querés mandarle a ${nombre}`);
      return;
    }
    setEnviando(true);
    setError(null);
    try {
      await notificacionService.enviar({ personaColaboradoraId: persona.id, colectivoId, perfilId, contenido: contenido.trim() });
      mostrar(`Mensaje enviado a ${nombre}`);
      onCerrar();
    } catch (err) {
      setError(err.message);
      setEnviando(false);
    }
  };

  return (
    <form className="g4-form g4-contacto" onSubmit={enviar} noValidate>
      <Field id={id} label={`Mensaje para ${nombre}`} hint="Contale del proyecto y por qué pensaste en su perfil." error={error}>
        <textarea rows={4} value={contenido} onChange={(e) => setContenido(e.target.value)} autoFocus />
      </Field>
      <div className="g4-acciones g4-acciones-fin">
        <Button variant="quiet" onClick={onCerrar} disabled={enviando}>
          Cancelar
        </Button>
        <Button variant="primary" type="submit" cargando={enviando}>
          {enviando ? "Enviando mensaje" : "Enviar mensaje"}
        </Button>
      </div>
    </form>
  );
}
