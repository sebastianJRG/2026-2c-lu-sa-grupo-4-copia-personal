import { Router } from "express";
import { autorizarRoles } from "../middlewares/autorizarRoles.js";
import { ROLES } from "../Models/rol.js";

export function postulacionRoutes(postulacionController) {
  const router = Router();

  router.route("/")
    .get((req, res, next) => postulacionController.obtenerPostulaciones(req, res, next))
    .post(autorizarRoles(ROLES.PERSONA_COLABORADORA), (req, res, next) => postulacionController.crearPostulacion(req, res, next))

  router.route("/:id/estado")
    .patch(autorizarRoles(ROLES.COLECTIVO), (req, res, next) => postulacionController.actualizarEstadoPostulacion(req, res, next))

  return router;
}
