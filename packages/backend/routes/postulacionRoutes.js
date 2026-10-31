import { Router } from "express";

export function postulacionRoutes(postulacionController) {
  const router = Router();

  router.route("/")
    .get((req, res, next) => postulacionController.obtenerPostulaciones(req, res, next))
    .post((req, res, next) => postulacionController.crearPostulacion(req, res, next))

  router.route("/:id/estado")
    .patch((req, res, next) => postulacionController.actualizarEstadoPostulacion(req, res, next))

  return router;
}
