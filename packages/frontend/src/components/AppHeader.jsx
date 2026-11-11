import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { cx } from "./cx";
import { Icono } from "./Icono";

export function AppHeader({ marca = "Grupo 4", inicioHref = "/", links = [], busqueda, onBuscar, usuario, onSalir, tema, onCambiarTema }) {
  const [abierto, setAbierto] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setAbierto(false);
  }, [location.pathname, location.search]);

  return (
    <header className={cx("g4-header", abierto && "g4-header-abierto")}>
      <a href="#contenido" className="g4-skip">
        Saltar al contenido
      </a>
      <div className="g4-header-bar">
        <Link to={inicioHref} className="g4-logo">
          {marca}
        </Link>
        {onBuscar ? (
          <form
            key={busqueda ?? ""}
            className="g4-search"
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              onBuscar(e.target.elements.q.value);
            }}
          >
            <label htmlFor="g4-q" className="g4-sr-only">
              Buscar proyectos
            </label>
            <Icono nombre="buscar" />
            <input id="g4-q" name="q" type="search" placeholder="Buscar proyectos o habilidades" defaultValue={busqueda} />
          </form>
        ) : null}
        <button
          type="button"
          className="g4-menu-btn"
          aria-expanded={abierto ? "true" : "false"}
          aria-controls="g4-menu"
          onClick={() => setAbierto(!abierto)}
        >
          <Icono nombre={abierto ? "x" : "menu"} />
          <span className="g4-sr-only">{abierto ? "Cerrar menú" : "Abrir menú"}</span>
        </button>
      </div>
      <div id="g4-menu" className="g4-header-menu">
        {links.length ? (
          <nav className="g4-nav" aria-label="Principal">
            {links.map((l) => (
              <NavLink key={l.label} to={l.href} end className={({ isActive }) => cx("g4-nav-link", isActive && "g4-nav-link-activo")}>
                {l.label}
              </NavLink>
            ))}
          </nav>
        ) : null}
        <div className="g4-header-side">
          {onCambiarTema ? (
            <button
              type="button"
              className="g4-header-tema"
              aria-label={tema === "dark" ? "Usar tema claro" : "Usar tema oscuro"}
              title={tema === "dark" ? "Usar tema claro" : "Usar tema oscuro"}
              onClick={onCambiarTema}
            >
              <Icono nombre={tema === "dark" ? "sol" : "luna"} />
              <span className="g4-header-tema-texto" aria-hidden="true">
                {tema === "dark" ? "Tema claro" : "Tema oscuro"}
              </span>
            </button>
          ) : null}
          {usuario ? (
            <div className="g4-header-auth">
              <Link to={usuario.perfilHref} className="g4-header-link">
                {usuario.nombre}
              </Link>
              <button type="button" className="g4-header-salir" onClick={onSalir}>
                Salir
              </button>
            </div>
          ) : (
            <div className="g4-header-auth">
              <Link to="/login" className="g4-header-link">
                Ingresar
              </Link>
              <Link to="/registro" className="g4-btn g4-btn-secondary g4-btn-sm">
                Crear cuenta
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
