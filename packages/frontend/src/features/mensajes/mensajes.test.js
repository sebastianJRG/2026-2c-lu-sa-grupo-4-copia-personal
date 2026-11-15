import { contraparte, detalleMensaje, textoMediosExternos } from "./mensajes";

const mensaje = {
  id: "n1",
  fecha: "2026-11-12T15:00:00Z",
  contenido: "Hola",
  colectivo: { id: "c1", nombre: "Cooperativa La Huella" },
  personaColaboradora: { id: "p1", nombreFantasia: null, nombre: "Lucía", apellido: "Ferreyra" },
  perfil: { id: "perf1", nombre: "Frontend", proyecto: { id: "py1", titulo: "Web del comedor" } },
  mediosExternosUtilizados: [],
};

describe("detalleMensaje", () => {
  test("arma perfil, proyecto y fecha", () => {
    expect(detalleMensaje(mensaje)).toBe("Perfil: Frontend · Web del comedor · 12/11/2026");
  });

  test("omite lo que no viene", () => {
    expect(detalleMensaje({ ...mensaje, perfil: null })).toBe("12/11/2026");
    expect(detalleMensaje({ ...mensaje, perfil: { id: "perf1", nombre: "Frontend", proyecto: null } })).toBe("Perfil: Frontend · 12/11/2026");
  });
});

describe("textoMediosExternos", () => {
  test("sin medios externos no muestra nada", () => {
    expect(textoMediosExternos(mensaje)).toBeNull();
    expect(textoMediosExternos({ ...mensaje, mediosExternosUtilizados: undefined })).toBeNull();
  });

  test("nombra los medios sin repetir", () => {
    expect(textoMediosExternos({ ...mensaje, mediosExternosUtilizados: [{ tipo: "EMAIL", valor: "a" }] })).toBe("También llegó por Email");
    expect(
      textoMediosExternos({
        ...mensaje,
        mediosExternosUtilizados: [{ tipo: "EMAIL", valor: "a" }, { tipo: "WHATSAPP", valor: "b" }, { tipo: "EMAIL", valor: "c" }, { tipo: "SMS", valor: "d" }],
      }),
    ).toBe("También llegó por Email, WhatsApp y SMS");
  });
});

describe("contraparte", () => {
  test("la persona ve al colectivo que le escribió", () => {
    expect(contraparte(mensaje, false)).toEqual({ nombre: "Cooperativa La Huella", href: null });
  });

  test("el colectivo ve a la destinataria con link a su perfil", () => {
    expect(contraparte(mensaje, true)).toEqual({ nombre: "Lucía Ferreyra", href: "/colaboradora?id=p1" });
  });
});
