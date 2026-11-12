import { Postulacion } from "../../Models/postulacion.js";
import { EstadoPostulacion } from "../../Models/estadoPostulacion.js";
import { OrigenBaja } from "../../Models/origenBaja.js";
import { ConflictError } from "../../errors/AppError.js";

describe("Postulacion", () => {
    const conEstado = (estado) => {
        const postulacion = new Postulacion(false, "pc1", "perf1");
        postulacion.estado = estado;
        return postulacion;
    };

    test("una postulación nueva está PENDIENTE y sin baja", () => {
        const postulacion = new Postulacion(false, "pc1", "perf1");

        expect(postulacion.estado).toBe(EstadoPostulacion.PENDIENTE);
        expect(postulacion.fechaBaja).toBeNull();
        expect(postulacion.origenBaja).toBeNull();
    });

    test.each([EstadoPostulacion.PENDIENTE, EstadoPostulacion.ACEPTADA])(
        "la persona colaboradora puede darse de baja de una postulación %s",
        (estado) => {
            const postulacion = conEstado(estado);

            postulacion.darDeBaja(OrigenBaja.PERSONA_COLABORADORA);

            expect(postulacion.estado).toBe(EstadoPostulacion.BAJA);
            expect(postulacion.origenBaja).toBe(OrigenBaja.PERSONA_COLABORADORA);
            expect(postulacion.fechaBaja).toBeInstanceOf(Date);
        },
    );

    test("el colectivo puede desasociar a una persona ACEPTADA", () => {
        const postulacion = conEstado(EstadoPostulacion.ACEPTADA);

        postulacion.darDeBaja(OrigenBaja.COLECTIVO);

        expect(postulacion.estado).toBe(EstadoPostulacion.BAJA);
        expect(postulacion.origenBaja).toBe(OrigenBaja.COLECTIVO);
    });

    test("el colectivo no puede dar de baja una postulación PENDIENTE", () => {
        const postulacion = conEstado(EstadoPostulacion.PENDIENTE);

        expect(() => postulacion.darDeBaja(OrigenBaja.COLECTIVO)).toThrow(ConflictError);
        expect(postulacion.estado).toBe(EstadoPostulacion.PENDIENTE);
    });

    test.each([EstadoPostulacion.RECHAZADA, EstadoPostulacion.BAJA])(
        "no se puede dar de baja una postulación %s",
        (estado) => {
            const postulacion = conEstado(estado);

            expect(() => postulacion.darDeBaja(OrigenBaja.PERSONA_COLABORADORA)).toThrow(ConflictError);
            expect(postulacion.fechaBaja).toBeNull();
        },
    );
});
