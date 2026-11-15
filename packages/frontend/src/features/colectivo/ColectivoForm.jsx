import { useCallback, useEffect, useRef, useState } from "react";
import { catalogoService } from "../../api/catalogoService";
import { useFetch } from "../../hooks/useFetch";
import { Stepper } from "../../components/Stepper";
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

// En el alta se recorre una sección por paso con el Stepper; en la edición
// se muestran todas juntas (no hay sección de cuenta).
const SECCIONES_ALTA = ["cuenta", "colectivo", "ubicacion"];
const SECCIONES_EDICION = ["colectivo", "ubicacion"];
const TITULOS = { cuenta: "Tu cuenta", colectivo: "El colectivo", ubicacion: "Ubicación" };

function validarSeccion(seccion, valores) {
  const errores = {};
  if (seccion === "cuenta") {
    const errorUsuario = validarNombreUsuario(valores.email);
    if (errorUsuario) errores.email = errorUsuario;
    const errorPassword = validarContrasenia(valores.password);
    if (errorPassword) errores.password = errorPassword;
  }
  if (seccion === "colectivo") {
    if (!valores.nombre.trim()) errores.nombre = "Contanos cómo se llama el colectivo";
    if (!valores.tipoColectivo) errores.tipoColectivo = "Elegí el tipo de colectivo";
  }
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
  const [paso, setPaso] = useState(0);
  const tituloPaso = useRef(null);
  const primerRender = useRef(true);

  const secciones = esAlta ? SECCIONES_ALTA : SECCIONES_EDICION;
  const esUltimo = !esAlta || paso === secciones.length - 1;

  useEffect(() => {
    if (primerRender.current) {
      primerRender.current = false;
      return;
    }
    tituloPaso.current?.focus();
  }, [paso]);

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

  const continuar = () => {
    const nuevos = validarSeccion(secciones[paso], valores);
    setErrores(nuevos);
    if (Object.keys(nuevos).length === 0) setPaso(paso + 1);
  };

  const enviar = async () => {
    setErrorGeneral(null);
    if (esAlta) {
      for (let i = 0; i < secciones.length; i++) {
        const nuevos = validarSeccion(secciones[i], valores);
        if (Object.keys(nuevos).length) {
          setErrores(nuevos);
          setPaso(i);
          return;
        }
      }
    } else {
      const nuevos = Object.assign({}, ...secciones.map((seccion) => validarSeccion(seccion, valores)));
      setErrores(nuevos);
      if (Object.keys(nuevos).length) return;
    }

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

  const contenidoSeccion = (seccion) => {
    if (seccion === "cuenta") {
      return (
        <>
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
        </>
      );
    }
    if (seccion === "colectivo") {
      return (
        <>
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
        </>
      );
    }
    return (
      <>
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
      </>
    );
  };

  return (
    <form
      className="g4-form"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (esUltimo) enviar();
        else continuar();
      }}
    >
      {esAlta ? (
        <Stepper pasos={secciones.map((seccion) => TITULOS[seccion])} actual={paso} ariaLabel="Pasos del registro" />
      ) : null}

      {errorGeneral ? (
        <Alert tono="danger" titulo="No pudimos guardar los datos">
          {errorGeneral}
        </Alert>
      ) : null}

      {esAlta ? (
        <fieldset className="g4-form-seccion">
          <legend ref={tituloPaso} tabIndex={-1}>
            {TITULOS[secciones[paso]]}
          </legend>
          {contenidoSeccion(secciones[paso])}
        </fieldset>
      ) : (
        secciones.map((seccion) => (
          <fieldset key={seccion} className="g4-form-seccion">
            <legend>{TITULOS[seccion]}</legend>
            {contenidoSeccion(seccion)}
          </fieldset>
        ))
      )}

      <div className="g4-acciones">
        {esAlta && paso > 0 ? (
          <Button variant="quiet" onClick={() => setPaso(paso - 1)}>
            Volver
          </Button>
        ) : onCancelar ? (
          <Button variant="quiet" onClick={onCancelar}>
            Cancelar
          </Button>
        ) : (
          <span />
        )}
        <Button type="submit" variant="primary" cargando={esUltimo && enviando}>
          {esUltimo ? (enviando ? textoEnviando : textoEnviar) : "Continuar"}
        </Button>
      </div>
    </form>
  );
}
