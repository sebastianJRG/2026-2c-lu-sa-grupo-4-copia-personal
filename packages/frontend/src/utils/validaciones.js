// Reglas que calcan las de los schemas Zod del backend (crearUsuario.js),
// para avisar los mismos errores en el formulario antes del round-trip.

export function validarNombreUsuario(valor) {
  const limpio = (valor ?? "").trim();
  if (!limpio) return "Ingresá un nombre de usuario";
  if (limpio.length < 4 || limpio.length > 30) return "El nombre de usuario debe tener entre 4 y 30 caracteres";
  return undefined;
}

export function validarContrasenia(valor) {
  const texto = valor ?? "";
  if (texto.length < 8) return "La contraseña tiene que tener al menos 8 caracteres";
  if (texto.length > 64) return "La contraseña no puede exceder los 64 caracteres";
  if (!/[A-Z]/.test(texto)) return "La contraseña tiene que tener al menos una letra mayúscula";
  if (!/[a-z]/.test(texto)) return "La contraseña tiene que tener al menos una letra minúscula";
  if (!/[0-9]/.test(texto)) return "La contraseña tiene que tener al menos un número";
  if (!/[\W_]/.test(texto)) return "La contraseña tiene que tener al menos un carácter especial";
  return undefined;
}
