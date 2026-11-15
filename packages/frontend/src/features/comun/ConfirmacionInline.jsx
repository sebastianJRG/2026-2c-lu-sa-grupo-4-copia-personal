import { Alert } from "../../components/Alert";
import { Button } from "../../components/Button";

/**
 * Confirmación de una acción permanente dentro de la página (el design system no tiene modal
 * y pide no usar confirm()): Alert warning con Cancelar (quiet) y la acción (danger).
 */
export function ConfirmacionInline({ titulo, children, textoConfirmar, textoCargando, onConfirmar, onCancelar, cargando, error }) {
  return (
    <div className="g4-confirmacion">
      <Alert
        tono="warning"
        titulo={titulo}
        accion={
          <span className="g4-acciones-grupo">
            <Button size="sm" variant="quiet" onClick={onCancelar} disabled={cargando}>
              Cancelar
            </Button>
            <Button size="sm" variant="danger" onClick={onConfirmar} cargando={cargando}>
              {cargando && textoCargando ? textoCargando : textoConfirmar}
            </Button>
          </span>
        }
      >
        {children}
      </Alert>
      {error ? (
        <Alert tono="danger" titulo="No se pudo completar">
          {error}
        </Alert>
      ) : null}
    </div>
  );
}
