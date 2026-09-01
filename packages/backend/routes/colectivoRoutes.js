import { Router } from "express";

export function colectivoRoutes(colectivoController) {
  const router = Router();

  router.post("/", colectivoController.crearColectivo);

  return router;
}
