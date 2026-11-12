import { CrearColectivoRequest } from "../../Dto/crearColectivoRequest.js";
import { BadRequestError } from "../../errors/AppError.js";

describe("CrearColectivoRequest", () => {
    const base = { nombre: "Fundación Ejemplo", tipoColectivo: "ONG" };

    test("acepta un colectivo sin ubicación", () => {
        const request = new CrearColectivoRequest(base);

        expect(request.pais).toBeUndefined();
        expect(request.provincia).toBeUndefined();
        expect(request.ciudad).toBeUndefined();
    });

    test("acepta un colectivo solo con país", () => {
        const request = new CrearColectivoRequest({ ...base, pais: "ARGENTINA" });

        expect(request.pais).toBe("ARGENTINA");
    });

    test("acepta la ubicación completa", () => {
        const request = new CrearColectivoRequest({ ...base, pais: "ARGENTINA", provincia: "BUENOS AIRES", ciudad: "La Plata" });

        expect(request.ciudad).toBe("La Plata");
    });

    test("rechaza una provincia sin país", () => {
        expect(() => new CrearColectivoRequest({ ...base, provincia: "BUENOS AIRES" }))
            .toThrow(new BadRequestError("Para indicar una provincia tenés que indicar el país"));
    });

    test("rechaza una ciudad sin provincia", () => {
        expect(() => new CrearColectivoRequest({ ...base, pais: "ARGENTINA", ciudad: "La Plata" }))
            .toThrow(new BadRequestError("Para indicar una ciudad tenés que indicar la provincia"));
    });
});
