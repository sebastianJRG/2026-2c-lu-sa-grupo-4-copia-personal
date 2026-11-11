import { useCallback, useEffect, useState } from "react";

const CLAVE = "g4-tema";
const consultaOscuro = "(prefers-color-scheme: dark)";

function temaGuardado() {
  try {
    const valor = localStorage.getItem(CLAVE);
    if (valor === "light" || valor === "dark") return valor;
  } catch {}
  return null;
}

function temaSistema() {
  return window.matchMedia?.(consultaOscuro).matches ? "dark" : "light";
}

export function useTema() {
  const [elegido, setElegido] = useState(temaGuardado);
  const [sistema, setSistema] = useState(temaSistema);

  useEffect(() => {
    const media = window.matchMedia?.(consultaOscuro);
    if (!media) return undefined;
    const alCambiar = (e) => setSistema(e.matches ? "dark" : "light");
    media.addEventListener("change", alCambiar);
    return () => media.removeEventListener("change", alCambiar);
  }, []);

  useEffect(() => {
    if (elegido) document.documentElement.setAttribute("data-theme", elegido);
    else document.documentElement.removeAttribute("data-theme");
  }, [elegido]);

  const tema = elegido ?? sistema;

  const alternarTema = useCallback(() => {
    const nuevo = tema === "dark" ? "light" : "dark";
    setElegido(nuevo);
    try {
      localStorage.setItem(CLAVE, nuevo);
    } catch {}
  }, [tema]);

  return { tema, alternarTema };
}
