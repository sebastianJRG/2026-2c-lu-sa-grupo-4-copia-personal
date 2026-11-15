import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PostulacionRow } from "./PostulacionRow";

const base = { persona: "Lucía Ferreyra", perfil: "Desarrollo backend", fecha: "04/11/2026" };

test("pendiente con handlers muestra Rechazar y Aceptar y los dispara", () => {
  const onAceptar = jest.fn();
  const onRechazar = jest.fn();
  render(<PostulacionRow {...base} estado="PENDIENTE" onAceptar={onAceptar} onRechazar={onRechazar} />);

  userEvent.click(screen.getByRole("button", { name: "Aceptar a Lucía Ferreyra" }));
  userEvent.click(screen.getByRole("button", { name: "Rechazar a Lucía Ferreyra" }));

  expect(onAceptar).toHaveBeenCalledTimes(1);
  expect(onRechazar).toHaveBeenCalledTimes(1);
  expect(screen.queryByText("Pendiente")).not.toBeInTheDocument();
});

test("pendiente sin handlers muestra el sello", () => {
  render(<PostulacionRow {...base} estado="PENDIENTE" />);
  expect(screen.getByText("Pendiente")).toBeInTheDocument();
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
});

test("otro estado muestra el sello aunque haya handlers", () => {
  render(<PostulacionRow {...base} estado="ACEPTADA" onAceptar={jest.fn()} />);
  expect(screen.getByText("Aceptada")).toBeInTheDocument();
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
});

test("muestra nombre, iniciales, perfil y fecha", () => {
  render(<PostulacionRow {...base} estado="RECHAZADA" />);
  expect(screen.getByText("Lucía Ferreyra")).toBeInTheDocument();
  expect(screen.getByText("LF")).toBeInTheDocument();
  expect(screen.getByText(/Perfil: Desarrollo backend/)).toBeInTheDocument();
  expect(screen.getByText(/04\/11\/2026/)).toBeInTheDocument();
});

test("una postulación anónima se muestra como en el design system", () => {
  render(<PostulacionRow {...base} esAnonima estado="ACEPTADA" />);
  expect(screen.getByText("Postulación anónima")).toBeInTheDocument();
  expect(screen.queryByText("Lucía Ferreyra")).not.toBeInTheDocument();
});
