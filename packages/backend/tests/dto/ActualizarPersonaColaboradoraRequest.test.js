import { ActualizarPersonaColaboradoraRequest } from "../../Dto/actualizarPersonaColaboradoraRequest.js";
import { BadRequestError } from "../../errors/AppError.js";

describe("ActualizarPersonaColaboradoraRequest", () => {
    test("rechaza un body vacío", () => {
        expect(() => new ActualizarPersonaColaboradoraRequest({}))
            .toThrow(new BadRequestError("debe enviarse al menos un campo para actualizar"));
    });

    test("rechaza campos desconocidos", () => {
        expect(() => new ActualizarPersonaColaboradoraRequest({ presentacion: "Hola", inventado: 1 })).toThrow(BadRequestError);
    });

    test("acepta null en los nombres para borrarlos", () => {
        const request = new ActualizarPersonaColaboradoraRequest({ nombreFantasia: null, nombre: null, apellido: null });

        expect(request.nombreFantasia).toBeNull();
        expect(request.nombre).toBeNull();
        expect(request.apellido).toBeNull();
    });

    test("rechaza un medio de contacto con tipo inválido", () => {
        expect(() => new ActualizarPersonaColaboradoraRequest({ mediosContacto: [{ tipo: "PALOMA", valor: "x" }] }))
            .toThrow(BadRequestError);
    });

    test("no agrega los campos que no vienen", () => {
        const request = new ActualizarPersonaColaboradoraRequest({ presentacion: "Hola" });

        expect(request).toEqual({ presentacion: "Hola" });
    });
});
