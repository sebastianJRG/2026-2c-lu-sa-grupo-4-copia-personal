import { Router } from "express";

export function perfilRoutes(perfilController) {
  const router = Router();

  router.route("/")
    .get((req, res, next) => perfilController.obtenerPerfiles(req, res, next))
    .post((req, res, next) => perfilController.crearPerfil(req, res, next))

  return router;
}