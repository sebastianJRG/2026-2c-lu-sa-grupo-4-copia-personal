import { Router } from "express";

export function colaboracionRoutes(colaboracionController) {
  const router = Router();

  router.route("/")
    .post(colaboracionController.crearColaboracion);

  return router;
}