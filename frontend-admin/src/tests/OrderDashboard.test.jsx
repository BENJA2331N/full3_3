import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import OrderDashboard from '../views/OrderDashboard';

describe('OrderDashboard', () => {
  it('debe renderizar el título y listado de pedidos', async () => {
    render(<OrderDashboard />);

    // Wait for the title and data to render (since initial state is loading)
    await waitFor(() => {
      expect(screen.getByText(/Lista de Pedidos/i)).toBeInTheDocument();
    });

    expect(screen.getByText('Tienda de Calzado SpA')).toBeInTheDocument();
    expect(screen.getByText('Juan Pérez')).toBeInTheDocument();
  });

  it('debe permitir aprobar un pedido pendiente', async () => {
    render(<OrderDashboard />);

    await waitFor(() => {
      expect(screen.getByText('Tienda de Calzado SpA')).toBeInTheDocument();
    });

    // The order for "Tienda de Calzado SpA" is PENDIENTE. Let's approve it.
    const approveButtons = screen.getAllByRole('button', { name: /Aprobar/i });
    fireEvent.click(approveButtons[0]);

    await waitFor(() => {
      expect(screen.getByText(/aprobado con éxito/i)).toBeInTheDocument();
    });
  });

  it('debe permitir crear un nuevo pedido desde el formulario', async () => {
    render(<OrderDashboard />);

    await waitFor(() => {
      expect(screen.getByText('Tienda de Calzado SpA')).toBeInTheDocument();
    });

    // Fill form
    fireEvent.change(screen.getByPlaceholderText('e.g. Distribuidora Sur'), { target: { value: 'Empresa Demo Ltda' } });
    fireEvent.change(screen.getByRole('combobox'), { target: { value: '1' } }); // Laptop Acer
    fireEvent.change(screen.getByPlaceholderText('e.g. 5'), { target: { value: '2' } });

    // Submit
    fireEvent.click(screen.getByRole('button', { name: /Generar Pedido/i }));

    await waitFor(() => {
      expect(screen.getByText('Pedido registrado en estado PENDIENTE.')).toBeInTheDocument();
    });

    await waitFor(() => {
      expect(screen.getByText('Empresa Demo Ltda')).toBeInTheDocument();
    });
  });

  it('debe permitir rechazar un pedido', async () => {
    render(<OrderDashboard />);

    await waitFor(() => {
      expect(screen.getByText('Tienda de Calzado SpA')).toBeInTheDocument();
    });

    const rejectButtons = screen.getAllByRole('button', { name: /Rechazar/i });
    fireEvent.click(rejectButtons[0]);

    await waitFor(() => {
      expect(screen.getByText(/rechazado/i)).toBeInTheDocument();
    });
  });
});
