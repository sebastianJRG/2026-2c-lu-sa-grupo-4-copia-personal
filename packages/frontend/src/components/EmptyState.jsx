export function EmptyState({ titulo, descripcion, accion }) {
  return (
    <div className="g4-empty">
      <p className="g4-empty-title">{titulo}</p>
      {descripcion ? <p className="g4-empty-desc">{descripcion}</p> : null}
      {accion ? <div className="g4-empty-action">{accion}</div> : null}
    </div>
  );
}
