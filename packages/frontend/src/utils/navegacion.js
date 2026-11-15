// apiCliente.js corre fuera del árbol de React (es un interceptor de axios),
// así que no puede usar useNavigate() directo. App.js registra la función de
// navegación una sola vez al montar; mientras tanto (o si todavía no montó),
// irALogin() cae a una navegación dura como red de seguridad.
let navegar = null;

export function registrarNavegador(fn) {
  navegar = fn;
}

export function irALogin() {
  if (navegar) navegar("/login", { replace: true });
  else window.location.assign("/login");
}
