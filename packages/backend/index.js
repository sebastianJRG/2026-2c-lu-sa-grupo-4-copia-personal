import "dotenv/config";
import express from "express";
import cors from "cors";
import swaggerDocs from "./swagger.js";

import { PersonaColaboradoraRepository } from "./Repositories/PersonaColaboradoraRepository.js";
import { ColectivoRepository } from "./Repositories/ColectivoRepository.js";
import { HabilidadRepository } from "./Repositories/HabilidadRepository.js";
import { ProyectoRepository } from "./Repositories/ProyectoRepository.js";
import { ColaboracionRepository } from "./Repositories/ColaboracionRepository.js";

import { PersonaColaboradoraService } from "./Services/PersonaColaboradoraService.js";
import { ColectivoService } from "./Services/ColectivoService.js";
import { HabilidadService } from "./Services/HabilidadService.js";
import { ProyectoService } from "./Services/ProyectoService.js";
import { ColaboracionService } from "./Services/ColaboracionService.js";

import { PersonaColaboradoraController } from "./Controllers/PersonaColaboradoraController.js";
import { ColectivoController } from "./Controllers/ColectivoController.js";
import { HabilidadController } from "./Controllers/HabilidadController.js";
import { ProyectoController } from "./Controllers/ProyectoController.js";
import { ColaboracionController } from "./Controllers/ColaboracionController.js";

import { personaColaboradoraRoutes } from "./routes/personaColaboradoraRoutes.js";
import { colectivoRoutes } from "./routes/colectivoRoutes.js";
import { habilidadRoutes } from "./routes/habilidadRoutes.js";
import { proyectoRoutes } from "./routes/proyectoRoutes.js";
import { colaboracionRoutes } from "./routes/colaboracionRoutes.js";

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

swaggerDocs(app);

// cableado de dependencias: repositories -> services -> controllers -> routers
const personaColaboradoraRepository = new PersonaColaboradoraRepository();
const colectivoRepository = new ColectivoRepository();
const habilidadRepository = new HabilidadRepository();
const proyectoRepository = new ProyectoRepository();
const colaboracionRepository = new ColaboracionRepository();

const habilidadService = new HabilidadService(habilidadRepository);
const colectivoService = new ColectivoService(colectivoRepository);
const proyectoService = new ProyectoService(
  proyectoRepository,
  colectivoRepository,
  habilidadRepository,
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

const habilidadController = new HabilidadController(habilidadService);
const colectivoController = new ColectivoController(colectivoService);
const proyectoController = new ProyectoController(proyectoService);
const personaColaboradoraController = new PersonaColaboradoraController(
  personaColaboradoraService,
);
const colaboracionController = new ColaboracionController(colaboracionService);

app.use("/habilidad", habilidadRoutes(habilidadController));
app.use("/colectivo", colectivoRoutes(colectivoController));
app.use("/proyecto", proyectoRoutes(proyectoController));
app.use(
  "/persona-colaboradora",
  personaColaboradoraRoutes(personaColaboradoraController),
);
app.use("/colaboracion", colaboracionRoutes(colaboracionController));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Error interno del servidor" });
});

app.listen(process.env.SERVER_PORT, () => {
  console.log(`Backend escuchando en puerto ${process.env.SERVER_PORT}`);
});

