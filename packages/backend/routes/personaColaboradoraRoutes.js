import { Router } from "express";

export function personaColaboradoraRoutes(personaColaboradoraController) {
  const router = Router();

  router.post("/", personaColaboradoraController.crearPersonaColaboradora);

  return router;
}
