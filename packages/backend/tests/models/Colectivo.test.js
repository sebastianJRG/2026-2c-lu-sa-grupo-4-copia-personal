import { Colectivo } from "../../Models/colectivo.js";

describe("Colectivo", () => {

    test("un colectivo nuevo no tiene notificaciones enviadas", () => {
        const colectivo = new Colectivo("ONG", "", "ONG", "Argentina", "CABA", "Palermo");

        expect(colectivo.notificacionesEnviadas).toEqual([]);
    });

    test("registra las notificaciones que envia", () => {
        const colectivo = new Colectivo("ONG", "", "ONG", "Argentina", "CABA", "Palermo");
        const notificacion = { contenido: "Hola" };

        colectivo.registrarNotificacionEnviada(notificacion);

        expect(colectivo.notificacionesEnviadas).toEqual([notificacion]);
    });

    test("devuelve los ids de los perfiles de todos sus proyectos", () => {
        const colectivo = new Colectivo("ONG", "", "ONG", "Argentina", "CABA", "Palermo");
        colectivo.proyectos = [{ perfiles: ["p1", "p2"] }, { perfiles: [] }, { perfiles: [{ _id: "p3" }] }];

        expect(colectivo.perfilesIds()).toEqual(["p1", "p2", "p3"]);
    });

    test("un colectivo sin proyectos no tiene perfiles", () => {
        const colectivo = new Colectivo("ONG", "", "ONG", "Argentina", "CABA", "Palermo");

        expect(colectivo.perfilesIds()).toEqual([]);
    });
});
