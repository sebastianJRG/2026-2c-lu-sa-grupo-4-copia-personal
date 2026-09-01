import { Router } from "express";

export function habilidadRoutes(habilidadController) {
  const router = Router();

  router.post("/", habilidadController.crearHabilidad);

  return router;
}
