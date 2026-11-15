import { COINCIDENCIA, coincidenciaDeProyecto } from "./coincidencia";

const perfil = (requeridas, opcionales = []) => ({
  habilidadesRequeridas: requeridas.map((codigo) => ({ codigo })),
  habilidadesOpcionales: opcionales.map((codigo) => ({ codigo })),
});

describe("coincidenciaDeProyecto", () => {
  test("es TOTAL si cumple todas las requeridas de algún perfil", () => {
    const proyecto = { perfiles: [perfil(["REACT", "mongodb"]), perfil(["REACT"])] };
    expect(coincidenciaDeProyecto(proyecto, ["REACT"])).toEqual({
      tipo: COINCIDENCIA.TOTAL,
      cumplidas: 1,
      requeridas: 1,
    });
  });

  test("es PARCIAL si cumple solo algunas requeridas", () => {
    const proyecto = { perfiles: [perfil(["REACT", "mongodb"])] };
    expect(coincidenciaDeProyecto(proyecto, ["REACT"])).toEqual({
      tipo: COINCIDENCIA.PARCIAL,
      cumplidas: 1,
      requeridas: 2,
    });
  });

  test("entre parciales elige el perfil con mayor proporción cumplida", () => {
    const proyecto = { perfiles: [perfil(["REACT", "mongodb", "pandas"]), perfil(["REACT", "Node", "pandas"])] };
    expect(coincidenciaDeProyecto(proyecto, ["REACT", "Node"])).toMatchObject({ cumplidas: 2, requeridas: 3 });
  });

  test("sin requeridas en común no hay coincidencia", () => {
    const proyecto = { perfiles: [perfil(["pandas"], ["REACT"])] };
    expect(coincidenciaDeProyecto(proyecto, ["REACT"])).toBeUndefined();
  });

  test("ignora los perfiles sin requeridas", () => {
    expect(coincidenciaDeProyecto({ perfiles: [perfil([])] }, ["REACT"])).toBeUndefined();
  });
});
