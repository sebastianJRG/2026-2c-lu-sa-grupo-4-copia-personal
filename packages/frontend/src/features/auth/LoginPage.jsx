import { useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { TituloPagina } from "../../components/TituloPagina";
import { Field } from "../../components/Field";
import { Button } from "../../components/Button";
import { Alert } from "../../components/Alert";
import { usarMocks } from "../../api/apiCliente";
import { nombreVisible } from "../../utils/formato";
import { destinoSeguro } from "./destino";

export function LoginPage() {
  const { usuario, login } = useAuth();
  const { mostrar } = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const destino = destinoSeguro(params.get("volver"));

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errores, setErrores] = useState({});
  const [errorGeneral, setErrorGeneral] = useState(null);
  const [enviando, setEnviando] = useState(false);

  if (usuario && !enviando) return <Navigate to={destino} replace />;

  const validar = () => {
    const nuevos = {};
    if (!email.trim()) nuevos.email = "Ingresá tu nombre de usuario";
    if (!password) nuevos.password = "Ingresá tu contraseña";
    setErrores(nuevos);
    return Object.keys(nuevos).length === 0;
  };

  const enviar = async (evento) => {
    evento.preventDefault();
    setErrorGeneral(null);
    if (!validar()) return;
    setEnviando(true);
    try {
      const nuevo = await login({ email: email.trim(), password });
      mostrar(`Hola, ${nombreVisible(nuevo)}`);
      navigate(destino, { replace: true });
    } catch (error) {
      setErrorGeneral(
        error.status === 401 ? "El nombre de usuario o la contraseña no coinciden. Revisalos e intentá de nuevo." : error.message,
      );
      setEnviando(false);
    }
  };

  return (
    <>
      <TituloPagina bajada="Entrá para postularte a proyectos o para gestionar los de tu colectivo.">Ingresar</TituloPagina>
      <form className="g4-form" onSubmit={enviar} noValidate>
        {errorGeneral ? (
          <Alert tono="danger" titulo="No pudimos iniciar sesión">
            {errorGeneral}
          </Alert>
        ) : null}
        {usarMocks ? (
          <Alert tono="warning" titulo="Usuarios de prueba">
            colectivo@demo.com o persona@demo.com, contraseña demo1234.
          </Alert>
        ) : null}
        <Field id="login-email" label="Nombre de usuario" error={errores.email}>
          <input type="text" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Field id="login-password" label="Contraseña" error={errores.password}>
          <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </Field>
        <div className="g4-acciones">
          <Link to="/registro">No tengo cuenta</Link>
          <Button type="submit" variant="primary" cargando={enviando}>
            {enviando ? "Ingresando" : "Ingresar"}
          </Button>
        </div>
      </form>
    </>
  );
}
