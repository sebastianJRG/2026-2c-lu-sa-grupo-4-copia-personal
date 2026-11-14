import cors from "cors";
import "dotenv/config";
import express from "express";
import swaggerDocs from "./swagger.js";
import { conectarDB } from "./db.js";

import { ColaboracionRepository } from "./Repositories/ColaboracionRepository.js";
import { ColectivoRepository } from "./Repositories/ColectivoRepository.js";
import { HabilidadRepository } from "./Repositories/HabilidadRepository.js";
import { PaisRepository } from "./Repositories/PaisRepository.js";
import { PersonaColaboradoraRepository } from "./Repositories/PersonaColaboradoraRepository.js";
import { ProvinciaRepository } from "./Repositories/ProvinciaRepository.js";
import { ProyectoRepository } from "./Repositories/ProyectoRepository.js";
import { TipoColectivoRepository } from "./Repositories/TipoColectivoRepository.js";
import { PerfilRepository } from "./Repositories/PerfilRepository.js";
import { NotificacionRepository } from "./Repositories/NotificacionRepository.js";
import { HitoRepository } from "./Repositories/HitoRepository.js";
import { PostulacionRepository } from "./Repositories/PostulacionRepository.js";
import { UsuarioRepository } from "./Repositories/UsuarioRepository.js"; // <-- Agregado

import { PersonaColaboradoraService } from "./Services/PersonaColaboradoraService.js";
import { ColectivoService } from "./Services/ColectivoService.js";
import { HabilidadService } from "./Services/HabilidadService.js";
import { ProyectoService } from "./Services/ProyectoService.js";
import { ColaboracionService } from "./Services/ColaboracionService.js";
import { PaisService } from "./Services/PaisService.js";
import { ProvinciaService } from "./Services/ProvinciaService.js";
import { TipoColectivoService } from "./Services/TipoColectivoService.js";
import { PerfilService } from "./Services/PerfilService.js";
import { NotificacionService } from "./Services/NotificacionService.js";
import { HitoService } from "./Services/HitoService.js";
import { PostulacionService } from "./Services/PostulacionService.js";
import { UsuarioService } from "./Services/UsuarioService.js"; // <-- Agregado

import { PersonaColaboradoraController } from "./Controllers/PersonaColaboradoraController.js";
import { ColectivoController } from "./Controllers/ColectivoController.js";
import { HabilidadController } from "./Controllers/HabilidadController.js";
import { ProyectoController } from "./Controllers/ProyectoController.js";
import { ColaboracionController } from "./Controllers/ColaboracionController.js";
import { PaisController } from "./Controllers/PaisController.js";
import { ProvinciaController } from "./Controllers/ProvinciaController.js";
import { TipoColectivoController } from "./Controllers/TipoColectivoController.js";
import { PerfilController } from "./Controllers/PerfilController.js";
import { NotificacionController } from "./Controllers/NotificacionController.js";
import { HitoController } from "./Controllers/HitoController.js";
import { PostulacionController } from "./Controllers/PostulacionController.js";
import { UsuarioController } from "./Controllers/UsuarioController.js"; // <-- Agregado

import { notFoundHandler } from "./middlewares/notFoundHandler.js";
import { errorLogger } from "./middlewares/errorLogger.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import { autenticar } from "./middlewares/autenticar.js";

import { personaColaboradoraRoutes } from "./routes/personaColaboradoraRoutes.js";
import { notificacionRoutes } from "./routes/notificacionRoutes.js";
import { colectivoRoutes } from "./routes/colectivoRoutes.js";
import { habilidadRoutes } from "./routes/habilidadRoutes.js";
import { proyectoRoutes } from "./routes/proyectoRoutes.js";
import { colaboracionRoutes } from "./routes/colaboracionRoutes.js";
import { paisRoutes } from "./routes/paisRoutes.js";
import { provinciaRoutes } from "./routes/provinciaRoutes.js";
import { tipoColectivoRoutes } from "./routes/tipoColectivoRoutes.js";
import { perfilRoutes } from "./routes/perfilRoutes.js";
import { hitoRoutes } from "./routes/hitoRoutes.js";
import { postulacionRoutes } from "./routes/postulacionRoutes.js";
import { usuarioRoutes } from "./routes/usuarioRoutes.js"; // <-- Agregado

const app = express();

app.use(express.json());
app.use(
  cors({
    origin: process.env.ALLOWED_ORIGINS
      ? process.env.ALLOWED_ORIGINS.split(",").map((o) => o.trim())
      : true,
  }),
);

app.get("/hello", (req, res) => {
  res.json({ message: "hello world" });
});

/**
 * @swagger
 * /health:
 *   get:
 *     summary: Verifica que el backend este operativo
 *     tags: [Sistema]
 *     security: []
 *     responses:
 *       200:
 *         description: El backend responde correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: ok
 *                 uptime:
 *                   type: number
 *                   description: Segundos desde que arranco el proceso
 *                   example: 128.45
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 */
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

swaggerDocs(app);

