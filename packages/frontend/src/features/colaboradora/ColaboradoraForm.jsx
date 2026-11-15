import { useEffect, useRef, useState } from "react";
import { catalogoService } from "../../api/catalogoService";
import { useFetch } from "../../hooks/useFetch";
import { Stepper } from "../../components/Stepper";
import { Field } from "../../components/Field";
import { Button } from "../../components/Button";
import { Alert } from "../../components/Alert";
import { Skeleton } from "../../components/Skeleton";
import { HabilidadChip } from "../../components/HabilidadChip";
import { PRONOMBRES, TIPOS_CUENTA, TIPOS_MEDIO_CONTACTO } from "../../utils/formato";
import { validarContrasenia, validarNombreUsuario } from "../../utils/validaciones";

const PASOS = ["Tus datos", "Cuentas", "Habilidades", "Contacto"];

const PLACEHOLDER_MEDIO = {
  EMAIL: "nombre@dominio.com",
  WHATSAPP: "11 2345 6789",
  SMS: "11 2345 6789",
};

function estadoInicial(persona) {
  return {
    email: "",
    password: "",
    nombreFantasia: persona?.nombreFantasia ?? "",
    nombre: persona?.nombre ?? "",
    apellido: persona?.apellido ?? "",
    pronombres: persona?.pronombres ?? "OTHERS",
    presentacion: persona?.presentacion ?? "",
    cuentas: (persona?.cuentas ?? []).map((c) => ({ ...c })),
    habilidadesIds: (persona?.habilidades ?? []).map((h) => h.id),
    mediosContacto: (persona?.mediosContacto ?? []).map((m) => ({ ...m })),
    aceptaMensajeriaInterna: persona?.aceptaMensajeriaInterna ?? false,
  };
}

function validarPaso(paso, v, esAlta) {
  const errores = {};
  if (paso === 0) {
    if (esAlta) {
      const errorUsuario = validarNombreUsuario(v.email);
      if (errorUsuario) errores.email = errorUsuario;
      const errorPassword = validarContrasenia(v.password);
      if (errorPassword) errores.password = errorPassword;
    }
    const tieneNombreCompleto = v.nombre.trim() && v.apellido.trim();
    if (!v.nombreFantasia.trim() && !tieneNombreCompleto) {
      errores.nombreFantasia = "Indicá un nombre de fantasía, o completá nombre y apellido";
    }
    if (v.nombre.trim() && !v.apellido.trim() && !v.nombreFantasia.trim()) errores.apellido = "Completá tu apellido";
    if (v.apellido.trim() && !v.nombre.trim() && !v.nombreFantasia.trim()) errores.nombre = "Completá tu nombre";
  }
  if (paso === 1) {
    v.cuentas.forEach((cuenta, i) => {
      if (!cuenta.nombreUsuario.trim()) errores[`cuenta-${i}`] = "Escribí el usuario o quitá esta cuenta";
    });
  }
  if (paso === 3) {
    v.mediosContacto.forEach((medio, i) => {
      const valor = medio.valor.trim();
      if (!valor) errores[`medio-${i}`] = "Completá el dato o quitá este medio";
      else if (medio.tipo === "EMAIL" && !/^\S+@\S+\.\S+$/.test(valor)) errores[`medio-${i}`] = "Ingresá un email válido";
      else if (medio.tipo !== "EMAIL" && !/^\+?[\d\s-]{6,}$/.test(valor)) errores[`medio-${i}`] = "Ingresá un número de teléfono, solo con números";
    });
  }
  return errores;
}

function armarDatos(v, esAlta) {
  const texto = (valor) => valor.trim() || (esAlta ? undefined : null);
  const datos = {
    nombreFantasia: texto(v.nombreFantasia),
    nombre: texto(v.nombre),
    apellido: texto(v.apellido),
    pronombres: v.pronombres,
    presentacion: v.presentacion.trim(),
    cuentas: v.cuentas.map((c) => ({ tipoCuenta: c.tipoCuenta, nombreUsuario: c.nombreUsuario.trim() })),
    habilidadesIds: v.habilidadesIds,
    mediosContacto: v.mediosContacto.map((m) => ({ tipo: m.tipo, valor: m.valor.trim() })),
    aceptaMensajeriaInterna: v.aceptaMensajeriaInterna,
  };
  if (esAlta) {
    datos.email = v.email.trim();
    datos.password = v.password;
  }
  return datos;
}

