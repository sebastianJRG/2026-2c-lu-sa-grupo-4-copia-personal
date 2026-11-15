import { cupoPorPerfil, filtrarPostulaciones, masRecientesPrimero, puedeDarseDeBaja, puedeDesasociar } from "./postulaciones";

const post = (id, estado, perfil, proyecto = { id: "py1" }, fechaPostulacion = "2026-11-01T00:00:00Z") => ({ id, estado, perfil, proyecto, fechaPostulacion });
const front = { id: "f", nombre: "Front", limiteColaboraciones: 2 };
const back = { id: "b", nombre: "Back", limiteColaboraciones: null };

test.each([
  ["PENDIENTE", false, false],
  ["ACEPTADA", true, true],
  ["RECHAZADA", false, false],
  ["BAJA", false, false],
])("%s: la persona puede darse de baja=%s, el colectivo puede desasociar=%s", (estado, baja, desasociar) => {
  expect(puedeDarseDeBaja({ estado })).toBe(baja);
  expect(puedeDesasociar({ estado })).toBe(desasociar);
});

test("ordena de la más reciente a la más vieja sin modificar el original", () => {
  const vieja = post("1", "PENDIENTE", front, undefined, "2026-10-01T00:00:00Z");
  const nueva = post("2", "PENDIENTE", front, undefined, "2026-11-10T00:00:00Z");
  const original = [vieja, nueva];
  expect(masRecientesPrimero(original)).toEqual([nueva, vieja]);
  expect(original).toEqual([vieja, nueva]);
});

describe("cupoPorPerfil", () => {
  test("cuenta solo las aceptadas contra el límite", () => {
    const cupos = cupoPorPerfil([
      post("1", "ACEPTADA", front),
      post("2", "PENDIENTE", front),
      post("3", "RECHAZADA", front),
      post("4", "BAJA", front),
    ]);
    expect(cupos.f).toEqual({ aceptadas: 1, limite: 2, lleno: false });
  });

  test("se llena al llegar al límite", () => {
    const cupos = cupoPorPerfil([post("1", "ACEPTADA", front), post("2", "ACEPTADA", front), post("3", "PENDIENTE", front)]);
    expect(cupos.f.lleno).toBe(true);
  });

  test("un perfil sin límite nunca se llena", () => {
    const cupos = cupoPorPerfil([post("1", "ACEPTADA", back), post("2", "ACEPTADA", back)]);
    expect(cupos.b).toEqual({ aceptadas: 2, limite: null, lleno: false });
  });
});

test("filtra por proyecto, perfil y estado combinados", () => {
  const a = post("1", "PENDIENTE", front, { id: "py1" });
  const b = post("2", "ACEPTADA", back, { id: "py1" });
  const c = post("3", "PENDIENTE", back, { id: "py2" });
  const todas = [a, b, c];

  expect(filtrarPostulaciones(todas, {})).toEqual(todas);
  expect(filtrarPostulaciones(todas, { proyectoId: "py1" })).toEqual([a, b]);
  expect(filtrarPostulaciones(todas, { perfilId: "b", estado: "PENDIENTE" })).toEqual([c]);
});
