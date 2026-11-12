import { ActualizarColectivoRequest } from "../../Dto/actualizarColectivoRequest.js";
import { BadRequestError } from "../../errors/AppError.js";

describe("ActualizarColectivoRequest", () => {
    test("rechaza un body vacío", () => {
        expect(() => new ActualizarColectivoRequest({}))
            .toThrow(new BadRequestError("debe enviarse al menos un campo para actualizar"));
    });

    test("rechaza campos desconocidos", () => {
        expect(() => new ActualizarColectivoRequest({ nombre: "X", inventado: true })).toThrow(BadRequestError);
    });

    test("rechaza un nombre vacío", () => {
        expect(() => new ActualizarColectivoRequest({ nombre: "  " })).toThrow(BadRequestError);
    });

    test("acepta null en la ubicación para borrarla", () => {
        const request = new ActualizarColectivoRequest({ pais: null, provincia: null, ciudad: null });

        expect(request.pais).toBeNull();
        expect(request.provincia).toBeNull();
        expect(request.ciudad).toBeNull();
    });

    test("no agrega los campos que no vienen", () => {
        const request = new ActualizarColectivoRequest({ nombre: "Nuevo" });

        expect(request).toEqual({ nombre: "Nuevo" });
    });
});
