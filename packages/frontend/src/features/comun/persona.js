/** Nombre con el que se muestra una persona colaboradora: su nombre de fantasía o "Nombre Apellido". */
export function nombrePersona(persona) {
  if (!persona) return "";
  return persona.nombreFantasia || [persona.nombre, persona.apellido].filter(Boolean).join(" ");
}

export function iniciales(texto) {
  return String(texto || "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((palabra) => palabra[0].toUpperCase())
    .join("");
}
