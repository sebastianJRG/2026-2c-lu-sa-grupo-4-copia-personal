import { useCallback, useState } from "react";
import { catalogoService } from "../../api/catalogoService";
import { useFetch } from "../../hooks/useFetch";
import { Field } from "../../components/Field";
import { Button } from "../../components/Button";
import { Alert } from "../../components/Alert";
import { Skeleton } from "../../components/Skeleton";
import { capitalizar } from "../../utils/formato";
import { validarContrasenia, validarNombreUsuario } from "../../utils/validaciones";

const ARGENTINA = "ARGENTINA";

function estadoInicial(colectivo) {
  return {
    email: "",
    password: "",
    nombre: colectivo?.nombre ?? "",
    descripcion: colectivo?.descripcion ?? "",
    tipoColectivo: colectivo?.tipoColectivo ?? "",
    pais: colectivo?.pais ?? "",
    provincia: colectivo?.provincia ?? "",
    ciudad: colectivo?.ciudad ?? "",
  };
}

function validar(valores, esAlta) {
  const errores = {};
  if (esAlta) {
    const errorUsuario = validarNombreUsuario(valores.email);
    if (errorUsuario) errores.email = errorUsuario;
    const errorPassword = validarContrasenia(valores.password);
    if (errorPassword) errores.password = errorPassword;
  }
  if (!valores.nombre.trim()) errores.nombre = "Contanos cómo se llama el colectivo";
  if (!valores.tipoColectivo) errores.tipoColectivo = "Elegí el tipo de colectivo";
  return errores;
}

