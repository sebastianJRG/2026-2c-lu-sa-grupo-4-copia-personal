import { ErrorApi } from "../apiCliente";
import { catalogoService } from "../catalogoService";
import { leerToken, notificarSesionExpirada } from "../sesion";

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

function sesion(db, usuario) {
  return { token: `mock.${usuario.id}`, usuario: armarUsuario(db, usuario) };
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
  if (!email || !/^\S+@\S+\.\S+$/.test(email)) throw new ErrorApi("Ingresá un email válido", 400);
  if (!password || password.length < 8) throw new ErrorApi("La contraseña tiene que tener al menos 8 caracteres", 400);
  if (db.usuarios.some((u) => u.email === email.toLowerCase())) throw new ErrorApi("Ya existe una cuenta con ese email", 409);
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
    if (!usuario) throw new ErrorApi("Email o contraseña incorrectos", 401);
    return sesion(db, usuario);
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
    return sesion(db, usuario);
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
    return sesion(db, usuario);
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
