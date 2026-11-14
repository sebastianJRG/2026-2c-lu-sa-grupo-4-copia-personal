import { renderHook } from "@testing-library/react";
import { useAuth } from "../context/AuthContext";
import { identidadDev, useIdentidad } from "./useIdentidad";

jest.mock("../context/AuthContext", () => ({ useAuth: jest.fn() }));

describe("useIdentidad", () => {
  test("sin usuario no hay rol ni perfil", () => {
    useAuth.mockReturnValue({ usuario: null, cargando: false });
    const { result } = renderHook(() => useIdentidad());
    expect(result.current).toEqual({ rol: null, perfilId: null, cargando: false, esColectivo: false, esPersona: false });
  });

  test("toma el rol y el id del perfil del usuario", () => {
    useAuth.mockReturnValue({ usuario: { rol: "COLECTIVO", perfil: { id: "c1" } }, cargando: false });
    const { result } = renderHook(() => useIdentidad());
    expect(result.current).toMatchObject({ rol: "COLECTIVO", perfilId: "c1", esColectivo: true, esPersona: false });
  });

  test("identifica a una persona colaboradora", () => {
    useAuth.mockReturnValue({ usuario: { rol: "PERSONA_COLABORADORA", perfil: { id: "p1" } }, cargando: true });
    const { result } = renderHook(() => useIdentidad());
    expect(result.current).toMatchObject({ perfilId: "p1", esPersona: true, cargando: true });
  });
});

describe("identidadDev", () => {
  test("usa el rol y el id configurados en desarrollo", () => {
    expect(identidadDev({ NODE_ENV: "development", REACT_APP_DEV_ROL: "COLECTIVO", REACT_APP_DEV_PERFIL_ID: "abc" }))
      .toEqual({ rol: "COLECTIVO", perfilId: "abc" });
  });

  test("nunca aplica en producción", () => {
    expect(identidadDev({ NODE_ENV: "production", REACT_APP_DEV_ROL: "COLECTIVO", REACT_APP_DEV_PERFIL_ID: "abc" })).toBeNull();
  });

  test("ignora un rol inválido o un id vacío", () => {
    expect(identidadDev({ NODE_ENV: "development", REACT_APP_DEV_ROL: "ADMIN", REACT_APP_DEV_PERFIL_ID: "abc" })).toBeNull();
    expect(identidadDev({ NODE_ENV: "development", REACT_APP_DEV_ROL: "COLECTIVO" })).toBeNull();
  });
});
