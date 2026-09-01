import { Router } from "express";

export function proyectoRoutes(proyectoController) {
  const router = Router();

  router.post("/", proyectoController.crearProyecto);

  return router;
}
