import { formatearFecha, TIPOS_MEDIO_CONTACTO } from "../../utils/formato";
import { nombrePersona } from "../comun/persona";

export function detalleMensaje(mensaje) {
  return [
    mensaje.perfil ? `Perfil: ${mensaje.perfil.nombre}` : null,
    mensaje.perfil?.proyecto?.titulo ?? null,
    formatearFecha(mensaje.fecha),
  ]
    .filter(Boolean)
    .join(" · ");
}

export function textoMediosExternos(mensaje) {
  const tipos = [...new Set((mensaje.mediosExternosUtilizados ?? []).map((m) => m.tipo))];
  if (!tipos.length) return null;
  const labels = tipos.map((tipo) => TIPOS_MEDIO_CONTACTO.find((t) => t.valor === tipo)?.label ?? tipo);
  const lista = labels.length > 1 ? `${labels.slice(0, -1).join(", ")} y ${labels.at(-1)}` : labels[0];
  return `También llegó por ${lista}`;
}

export function contraparte(mensaje, esColectivo) {
  if (esColectivo) {
    const persona = mensaje.personaColaboradora;
    return { nombre: nombrePersona(persona), href: persona ? `/colaboradora?id=${encodeURIComponent(persona.id)}` : null };
  }
  return { nombre: mensaje.colectivo?.nombre ?? "Colectivo", href: null };
}
