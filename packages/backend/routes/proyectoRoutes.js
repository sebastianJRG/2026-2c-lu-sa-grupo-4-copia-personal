import { Router } from "express";

export function proyectoRoutes(proyectoController) {
  const router = Router();

  router.route("/")
    .get(proyectoController.obtenerProyectos)
    .post(proyectoController.crearProyecto);

  router.patch(
    "/:id/cerrar",
    proyectoController.cerrarProyecto
  );

  return router;
}
