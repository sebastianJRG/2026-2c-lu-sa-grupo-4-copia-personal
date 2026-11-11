export function TituloPagina({ children, contador, bajada }) {
  return (
    <div className="g4-titulo">
      {contador ? <p className="g4-overline">{contador}</p> : null}
      <h1 className="g4-titulo-h">
        <span className="g4-titulo-txt">{children}</span>
      </h1>
      {bajada ? <p className="g4-titulo-bajada">{bajada}</p> : null}
    </div>
  );
}