// cableado de dependencias: repositories -> services -> controllers -> routers
const personaColaboradoraRepository = new PersonaColaboradoraRepository();
const colectivoRepository = new ColectivoRepository();
const habilidadRepository = new HabilidadRepository();
const proyectoRepository = new ProyectoRepository();
const colaboracionRepository = new ColaboracionRepository();
const paisRepository = new PaisRepository();
const provinciaRepository = new ProvinciaRepository();
const tipoColectivoRepository = new TipoColectivoRepository();
const perfilRepository = new PerfilRepository();
const notificacionRepository = new NotificacionRepository();
const hitoRepository = new HitoRepository();
const postulacionRepository = new PostulacionRepository();
const usuarioRepository = new UsuarioRepository(); // <-- Instanciado

const habilidadService = new HabilidadService(habilidadRepository);
const paisService = new PaisService(paisRepository);
const provinciaService = new ProvinciaService(provinciaRepository);
const tipoColectivoService = new TipoColectivoService(tipoColectivoRepository);
const colectivoService = new ColectivoService(
  colectivoRepository,
  paisService,
  provinciaService,
  tipoColectivoService,
  postulacionRepository,
  personaColaboradoraRepository,
);
const proyectoService = new ProyectoService(
  proyectoRepository,
  colectivoRepository,
  perfilRepository,
  postulacionRepository,
);
const personaColaboradoraService = new PersonaColaboradoraService(
  personaColaboradoraRepository,
  habilidadRepository,
  proyectoRepository,
  postulacionRepository,
  colectivoRepository,
);
const colaboracionService = new ColaboracionService(
  proyectoRepository,
  colaboracionRepository,
  personaColaboradoraRepository,
);
const perfilService = new PerfilService(
  perfilRepository,
  habilidadRepository,
  proyectoRepository,
  personaColaboradoraRepository,
);
const notificacionService = new NotificacionService(
  notificacionRepository,
  personaColaboradoraRepository,
  colectivoRepository,
  perfilRepository,
);
const hitoService = new HitoService(
    hitoRepository,
    proyectoRepository
);
const postulacionService = new PostulacionService(
  perfilRepository,
  postulacionRepository,
  personaColaboradoraRepository,
  proyectoRepository,
);
const usuarioService = new UsuarioService(
    usuarioRepository,
    colectivoRepository,
    personaColaboradoraRepository
);

const habilidadController = new HabilidadController(habilidadService);
const paisController = new PaisController(paisService);
const provinciaController = new ProvinciaController(provinciaService);
const tipoColectivoController = new TipoColectivoController(tipoColectivoService);
const colectivoController = new ColectivoController(colectivoService);
const proyectoController = new ProyectoController(proyectoService);
const personaColaboradoraController = new PersonaColaboradoraController(
  personaColaboradoraService,
);
const colaboracionController = new ColaboracionController(colaboracionService);
const perfilController = new PerfilController(perfilService);
const notificacionController = new NotificacionController(notificacionService);
const hitoController = new HitoController(hitoService);
const postulacionController = new PostulacionController(postulacionService);
const usuarioController = new UsuarioController(usuarioService); // <-- Instanciado

// Rutas publicas: catalogos y autenticacion.
app.use("/habilidad", habilidadRoutes(habilidadController));
app.use("/pais", paisRoutes(paisController));
app.use("/provincia", provinciaRoutes(provinciaController));
app.use("/tipo-colectivo", tipoColectivoRoutes(tipoColectivoController));
app.use("/usuario", usuarioRoutes(usuarioController));

// Estos dos aplican autenticar adentro de su router: el alta (POST /) queda publica
// porque es el registro, y de ahi sale el perfilId que exige POST /usuario.
// El resto de sus endpoints si requiere token.
app.use("/colectivo", colectivoRoutes(colectivoController));
app.use(
  "/persona-colaboradora",
  personaColaboradoraRoutes(personaColaboradoraController),
);

// Rutas protegidas: requieren Authorization: Bearer <accessToken>.
app.use("/proyecto", autenticar, proyectoRoutes(proyectoController));
app.use("/colaboracion", autenticar, colaboracionRoutes(colaboracionController));
app.use("/perfil", autenticar, perfilRoutes(perfilController));
app.use("/notificaciones", autenticar, notificacionRoutes(notificacionController));
app.use("/hito", autenticar, hitoRoutes(hitoController));
app.use("/postulacion", autenticar, postulacionRoutes(postulacionController));

app.use(notFoundHandler)
app.use(errorLogger)
app.use(errorHandler)

const VARIABLES_REQUERIDAS = ["JWT_ACCESS_SECRET", "JWT_REFRESH_SECRET"];

async function iniciar() {
  const faltantes = VARIABLES_REQUERIDAS.filter((clave) => !process.env[clave]);

  if (faltantes.length > 0) {
    throw new Error(
      `Faltan variables de entorno obligatorias: ${faltantes.join(", ")}`,
    );
  }

  await conectarDB();

  await paisRepository.sembrar();
  await provinciaRepository.sembrar();
  await tipoColectivoRepository.sembrar();

  app.listen(process.env.SERVER_PORT, () => {
    console.log(`Backend escuchando en puerto ${process.env.SERVER_PORT}`);
  });
}

iniciar().catch((error) => {
  console.error("No se pudo iniciar el backend:", error);
  process.exit(1);
});