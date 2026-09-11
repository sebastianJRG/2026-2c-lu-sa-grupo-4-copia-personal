import { Router } from "express";

export function habilidadRoutes(habilidadController) {
  const router = Router();

  router.route("/")
    .get(habilidadController.obtenerHabilidades)
    .post(habilidadController.crearHabilidad);

  return router;
}
