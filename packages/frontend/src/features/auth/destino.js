export function destinoSeguro(volver) {
  if (volver && volver.startsWith("/") && !volver.startsWith("//")) return volver;
  return "/";
}