export function ColaboradoraForm({ persona, textoEnviar, textoEnviando, onEnviar, onCancelar }) {
  const esAlta = !persona;
  const habilidades = useFetch(catalogoService.habilidades);
  const [paso, setPaso] = useState(0);
  const [valores, setValores] = useState(() => estadoInicial(persona));
  const [errores, setErrores] = useState({});
  const [errorGeneral, setErrorGeneral] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const tituloPaso = useRef(null);
  const primerRender = useRef(true);

  useEffect(() => {
    if (primerRender.current) {
      primerRender.current = false;
      return;
    }
    tituloPaso.current?.focus();
  }, [paso]);

  const set = (campo, valor) => {
    setValores((previos) => ({ ...previos, [campo]: valor }));
    if (errores[campo]) setErrores((previos) => ({ ...previos, [campo]: undefined }));
  };
  const cambiar = (campo) => (evento) => set(campo, evento.target.value);

  const actualizarItem = (lista, i, cambios) =>
    set(
      lista,
      valores[lista].map((item, j) => (j === i ? { ...item, ...cambios } : item)),
    );
  const quitarItem = (lista, i) => {
    set(
      lista,
      valores[lista].filter((_, j) => j !== i),
    );
    setErrores({});
  };

  const alternarHabilidad = (id) =>
    set("habilidadesIds", valores.habilidadesIds.includes(id) ? valores.habilidadesIds.filter((h) => h !== id) : [...valores.habilidadesIds, id]);

  const continuar = () => {
    const nuevos = validarPaso(paso, valores, esAlta);
    setErrores(nuevos);
    if (Object.keys(nuevos).length === 0) setPaso(paso + 1);
  };

  const enviar = async (evento) => {
    evento?.preventDefault();
    setErrorGeneral(null);
    if (esAlta) {
      for (let i = 0; i < PASOS.length; i++) {
        const nuevos = validarPaso(i, valores, esAlta);
        if (Object.keys(nuevos).length) {
          setErrores(nuevos);
          setPaso(i);
          return;
        }
      }
    } else {
      const nuevos = Object.assign({}, ...PASOS.map((_, i) => validarPaso(i, valores, esAlta)));
      setErrores(nuevos);
      if (Object.keys(nuevos).length) return;
    }
    setEnviando(true);
    try {
      await onEnviar(armarDatos(valores, esAlta));
    } catch (error) {
      setErrorGeneral(error.message);
      setEnviando(false);
    }
  };

  // En la edición no hay pasos: se muestran todas las secciones juntas.
  const esUltimo = !esAlta || paso === PASOS.length - 1;

  const contenidoPaso = (p) => (
    <>
      {p === 0 ? (
        <>
          {esAlta ? (
            <>
              <Field
                id="persona-email"
                label="Nombre de usuario"
                hint="Lo vas a usar para ingresar. No hace falta que sea un email, y no se muestra públicamente."
                error={errores.email}
              >
                <input type="text" autoComplete="username" value={valores.email} onChange={cambiar("email")} />
              </Field>
              <Field
                id="persona-password"
                label="Contraseña"
                hint="Al menos 8 caracteres, con mayúscula, minúscula, número y carácter especial."
                error={errores.password}
              >
                <input type="password" autoComplete="new-password" value={valores.password} onChange={cambiar("password")} />
              </Field>
            </>
          ) : null}
          <Field
            id="persona-fantasia"
            label="Nombre de fantasía"
            hint="Si preferís mantenerte en el anonimato, completá solo este campo."
            error={errores.nombreFantasia}
            opcional
          >
            <input type="text" autoComplete="nickname" value={valores.nombreFantasia} onChange={cambiar("nombreFantasia")} />
          </Field>
          <div className="g4-form-fila">
            <Field id="persona-nombre" label="Nombre" error={errores.nombre} opcional>
              <input type="text" autoComplete="given-name" value={valores.nombre} onChange={cambiar("nombre")} />
            </Field>
            <Field id="persona-apellido" label="Apellido" error={errores.apellido} opcional>
              <input type="text" autoComplete="family-name" value={valores.apellido} onChange={cambiar("apellido")} />
            </Field>
          </div>
          <Field id="persona-pronombres" label="Pronombres" opcional>
            <select value={valores.pronombres} onChange={cambiar("pronombres")}>
              {PRONOMBRES.map((p) => (
                <option key={p.valor} value={p.valor}>
                  {p.label}
                </option>
              ))}
            </select>
          </Field>
          <Field id="persona-presentacion" label="Presentación" hint="Unas líneas sobre vos y lo que te interesa hacer." opcional>
            <textarea value={valores.presentacion} onChange={cambiar("presentacion")} />
          </Field>
        </>
      ) : null}

      {p === 1 ? (
        <>
          <p className="g4-texto-ayuda">Sumá tus cuentas de GitHub o GitLab para que los colectivos vean tu trabajo. Es opcional.</p>
          {valores.cuentas.length ? (
            <ul className="g4-lista-editable">
              {valores.cuentas.map((cuenta, i) => (
                <li key={i} className="g4-lista-item">
                  <Field id={`cuenta-tipo-${i}`} label="Plataforma">
                    <select value={cuenta.tipoCuenta} onChange={(e) => actualizarItem("cuentas", i, { tipoCuenta: e.target.value })}>
                      {TIPOS_CUENTA.map((t) => (
                        <option key={t.valor} value={t.valor}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field id={`cuenta-usuario-${i}`} label="Usuario" error={errores[`cuenta-${i}`]}>
                    <input
                      type="text"
                      autoComplete="off"
                      value={cuenta.nombreUsuario}
                      onChange={(e) => actualizarItem("cuentas", i, { nombreUsuario: e.target.value })}
                    />
                  </Field>
                  <Button variant="danger" onClick={() => quitarItem("cuentas", i)} aria-label={`Quitar la cuenta ${i + 1}`}>
                    Quitar
                  </Button>
                </li>
              ))}
            </ul>
          ) : null}
          <div>
            <Button onClick={() => set("cuentas", [...valores.cuentas, { tipoCuenta: "GITHUB", nombreUsuario: "" }])}>Agregar cuenta</Button>
          </div>
        </>
      ) : null}

      {p === 2 ? (
        habilidades.cargando ? (
          <Skeleton variante="texto" cantidad={3} etiqueta="Cargando habilidades…" />
        ) : habilidades.error ? (
          <Alert
            tono="danger"
            titulo="No pudimos cargar las habilidades"
            accion={
              <Button size="sm" onClick={habilidades.recargar}>
                Reintentar
              </Button>
            }
          >
            {habilidades.error.message}
          </Alert>
        ) : habilidades.data.length === 0 ? (
          <Alert tono="warning" titulo="Todavía no hay habilidades cargadas">
            Podés seguir sin elegir y sumarlas más adelante desde tu perfil.
          </Alert>
        ) : (
          <>
            <p className="g4-texto-ayuda">
              Elegí las que manejás. Con ellas te mostramos los proyectos que te necesitan.
              {valores.habilidadesIds.length ? ` Elegiste ${valores.habilidadesIds.length}.` : ""}
            </p>
            <div className="g4-habilidades" role="group" aria-label="Habilidades">
              {habilidades.data.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  className="g4-habilidad-opcion"
                  aria-pressed={valores.habilidadesIds.includes(h.id) ? "true" : "false"}
                  onClick={() => alternarHabilidad(h.id)}
                  title={h.descripcion || undefined}
                >
                  <HabilidadChip codigo={h.codigo} titulo={h.titulo} />
                </button>
              ))}
            </div>
          </>
        )
      ) : null}

      {p === 3 ? (
        <>
          <p className="g4-texto-ayuda">
            Tus medios de contacto no se muestran públicamente: solo los ven los colectivos que acepten tu postulación.
          </p>
          {valores.mediosContacto.length ? (
            <ul className="g4-lista-editable">
              {valores.mediosContacto.map((medio, i) => (
                <li key={i} className="g4-lista-item">
                  <Field id={`medio-tipo-${i}`} label="Medio">
                    <select value={medio.tipo} onChange={(e) => actualizarItem("mediosContacto", i, { tipo: e.target.value })}>
                      {TIPOS_MEDIO_CONTACTO.map((t) => (
                        <option key={t.valor} value={t.valor}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field id={`medio-valor-${i}`} label={medio.tipo === "EMAIL" ? "Email" : "Teléfono"} error={errores[`medio-${i}`]}>
                    <input
                      type={medio.tipo === "EMAIL" ? "email" : "tel"}
                      placeholder={PLACEHOLDER_MEDIO[medio.tipo]}
                      value={medio.valor}
                      onChange={(e) => actualizarItem("mediosContacto", i, { valor: e.target.value })}
                    />
                  </Field>
                  <Button variant="danger" onClick={() => quitarItem("mediosContacto", i)} aria-label={`Quitar el medio de contacto ${i + 1}`}>
                    Quitar
                  </Button>
                </li>
              ))}
            </ul>
          ) : null}
          <div>
            <Button onClick={() => set("mediosContacto", [...valores.mediosContacto, { tipo: "EMAIL", valor: "" }])}>
              Agregar medio de contacto
            </Button>
          </div>
          <label className="g4-check">
            <input
              type="checkbox"
              checked={valores.aceptaMensajeriaInterna}
              onChange={(e) => set("aceptaMensajeriaInterna", e.target.checked)}
            />
            <span className="g4-check-texto">
              <strong>Quiero recibir mensajes de colectivos</strong>
              <span>Te escriben por la mensajería de la plataforma cuando un proyecto necesita tus habilidades.</span>
            </span>
          </label>
        </>
      ) : null}
    </>
  );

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
      {esAlta ? <Stepper pasos={PASOS} actual={paso} ariaLabel="Pasos del registro" /> : null}

      {errorGeneral ? (
        <Alert tono="danger" titulo="No pudimos guardar tus datos">
          {errorGeneral}
        </Alert>
      ) : null}

      {esAlta ? (
        <fieldset className="g4-form-seccion">
          <legend ref={tituloPaso} tabIndex={-1}>
            {PASOS[paso]}
          </legend>
          {contenidoPaso(paso)}
        </fieldset>
      ) : (
        PASOS.map((titulo, i) => (
          <fieldset key={titulo} className="g4-form-seccion">
            <legend>{titulo}</legend>
            {contenidoPaso(i)}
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
