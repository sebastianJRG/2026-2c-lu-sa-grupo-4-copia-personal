import { Router } from "express";

export function colectivoRoutes(colectivoController) {
  const router = Router();

  router.route("/")
    .get(colectivoController.obtenerColectivos)
    .post(colectivoController.crearColectivo);

  return router;
}
