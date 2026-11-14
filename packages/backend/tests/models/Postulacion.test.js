import { Postulacion } from "../../Models/postulacion.js";
import { EstadoPostulacion } from "../../Models/estadoPostulacion.js";

describe("Postulacion", () => {
    test("una postulación nueva está PENDIENTE y sin baja", () => {
        const postulacion = new Postulacion(false, "pc1", "perf1");

        expect(postulacion.estado).toBe(EstadoPostulacion.PENDIENTE);
        expect(postulacion.fechaBaja).toBeNull();
        expect(postulacion.origenBaja).toBeNull();
    });
});