export function ColectivoForm({ colectivo, textoEnviar, textoEnviando, onEnviar, onCancelar }) {
  const esAlta = !colectivo;
  const cargarCatalogos = useCallback(
    () => Promise.all([catalogoService.tiposColectivo(), catalogoService.paises(), catalogoService.provincias()]),
    [],
  );
  const catalogos = useFetch(cargarCatalogos);
  const [valores, setValores] = useState(() => estadoInicial(colectivo));
  const [errores, setErrores] = useState({});
  const [errorGeneral, setErrorGeneral] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const cambiar = (campo) => (evento) => {
    const valor = evento.target.value;
    setValores((previos) => {
      const nuevos = { ...previos, [campo]: valor };
      if (campo === "pais" && valor !== ARGENTINA) {
        nuevos.provincia = "";
        nuevos.ciudad = "";
      }
      if (campo === "provincia" && !valor) nuevos.ciudad = "";
      return nuevos;
    });
    if (errores[campo]) setErrores((previos) => ({ ...previos, [campo]: undefined }));
  };

  const enviar = async (evento) => {
    evento.preventDefault();
    setErrorGeneral(null);
    const nuevos = validar(valores, esAlta);
    setErrores(nuevos);
    if (Object.keys(nuevos).length) return;

    const datos = {
      nombre: valores.nombre.trim(),
      descripcion: valores.descripcion.trim(),
      tipoColectivo: valores.tipoColectivo,
      pais: valores.pais || (esAlta ? undefined : null),
      provincia: valores.provincia || (esAlta ? undefined : null),
      ciudad: valores.ciudad.trim() || (esAlta ? undefined : null),
    };
    if (esAlta) {
      datos.email = valores.email.trim();
      datos.password = valores.password;
    }

    setEnviando(true);
    try {
      await onEnviar(datos);
    } catch (error) {
      setErrorGeneral(error.message);
      setEnviando(false);
    }
  };

  if (catalogos.cargando) return <Skeleton variante="texto" cantidad={6} etiqueta="Cargando formulario…" />;
  if (catalogos.error) {
    return (
      <Alert
        tono="danger"
        titulo="No pudimos cargar el formulario"
        accion={
          <Button size="sm" onClick={catalogos.recargar}>
            Reintentar
          </Button>
        }
      >
        {catalogos.error.message}
      </Alert>
    );
  }

  const [tipos, paises, provincias] = catalogos.data;

  return (
    <form className="g4-form" onSubmit={enviar} noValidate>
      {errorGeneral ? (
        <Alert tono="danger" titulo="No pudimos guardar los datos">
          {errorGeneral}
        </Alert>
      ) : null}

      {esAlta ? (
        <fieldset className="g4-form-seccion">
          <legend>Tu cuenta</legend>
          <Field
            id="colectivo-email"
            label="Nombre de usuario"
            hint="Lo vas a usar para ingresar. No hace falta que sea un email, y no se muestra públicamente."
            error={errores.email}
          >
            <input type="text" autoComplete="username" value={valores.email} onChange={cambiar("email")} />
          </Field>
          <Field
            id="colectivo-password"
            label="Contraseña"
            hint="Al menos 8 caracteres, con mayúscula, minúscula, número y carácter especial."
            error={errores.password}
          >
            <input type="password" autoComplete="new-password" value={valores.password} onChange={cambiar("password")} />
          </Field>
        </fieldset>
      ) : null}

      <fieldset className="g4-form-seccion">
        <legend>El colectivo</legend>
        <Field id="colectivo-nombre" label="Nombre" error={errores.nombre}>
          <input type="text" autoComplete="organization" value={valores.nombre} onChange={cambiar("nombre")} />
        </Field>
        <Field id="colectivo-tipo" label="Tipo de colectivo" error={errores.tipoColectivo}>
          <select value={valores.tipoColectivo} onChange={cambiar("tipoColectivo")}>
            <option value="">Elegí una opción</option>
            {tipos.map((tipo) => (
              <option key={tipo.id ?? tipo.nombre} value={tipo.nombre}>
                {capitalizar(tipo.nombre)}
              </option>
            ))}
          </select>
        </Field>
        <Field id="colectivo-descripcion" label="Descripción" hint="Qué causa lleva adelante y con quiénes trabaja." opcional>
          <textarea value={valores.descripcion} onChange={cambiar("descripcion")} />
        </Field>
      </fieldset>

      <fieldset className="g4-form-seccion">
        <legend>Ubicación</legend>
        <p className="g4-texto-ayuda">Es opcional. Ayuda a que personas de tu zona encuentren tus proyectos.</p>
        <Field id="colectivo-pais" label="País" opcional>
          <select value={valores.pais} onChange={cambiar("pais")}>
            <option value="">Sin indicar</option>
            {paises.map((pais) => (
              <option key={pais.id ?? pais.nombre} value={pais.nombre}>
                {capitalizar(pais.nombre)}
              </option>
            ))}
          </select>
        </Field>
        <div className="g4-form-fila">
          <Field
            id="colectivo-provincia"
            label="Provincia"
            hint={valores.pais === ARGENTINA ? undefined : "Elegí Argentina para indicar la provincia."}
            opcional
          >
            <select value={valores.provincia} onChange={cambiar("provincia")} disabled={valores.pais !== ARGENTINA}>
              <option value="">Sin indicar</option>
              {provincias.map((provincia) => (
                <option key={provincia.id ?? provincia.nombre} value={provincia.nombre}>
                  {capitalizar(provincia.nombre)}
                </option>
              ))}
            </select>
          </Field>
          <Field
            id="colectivo-ciudad"
            label="Ciudad o barrio"
            hint={valores.provincia ? undefined : "Elegí primero una provincia."}
            opcional
          >
            <input type="text" value={valores.ciudad} onChange={cambiar("ciudad")} disabled={!valores.provincia} />
          </Field>
        </div>
      </fieldset>

      <div className={onCancelar ? "g4-acciones" : "g4-acciones g4-acciones-fin"}>
        {onCancelar ? (
          <Button variant="quiet" onClick={onCancelar}>
            Cancelar
          </Button>
        ) : null}
        <Button type="submit" variant="primary" cargando={enviando}>
          {enviando ? textoEnviando : textoEnviar}
        </Button>
      </div>
    </form>
  );
}
