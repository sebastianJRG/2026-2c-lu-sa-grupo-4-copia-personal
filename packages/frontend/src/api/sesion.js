const CLAVE_TOKEN = "g4-token";
const oyentes = new Set();

export function leerToken() {
  try {
    return localStorage.getItem(CLAVE_TOKEN);
  } catch {
    return null;
  }
}

export function guardarToken(token) {
  try {
    if (token) localStorage.setItem(CLAVE_TOKEN, token);
    else localStorage.removeItem(CLAVE_TOKEN);
  } catch {}
}

export function alExpirarSesion(oyente) {
  oyentes.add(oyente);
  return () => oyentes.delete(oyente);
}

export function notificarSesionExpirada() {
  guardarToken(null);
  oyentes.forEach((oyente) => oyente());
}
