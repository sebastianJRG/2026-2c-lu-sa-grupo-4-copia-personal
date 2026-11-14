import { useEffect, useRef, useState } from "react";
import { postulacionService } from "../api/postulacionService";

export function ModalPostulacion({
                                     perfil,
                                     personaColaboradoraId,
                                     onCerrar,
                                     onExito,
                                 }) {
    const [esAnonima, setEsAnonima] = useState(false);
    const [enviando, setEnviando] = useState(false);
    const [error, setError] = useState("");
    const tituloRef = useRef(null);

    useEffect(() => {
        tituloRef.current?.focus();

        function cerrarConEscape(evento) {
            if (evento.key === "Escape" && !enviando) {
                onCerrar();
            }
        }

        document.addEventListener("keydown", cerrarConEscape);

        return () => {
            document.removeEventListener("keydown", cerrarConEscape);
        };
    }, [enviando, onCerrar]);

    async function enviar(evento) {
        evento.preventDefault();

        if (enviando || !personaColaboradoraId) return;

        setEnviando(true);
        setError("");

        try {
            await postulacionService.crear({
                personaColaboradoraId,
                perfilId: perfil.id,
                esAnonima,
            });

            onExito();
        } catch (err) {
            setError(err.message || "No se pudo enviar la postulación.");
        } finally {
            setEnviando(false);
        }
    }

    return (
        <div className="g4-modal-fondo">
            <section
                className="g4-modal-postulacion"
                role="dialog"
                aria-modal="true"
                aria-labelledby="titulo-modal-postulacion"
            >
                <h2
                    id="titulo-modal-postulacion"
                    ref={tituloRef}
                    tabIndex={-1}
                >
                    Postularme
                </h2>

                <p>
                    Vas a postularte al perfil <strong>{perfil.nombre}</strong>.
                </p>

                <p>
                    El colectivo deberá revisar tu postulación antes de
                    aceptarla. Enviarla no garantiza que obtengas el cupo.
                </p>

                <form onSubmit={enviar} className="g4-modal-postulacion-form">
                    <label className="g4-check">
                        <input
                            type="checkbox"
                            checked={esAnonima}
                            onChange={(evento) =>
                                setEsAnonima(evento.target.checked)
                            }
                            disabled={enviando}
                        />

                        <span className="g4-check-texto">
              <strong>Postularme de forma anónima</strong>
              <span>
                Si se acepta tu postulación, tu identidad no se
                mostrará públicamente en el proyecto.
              </span>
            </span>
                    </label>

                    {error && (
                        <p className="g4-modal-error" role="alert">
                            {error}
                        </p>
                    )}

                    <div className="g4-modal-acciones">
                        <button
                            type="button"
                            onClick={onCerrar}
                            disabled={enviando}
                            className="g4-modal-cancelar"
                        >
                            Cancelar
                        </button>

                        <button
                            type="submit"
                            disabled={enviando || !personaColaboradoraId}
                            className="g4-modal-confirmar"
                        >
                            {enviando ? "Enviando..." : "Enviar postulación"}
                        </button>
                    </div>
                </form>
            </section>
        </div>
    );
}
