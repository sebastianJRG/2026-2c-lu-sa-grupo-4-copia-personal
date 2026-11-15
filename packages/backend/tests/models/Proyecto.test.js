import { Proyecto } from "../../Models/proyecto.js";
import { EstadoProyecto } from "../../Models/estadoProyecto.js";

const crearProyecto = () => {
    return new Proyecto(
        "Sistema de donaciones",
        "Aplicación para gestionar donaciones",
        "SEMANAL",
        5,
        [],
        new Date(),
        null,
        null,
        []
    );
};

describe("Proyecto", () => {

    test("un proyecto nuevo comienza publicado", () => {
        const proyecto = crearProyecto();

        expect(proyecto.estado).toBe(EstadoProyecto.PUBLICADO);
    });

    test("un proyecto puede cerrarse", () => {
        const proyecto = crearProyecto();

        proyecto.cerrar();

        expect(proyecto.estado).toBe(EstadoProyecto.CERRADO);
        expect(proyecto.estaCerrado()).toBe(true);
        expect(proyecto.fechaCierre).toBeInstanceOf(Date);
    });

    test("cerrar un proyecto también deja de aceptar nuevas postulaciones", () => {
        const proyecto = crearProyecto();
        proyecto.busquedaAbierta = true;

        proyecto.cerrar();

        expect(proyecto.busquedaAbierta).toBe(false);
    });

    test("no se puede cerrar un proyecto que ya está cerrado", () => {
        const proyecto = crearProyecto();

        proyecto.cerrar();

        expect(() => proyecto.cerrar())
            .toThrow("El proyecto ya esta cerrado.");
    });

    test("un proyecto abierto permite agregar una colaboración", () => {
        const proyecto = crearProyecto();
        const colaboracion = { id: 1 };

        proyecto.agregarColaboracion(colaboracion);

        expect(proyecto.colaboraciones).toContain(colaboracion);
    });

    test("un proyecto cerrado no permite agregar una colaboración", () => {
        const proyecto = crearProyecto();
        const colaboracion = { id: 1 };

        proyecto.cerrar();

        expect(() => proyecto.agregarColaboracion(colaboracion))
            .toThrow("No se puede agregar colaborador a un proyecto cerrado.");
    });

});