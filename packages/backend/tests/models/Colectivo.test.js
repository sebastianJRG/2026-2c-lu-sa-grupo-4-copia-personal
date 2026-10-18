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
});
