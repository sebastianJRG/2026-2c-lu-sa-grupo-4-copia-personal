import { Alert } from "../../components/Alert";
import { Button } from "../../components/Button";

/** Error de red al cargar una lista o pantalla: Alert danger con "Reintentar" (ver Alert y EmptyState en el design system). */
export function ErrorCarga({ titulo, error, onReintentar }) {
  return (
    <Alert
      tono="danger"
      titulo={titulo}
      accion={
        <Button size="sm" onClick={onReintentar}>
          Reintentar
        </Button>
      }
    >
      {error?.message}
    </Alert>
  );
}
