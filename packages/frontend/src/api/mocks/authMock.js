import { ErrorApi } from "../apiCliente";
import { catalogoService } from "../catalogoService";
import { guardarTokens, leerToken, notificarSesionExpirada } from "../sesion";
import { validarContrasenia, validarNombreUsuario } from "../../utils/validaciones";

const CLAVE = "g4-mock-db";
const LATENCIA = 400;

const SEMILLA = {
  usuarios: [
    { id: "u-colectivo", email: "colectivo@demo.com", password: "demo1234", rol: "COLECTIVO", perfilId: "c-1" },
    { id: "u-persona", email: "persona@demo.com", password: "demo1234", rol: "PERSONA_COLABORADORA", perfilId: "p-1" },
  ],
  colectivos: {
    "c-1": {
      id: "c-1",
      nombre: "Cooperativa La Huella",
      descripcion: "Cooperativa de trabajo del barrio que organiza un comedor y talleres.",
      tipoColectivo: "COOPERATIVA",
      pais: "ARGENTINA",
      provincia: "CIUDAD AUTÓNOMA DE BUENOS AIRES",
      ciudad: "Parque Patricios",
    },
  },
  personas: {
    "p-1": {
      id: "p-1",
      nombreFantasia: "riso",
      nombre: null,
      apellido: null,
      pronombres: "OTHERS",
      presentacion: "Desarrollo web hace cinco años y quiero dar una mano a proyectos comunitarios.",
      aceptaMensajeriaInterna: true,
      cuentas: [{ nombreUsuario: "riso-dev", tipoCuenta: "GITHUB" }],
      habilidades: [],
      mediosContacto: [{ tipo: "EMAIL", valor: "persona@demo.com" }],
    },
  },
};

function leerDb() {
  try {
    const guardada = localStorage.getItem(CLAVE);
    if (guardada) return JSON.parse(guardada);
  } catch {}
  return structuredClone(SEMILLA);
}

function guardarDb(db) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(db));
  } catch {}
}

function esperar() {
  return new Promise((resolver) => setTimeout(resolver, LATENCIA));
}

function nuevoId(prefijo) {
  return `${prefijo}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

function armarUsuario(db, usuario) {
  const perfil = usuario.rol === "COLECTIVO" ? db.colectivos[usuario.perfilId] : db.personas[usuario.perfilId];
  return { id: usuario.id, email: usuario.email, rol: usuario.rol, perfil };
}

// El authService "real" resuelve login/registro al objeto usuario, no a
// {token, usuario}: los tokens ya quedan guardados acá adentro, igual que
// hace authService.js con los suyos. Mantiene el mismo contrato en los dos modos.
function iniciarSesion(db, usuario) {
  guardarTokens({ accessToken: `mock.${usuario.id}`, refreshToken: `mock-refresh.${usuario.id}` });
  return armarUsuario(db, usuario);
}

function usuarioActual(db) {
  const token = leerToken();
  const usuario = token?.startsWith("mock.") ? db.usuarios.find((u) => u.id === token.slice(5)) : null;
  if (!usuario) {
    notificarSesionExpirada();
    throw new ErrorApi("Tu sesión expiró. Ingresá de nuevo.", 401);
  }
  return usuario;
}

function validarCredenciales(db, { email, password }) {
  const errorUsuario = validarNombreUsuario(email);
  if (errorUsuario) throw new ErrorApi(errorUsuario, 400);
  const errorPassword = validarContrasenia(password);
  if (errorPassword) throw new ErrorApi(errorPassword, 400);
  if (db.usuarios.some((u) => u.email === email.trim().toLowerCase())) throw new ErrorApi("Ya existe una cuenta con ese nombre de usuario", 409);
}

async function resolverHabilidades(ids = []) {
  if (!ids.length) return [];
  try {
    const catalogo = await catalogoService.habilidades();
    return ids.map((id) => catalogo.find((h) => h.id === id)).filter(Boolean).map(({ id, titulo, codigo }) => ({ id, titulo, codigo }));
  } catch {
    return ids.map((id) => ({ id, titulo: id, codigo: id }));
  }
}

function aplicarCambios(destino, cambios) {
  Object.entries(cambios).forEach(([clave, valor]) => {
    if (valor !== undefined) destino[clave] = valor === "" ? null : valor;
  });
}

export const authMock = {
  async login({ email, password }) {
    await esperar();
    const db = leerDb();
    const usuario = db.usuarios.find((u) => u.email === String(email).trim().toLowerCase() && u.password === password);
    if (!usuario) throw new ErrorApi("Nombre de usuario o contraseña incorrectos", 401);
    return iniciarSesion(db, usuario);
  },

  async yo() {
    await esperar();
    const db = leerDb();
    return armarUsuario(db, usuarioActual(db));
  },

  async registrarColectivo({ email, password, ...colectivo }) {
    await esperar();
    const db = leerDb();
    validarCredenciales(db, { email, password });
    const id = nuevoId("c");
    db.colectivos[id] = { id, descripcion: "", pais: null, provincia: null, ciudad: null, ...colectivo };
    const usuario = { id: nuevoId("u"), email: email.toLowerCase(), password, rol: "COLECTIVO", perfilId: id };
    db.usuarios.push(usuario);
    guardarDb(db);
    return iniciarSesion(db, usuario);
  },

  async registrarPersona({ email, password, habilidadesIds, ...persona }) {
    await esperar();
    const db = leerDb();
    validarCredenciales(db, { email, password });
    const id = nuevoId("p");
    db.personas[id] = {
      id,
      nombreFantasia: null,
      nombre: null,
      apellido: null,
      pronombres: "OTHERS",
      presentacion: "",
      cuentas: [],
      mediosContacto: [],
      aceptaMensajeriaInterna: false,
      ...persona,
      habilidades: await resolverHabilidades(habilidadesIds),
    };
    const usuario = { id: nuevoId("u"), email: email.toLowerCase(), password, rol: "PERSONA_COLABORADORA", perfilId: id };
    db.usuarios.push(usuario);
    guardarDb(db);
    return iniciarSesion(db, usuario);
  },

  async logout() {
    await esperar();
    guardarTokens();
  },
};

export const colectivoMock = {
  async actualizar(id, cambios) {
    await esperar();
    const db = leerDb();
    const usuario = usuarioActual(db);
    if (usuario.rol !== "COLECTIVO" || usuario.perfilId !== id) throw new ErrorApi("Solo el propio colectivo puede editar sus datos", 403);
    aplicarCambios(db.colectivos[id], cambios);
    guardarDb(db);
    return db.colectivos[id];
  },
};

export const personaMock = {
  async actualizar(id, { habilidadesIds, ...cambios }) {
    await esperar();
    const db = leerDb();
    const usuario = usuarioActual(db);
    if (usuario.rol !== "PERSONA_COLABORADORA" || usuario.perfilId !== id) throw new ErrorApi("Solo la propia persona puede editar sus datos", 403);
    aplicarCambios(db.personas[id], cambios);
    if (habilidadesIds) db.personas[id].habilidades = await resolverHabilidades(habilidadesIds);
    guardarDb(db);
    return db.personas[id];
  },
};
