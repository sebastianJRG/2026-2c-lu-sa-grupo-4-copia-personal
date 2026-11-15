import { CrearPersonaColaboradoraRequest } from "../../Dto/crearPersonaColaboradoraRequest.js";
import { BadRequestError } from "../../errors/AppError.js";

describe("CrearPersonaColaboradoraRequest", () => {
    const mensaje = "Indicá un nombre de fantasía, o nombre y apellido";

    test("acepta una persona anónima solo con nombre de fantasía", () => {
        const request = new CrearPersonaColaboradoraRequest({ nombreFantasia: "riso" });

        expect(request.nombreFantasia).toBe("riso");
        expect(request.nombre).toBeUndefined();
        expect(request.habilidadesIds).toEqual([]);
    });

    test("acepta nombre y apellido sin nombre de fantasía", () => {
        const request = new CrearPersonaColaboradoraRequest({ nombre: "Ana", apellido: "Pérez" });

        expect(request.nombre).toBe("Ana");
        expect(request.apellido).toBe("Pérez");
    });

    test("rechaza nombre sin apellido ni nombre de fantasía", () => {
        expect(() => new CrearPersonaColaboradoraRequest({ nombre: "Ana" }))
            .toThrow(new BadRequestError(mensaje));
    });

    test("rechaza una persona sin nombre de fantasía ni nombre completo", () => {
        expect(() => new CrearPersonaColaboradoraRequest({ nombreFantasia: "  " }))
            .toThrow(new BadRequestError(mensaje));
    });
});
