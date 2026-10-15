import cors from "cors";
import "dotenv/config";
import express from "express";
import swaggerDocs from "./swagger.js";

import { ColaboracionRepository } from "./Repositories/ColaboracionRepository.js";
import { ColectivoRepository } from "./Repositories/ColectivoRepository.js";
import { HabilidadRepository } from "./Repositories/HabilidadRepository.js";
import { PaisRepository } from "./Repositories/PaisRepository.js";
import { PerfilRepository } from "./Repositories/PerfilRepository.js";
import { PersonaColaboradoraRepository } from "./Repositories/PersonaColaboradoraRepository.js";
import { ProvinciaRepository } from "./Repositories/ProvinciaRepository.js";
import { ProyectoRepository } from "./Repositories/ProyectoRepository.js";
import { TipoColectivoRepository } from "./Repositories/TipoColectivoRepository.js";

import { ColaboracionService } from "./Services/ColaboracionService.js";
import { ColectivoService } from "./Services/ColectivoService.js";
import { HabilidadService } from "./Services/HabilidadService.js";
import { PaisService } from "./Services/PaisService.js";
import { PerfilService } from "./Services/PerfilService.js";
import { PersonaColaboradoraService } from "./Services/PersonaColaboradoraService.js";
import { ProvinciaService } from "./Services/ProvinciaService.js";
import { ProyectoService } from "./Services/ProyectoService.js";
import { TipoColectivoService } from "./Services/TipoColectivoService.js";

import { ColaboracionController } from "./Controllers/ColaboracionController.js";
import { ColectivoController } from "./Controllers/ColectivoController.js";
import { HabilidadController } from "./Controllers/HabilidadController.js";
import { PaisController } from "./Controllers/PaisController.js";
import { PerfilController } from "./Controllers/PerfilController.js";
import { PersonaColaboradoraController } from "./Controllers/PersonaColaboradoraController.js";
import { ProvinciaController } from "./Controllers/ProvinciaController.js";
import { ProyectoController } from "./Controllers/ProyectoController.js";
import { TipoColectivoController } from "./Controllers/TipoColectivoController.js";

import { errorHandler } from "./middlewares/errorHandler.js";
import { errorLogger } from "./middlewares/errorLogger.js";
import { notFoundHandler } from "./middlewares/notFoundHandler.js";

import { colaboracionRoutes } from "./routes/colaboracionRoutes.js";
import { colectivoRoutes } from "./routes/colectivoRoutes.js";
import { habilidadRoutes } from "./routes/habilidadRoutes.js";
import { paisRoutes } from "./routes/paisRoutes.js";
import { perfilRoutes } from "./routes/perfilRoutes.js";
import { personaColaboradoraRoutes } from "./routes/personaColaboradoraRoutes.js";
import { provinciaRoutes } from "./routes/provinciaRoutes.js";
import { proyectoRoutes } from "./routes/proyectoRoutes.js";
import { tipoColectivoRoutes } from "./routes/tipoColectivoRoutes.js";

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

const habilidadService = new HabilidadService(habilidadRepository);
const paisService = new PaisService(paisRepository);
const provinciaService = new ProvinciaService(provinciaRepository);
const tipoColectivoService = new TipoColectivoService(tipoColectivoRepository);
const colectivoService = new ColectivoService(
    colectivoRepository,
    paisService,
    provinciaService,
    tipoColectivoService,
);
const proyectoService = new ProyectoService(
  proyectoRepository,
  colectivoRepository,
  perfilRepository,
);
const personaColaboradoraService = new PersonaColaboradoraService(
  personaColaboradoraRepository,
  habilidadRepository,
);
const colaboracionService = new ColaboracionService(
  proyectoRepository,
  colaboracionRepository,
  personaColaboradoraRepository,
);
const perfilService = new PerfilService(
  perfilRepository,
  habilidadRepository,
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

app.use("/habilidad", habilidadRoutes(habilidadController));
app.use("/pais", paisRoutes(paisController));
app.use("/provincia", provinciaRoutes(provinciaController));
app.use("/tipo-colectivo", tipoColectivoRoutes(tipoColectivoController));
app.use("/colectivo", colectivoRoutes(colectivoController));
app.use("/proyecto", proyectoRoutes(proyectoController));
app.use(
  "/persona-colaboradora",
  personaColaboradoraRoutes(personaColaboradoraController),
);
app.use("/colaboracion", colaboracionRoutes(colaboracionController));
app.use("/perfil", perfilRoutes(perfilController));

app.use(notFoundHandler)
app.use(errorLogger)
app.use(errorHandler)

app.listen(process.env.SERVER_PORT, () => {
  console.log(`Backend escuchando en puerto ${process.env.SERVER_PORT}`);
});

