import { Perfil } from "../../Models/perfil.js";
import { Proyecto } from "../../Models/proyecto.js";

const react = { id: 1, codigo: "REACT" };
const node = { id: 2, codigo: "NODE" };

const crearPerfil = () =>
    new Perfil(
        "Desarrollador Full Stack",
        "Buscamos un perfil proactivo para colaborar en el desarrollo y mantenimiento del MVP de la plataforma",
        "HORAS_TOTALES",
        20,
        ["GRATUITA"],
        [react,node],
        []
    );

const crearProyecto = () =>
    new Proyecto(
        "Sistema de donaciones",
        "Aplicación para gestionar donaciones",
        new Date(),
        new Date(),
        null,
        []
    )

describe ("Perfil", () => {
    
    test("se crea un perfil", () => {
        const perfil = crearPerfil();

        expect(perfil).toStrictEqual(new Perfil(
            "Desarrollador Full Stack",
            "Buscamos un perfil proactivo para colaborar en el desarrollo y mantenimiento del MVP de la plataforma",
            "HORAS_TOTALES",
            20,
            ["GRATUITA"],
            [react, node],
            []
        ))
    });

    test("se puede agregar un proyecto", () => {
        const perfil = crearPerfil();

        const proyecto = crearProyecto();

        perfil.agregarProyecto(proyecto);

        expect(perfil.proyectoId).toBe(proyecto);
    });

    test("el perfil es compatible con ciertas habilidades", () => {
        const perfil = crearPerfil();

        expect(perfil.esCompatible(["REACT", "NODE"])).toBeTruthy();
    });

    test("no se puede agregar un proyecto si este esta cerrado", () => {
        const perfil = crearPerfil();

        const proyecto = crearProyecto();
        proyecto.cerrar();

        expect(() => perfil.agregarProyecto(proyecto)).toThrow();
    });
});
