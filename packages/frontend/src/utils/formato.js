export const MODALIDADES = {
  GRATUITA: "gratuita",
  CON_INCENTIVO_ECONOMICO: "con incentivo económico",
  CON_POSIBILIDAD_CONTRATACION: "con posibilidad de contratación",
};

export const UNIDADES = {
  HORAS_TOTALES: "en total",
  HORAS_SEMANALES: "por semana",
  HORAS_MENSUALES: "por mes",
};

export const PRONOMBRES = [
  { valor: "SHE/HER", label: "Ella" },
  { valor: "HE/HIM", label: "Él" },
  { valor: "OTHERS", label: "Otros / prefiero no decir" },
];

export const TIPOS_CUENTA = [
  { valor: "GITHUB", label: "GitHub" },
  { valor: "GITLAB", label: "GitLab" },
];

export const TIPOS_MEDIO_CONTACTO = [
  { valor: "EMAIL", label: "Email" },
  { valor: "WHATSAPP", label: "WhatsApp" },
  { valor: "SMS", label: "SMS" },
];

export const ROLES = {
  COLECTIVO: "COLECTIVO",
  PERSONA_COLABORADORA: "PERSONA_COLABORADORA",
};

export function formatearFecha(valor) {
  if (!valor) return undefined;
  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) return undefined;
  return fecha.toLocaleDateString("es-AR", { day: "2-digit", month: "2-digit", year: "numeric" });
}

export function capitalizar(texto) {
  if (!texto) return "";
  return texto
    .toLowerCase()
    .split(" ")
    .map((palabra) => (palabra.length > 2 ? palabra.charAt(0).toUpperCase() + palabra.slice(1) : palabra))
    .join(" ")
    .replace(/^./, (letra) => letra.toUpperCase());
}

export function formatearUbicacion({ ciudad, provincia, pais } = {}) {
  return [ciudad, provincia && capitalizar(provincia), !provincia && pais && capitalizar(pais)].filter(Boolean).join(", ") || undefined;
}

export function nombreVisible(usuario) {
  const perfil = usuario?.perfil;
  if (!perfil) return usuario?.email ?? "";
  if (usuario.rol === ROLES.COLECTIVO) return perfil.nombre;
  return perfil.nombreFantasia || [perfil.nombre, perfil.apellido].filter(Boolean).join(" ");
}
