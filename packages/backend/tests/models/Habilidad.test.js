import { Habilidad } from "../../Models/habilidad.js";

describe("Habilidad", () => {
    test("el código es el título en snake case", () => {
        expect(Habilidad.normalizarCodigo("Desarrollo Web React")).toBe("desarrollo_web_react");
    });

    test("el código no tiene tildes ni caracteres especiales", () => {
        expect(Habilidad.normalizarCodigo("  Diseño UX/UI  ")).toBe("diseno_ux_ui");
    });

    test("desdeTitulo arma la habilidad con el código normalizado", () => {
        const habilidad = Habilidad.desdeTitulo("Testing E2E con Cypress", "Pruebas end-to-end");

        expect(habilidad.titulo).toBe("Testing E2E con Cypress");
        expect(habilidad.codigo).toBe("testing_e2e_con_cypress");
        expect(habilidad.descripcion).toBe("Pruebas end-to-end");
    });
});
