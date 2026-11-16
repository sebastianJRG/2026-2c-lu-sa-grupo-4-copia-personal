import { formatearFecha, formatearUbicacion, MODALIDADES } from "../../utils/formato";

/** Habilidades de un perfil para ProyectoCard: requeridas y opcionales marcadas. */
function habilidadesDePerfil(perfil) {
  return [
    ...(perfil.habilidadesRequeridas ?? []).map((h) => ({ codigo: h.codigo })),
    ...(perfil.habilidadesOpcionales ?? []).map((h) => ({ codigo: h.codigo, opcional: true })),
  ];
}

/** Códigos de todas las habilidades (requeridas u opcionales) que piden los perfiles compatibles. */
export function codigosDeProyecto(proyecto) {
  return new Set(
    (proyecto.perfilesCompatibles ?? []).flatMap((perfil) => habilidadesDePerfil(perfil).map((h) => h.codigo)),
  );
}

/** Deja los proyectos que piden al menos una de las habilidades elegidas. Sin elección, deja todos. */
export function filtrarPorHabilidades(proyectos, codigos) {
  if (!codigos.length) return proyectos;
  return proyectos.filter((proyecto) => {
    const delProyecto = codigosDeProyecto(proyecto);
    return codigos.some((codigo) => delProyecto.has(codigo));
  });
}

export function perfilTieneCuposCompletos(perfil) {
  if (perfil?.cupos) {
    const { ocupados = 0, limite } = perfil.cupos;
    return limite !== null && limite !== undefined && ocupados >= limite;
  }
  return (
    perfil?.limiteColaboraciones != null &&
    (perfil.colaboracionesAceptadas ?? 0) >= perfil.limiteColaboraciones
  );
}

export function proyectoTieneCuposCompletos(proyecto) {
  const perfiles = proyecto?.perfilesCompatibles ?? proyecto?.perfiles ?? [];
  return perfiles.length > 0 && perfiles.every(perfilTieneCuposCompletos);
}

/**
 * Props de ProyectoCard para un resultado de /proyectos-compatibles.
 * Los perfiles que llegan son los compatibles: la persona cumple todas sus habilidades requeridas.
 */
export function aProyectoCardProps(proyecto) {
  const perfiles = proyecto.perfilesCompatibles ?? [];
  const principal = perfiles[0];
  const requeridas = new Set(perfiles.flatMap((p) => (p.habilidadesRequeridas ?? []).map((h) => h.codigo))).size;
  return {
    titulo: proyecto.titulo,
    descripcion: proyecto.descripcion,
    colectivo: proyecto.colectivo?.nombre,
    ubicacion: formatearUbicacion(proyecto.colectivo ?? {}),
    estado: proyecto.estado,
    href: `/proyecto?id=${encodeURIComponent(proyecto.id)}`,
    perfiles: perfiles.map((perfil) => ({
      id: perfil.id,
      nombre: perfil.nombre,
      habilidades: habilidadesDePerfil(perfil),
      ...(perfil.cupos ? { cupos: perfil.cupos } : {}),
      ...(perfil.limiteColaboraciones != null ? { cupos: { ocupados: perfil.colaboracionesAceptadas ?? 0, limite: perfil.limiteColaboraciones } } : {}),
    })),
    cuposAlcanzados: proyectoTieneCuposCompletos(proyecto),
    compatibilidad: requeridas ? { cumplidas: requeridas, requeridas } : undefined,
    compromiso: principal ? { cantidad: principal.cantidadHoras, unidad: principal.unidadCompromiso } : undefined,
    modalidad: principal?.modalidadesColaboracion?.map(m => MODALIDADES[m] || m).join(" | "),
    busquedaAbiertaHasta: formatearFecha(proyecto.busquedaAbiertaHasta),
  };
}
