const CLAVE_ACCESS_TOKEN = "g4-access-token";
const CLAVE_REFRESH_TOKEN = "g4-refresh-token";
const oyentes = new Set();

function leer(clave) {
  try {
    return localStorage.getItem(clave);
  } catch {
    return null;
  }
}

function guardar(clave, valor) {
  try {
    if (valor) localStorage.setItem(clave, valor);
    else localStorage.removeItem(clave);
  } catch {}
}

export function leerToken() {
  return leer(CLAVE_ACCESS_TOKEN);
}

export function leerRefreshToken() {
  return leer(CLAVE_REFRESH_TOKEN);
}

// El backend devuelve siempre los dos tokens juntos (accessToken + refreshToken).
// Sin argumentos, borra la sesión guardada.
export function guardarTokens({ accessToken, refreshToken } = {}) {
  guardar(CLAVE_ACCESS_TOKEN, accessToken ?? null);
  guardar(CLAVE_REFRESH_TOKEN, refreshToken ?? null);
}

export function alExpirarSesion(oyente) {
  oyentes.add(oyente);
  return () => oyentes.delete(oyente);
}

export function notificarSesionExpirada() {
  guardarTokens();
  oyentes.forEach((oyente) => oyente());
}
