import { Router } from "express";

export function personaColaboradoraRoutes(personaColaboradoraController) {
  const router = Router();

  router.route("/")
    .get(personaColaboradoraController.obtenerPersonasColaboradoras)
    .post(personaColaboradoraController.crearPersonaColaboradora);

  return router;
}
