import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { ProyectoCard } from "./ProyectoCard";
import { EstadoBadge } from "./EstadoBadge";

describe("EstadoBadge", () => {
  test("muestra Búsqueda abierta para PUBLICADO", () => {
    const { container } = render(<EstadoBadge estado="PUBLICADO" />);
    expect(screen.getByText("Búsqueda abierta")).toBeInTheDocument();
    expect(container.querySelector(".g4-badge-abierto")).toBeInTheDocument();
  });

  test("muestra Cupos alcanzados para CUPOS_ALCANZADOS", () => {
    const { container } = render(<EstadoBadge estado="CUPOS_ALCANZADOS" />);
    expect(screen.getByText("Cupos alcanzados")).toBeInTheDocument();
    expect(container.querySelector(".g4-badge-cupos-alcanzados")).toBeInTheDocument();
  });
});

describe("ProyectoCard", () => {
  const renderCard = (props) =>
    render(
      <MemoryRouter>
        <ProyectoCard {...props} />
      </MemoryRouter>
    );

  test("muestra BÚSQUEDA ABIERTA cuando los cupos no se alcanzaron", () => {
    const { container } = renderCard({
      titulo: "Proyecto Alfa",
      estado: "PUBLICADO",
      perfiles: [
        {
          id: "p1",
          nombre: "Ingeniero de software",
          cupos: { ocupados: 0, limite: 1 },
        },
      ],
    });

    expect(screen.getByText("Búsqueda abierta")).toBeInTheDocument();
    expect(container.querySelector(".g4-badge-abierto")).toBeInTheDocument();
    expect(container.querySelector(".g4-badge-cupos-alcanzados")).not.toBeInTheDocument();
  });

  test("muestra CUPOS ALCANZADOS cuando se alcanza el cupo límite del perfil", () => {
    const { container } = renderCard({
      titulo: "Proyecto X",
      colectivo: "Red Solidaria Sur",
      estado: "PUBLICADO",
      perfiles: [
        {
          id: "p1",
          nombre: "Ingeniero de software",
          cupos: { ocupados: 1, limite: 1 },
        },
      ],
    });

    expect(screen.getByText("Cupos alcanzados")).toBeInTheDocument();
    expect(container.querySelector(".g4-badge-cupos-alcanzados")).toBeInTheDocument();
    expect(container.querySelector(".g4-badge-abierto")).not.toBeInTheDocument();
  });

  test("muestra CUPOS ALCANZADOS cuando ocupados supera el límite", () => {
    const { container } = renderCard({
      titulo: "Proyecto Beta",
      estado: "PUBLICADO",
      perfiles: [
        {
          id: "p1",
          nombre: "Diseñador UX",
          cupos: { ocupados: 3, limite: 2 },
        },
      ],
    });

    expect(screen.getByText("Cupos alcanzados")).toBeInTheDocument();
    expect(container.querySelector(".g4-badge-cupos-alcanzados")).toBeInTheDocument();
  });

  test("mantiene Búsqueda abierta si hay perfiles sin límite de cupos", () => {
    const { container } = renderCard({
      titulo: "Proyecto Gamma",
      estado: "PUBLICADO",
      perfiles: [
        {
          id: "p1",
          nombre: "Colaborador",
          cupos: { ocupados: 5, limite: null },
        },
      ],
    });

    expect(screen.getByText("Búsqueda abierta")).toBeInTheDocument();
    expect(container.querySelector(".g4-badge-cupos-alcanzados")).not.toBeInTheDocument();
  });

  test("mantiene Búsqueda abierta si solo un perfil alcanzó el límite pero otro todavía tiene cupo", () => {
    const { container } = renderCard({
      titulo: "Proyecto Delta",
      estado: "PUBLICADO",
      perfiles: [
        {
          id: "p1",
          nombre: "Frontend",
          cupos: { ocupados: 1, limite: 1 },
        },
        {
          id: "p2",
          nombre: "Backend",
          cupos: { ocupados: 0, limite: 2 },
        },
      ],
    });

    expect(screen.getByText("Búsqueda abierta")).toBeInTheDocument();
    expect(container.querySelector(".g4-badge-cupos-alcanzados")).not.toBeInTheDocument();
  });

  test("muestra CUPOS ALCANZADOS si todos los perfiles alcanzaron el límite", () => {
    const { container } = renderCard({
      titulo: "Proyecto Epsilon",
      estado: "PUBLICADO",
      perfiles: [
        {
          id: "p1",
          nombre: "Frontend",
          cupos: { ocupados: 1, limite: 1 },
        },
        {
          id: "p2",
          nombre: "Backend",
          cupos: { ocupados: 2, limite: 2 },
        },
      ],
    });

    expect(screen.getByText("Cupos alcanzados")).toBeInTheDocument();
    expect(container.querySelector(".g4-badge-cupos-alcanzados")).toBeInTheDocument();
  });

  test("mantiene Cerrado si el estado del proyecto es CERRADO aunque tenga cupos alcanzados", () => {
    const { container } = renderCard({
      titulo: "Proyecto Cerrado",
      estado: "CERRADO",
      perfiles: [
        {
          id: "p1",
          nombre: "Frontend",
          cupos: { ocupados: 1, limite: 1 },
        },
      ],
    });

    expect(screen.getByText("Cerrado")).toBeInTheDocument();
    expect(container.querySelector(".g4-badge-cerrado")).toBeInTheDocument();
    expect(container.querySelector(".g4-badge-cupos-alcanzados")).not.toBeInTheDocument();
  });

  test("permite forzar cuposAlcanzados mediante prop directa", () => {
    const { container } = renderCard({
      titulo: "Proyecto Forzado",
      estado: "PUBLICADO",
      cuposAlcanzados: true,
      perfiles: [],
    });

    expect(screen.getByText("Cupos alcanzados")).toBeInTheDocument();
    expect(container.querySelector(".g4-badge-cupos-alcanzados")).toBeInTheDocument();
  });
});
