import { aProyectoCardProps, filtrarPorHabilidades, perfilTieneCuposCompletos, proyectoTieneCuposCompletos } from "./proyectosCompatibles";

const hab = (codigo) => ({ id: `h-${codigo}`, codigo, titulo: codigo });
const proyecto = (id, perfiles, extra = {}) => ({
  id,
  titulo: `Proyecto ${id}`,
  descripcion: "desc",
  estado: "PUBLICADO",
  colectivo: { id: "c1", nombre: "ONG", ciudad: "Palermo", provincia: "BUENOS AIRES", pais: "ARGENTINA" },
  perfilesCompatibles: perfiles,
  ...extra,
});
const perfil = (id, requeridas, opcionales = [], extra = {}) => ({
  id,
  nombre: `Perfil ${id}`,
  unidadCompromiso: "HORAS_SEMANALES",
  cantidadHoras: 6,
  modalidadesColaboracion: ["GRATUITA"],
  habilidadesRequeridas: requeridas.map(hab),
  habilidadesOpcionales: opcionales.map(hab),
  ...extra,
});

describe("filtrarPorHabilidades", () => {
  const front = proyecto("p1", [perfil("a", ["REACT"], ["CSS"])]);
  const back = proyecto("p2", [perfil("b", ["NODE"])]);

  test("sin habilidades elegidas deja todos", () => {
    expect(filtrarPorHabilidades([front, back], [])).toEqual([front, back]);
  });

  test("deja los que piden alguna de las elegidas, requerida u opcional", () => {
    expect(filtrarPorHabilidades([front, back], ["NODE"])).toEqual([back]);
    expect(filtrarPorHabilidades([front, back], ["CSS"])).toEqual([front]);
    expect(filtrarPorHabilidades([front, back], ["CSS", "NODE"])).toEqual([front, back]);
  });

  test("devuelve vacío si nadie pide la habilidad", () => {
    expect(filtrarPorHabilidades([front, back], ["PYTHON"])).toEqual([]);
  });
});

describe("aProyectoCardProps", () => {
  test("arma las props de la card a partir del primer perfil compatible", () => {
    const props = aProyectoCardProps(
      proyecto("p1", [perfil("a", ["REACT", "JS"], ["CSS"]), perfil("b", ["REACT"])], { busquedaAbiertaHasta: "2026-11-30T12:00:00Z" }),
    );

    expect(props).toMatchObject({
      titulo: "Proyecto p1",
      colectivo: "ONG",
      ubicacion: "Palermo, Buenos Aires",
      estado: "PUBLICADO",
      href: "/proyecto?id=p1",
      compatibilidad: { cumplidas: 2, requeridas: 2 },
      compromiso: { cantidad: 6, unidad: "HORAS_SEMANALES" },
      modalidad: "gratuita",
      busquedaAbiertaHasta: "30/11/2026",
    });
    expect(props.perfiles[0].habilidades).toEqual([{ codigo: "REACT" }, { codigo: "JS" }, { codigo: "CSS", opcional: true }]);
  });

  test("sin habilidades requeridas no muestra compatibilidad", () => {
    expect(aProyectoCardProps(proyecto("p1", [perfil("a", [])])).compatibilidad).toBeUndefined();
  });
});

describe("proyectoTieneCuposCompletos", () => {
  test("da false si no tiene perfiles", () => {
    expect(proyectoTieneCuposCompletos(proyecto("p1", []))).toBe(false);
  });

  test("da true si todos sus perfiles alcanzaron el cupo", () => {
    const p = proyecto("p1", [
      perfil("a", ["REACT"], [], { limiteColaboraciones: 2, colaboracionesAceptadas: 2 }),
      perfil("b", ["NODE"], [], { cupos: { ocupados: 1, limite: 1 } }),
    ]);
    expect(proyectoTieneCuposCompletos(p)).toBe(true);
  });

  test("da false si al menos un perfil tiene cupos disponibles", () => {
    const p = proyecto("p1", [
      perfil("a", ["REACT"], [], { limiteColaboraciones: 2, colaboracionesAceptadas: 2 }),
      perfil("b", ["NODE"], [], { limiteColaboraciones: 2, colaboracionesAceptadas: 1 }),
    ]);
    expect(proyectoTieneCuposCompletos(p)).toBe(false);
  });

  test("da false si al menos un perfil no tiene límite de cupos", () => {
    const p = proyecto("p1", [
      perfil("a", ["REACT"], [], { limiteColaboraciones: 1, colaboracionesAceptadas: 1 }),
      perfil("b", ["NODE"], [], { limiteColaboraciones: null, colaboracionesAceptadas: 5 }),
    ]);
    expect(proyectoTieneCuposCompletos(p)).toBe(false);
  });
});
