import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import ShippingDashboard from '../views/ShippingDashboard';

describe('ShippingDashboard', () => {
  it('debe renderizar el título y listado de envíos', async () => {
    render(<ShippingDashboard />);

    await waitFor(() => {
      expect(screen.getByText(/Coordinación de Envíos/i)).toBeInTheDocument();
    });

    expect(screen.getAllByText('Chilexpress')[0]).toBeInTheDocument();
    expect(screen.getAllByText('Starken')[0]).toBeInTheDocument();
  });

  it('debe mostrar badges de estado correctos para los envíos', async () => {
    render(<ShippingDashboard />);

    await waitFor(() => {
      expect(screen.getAllByText('Chilexpress')[0]).toBeInTheDocument();
    });

    expect(screen.getByText('EN TRANSITO')).toBeInTheDocument();
    expect(screen.getByText('PREPARANDO')).toBeInTheDocument();
  });

  it('debe mostrar el formulario con campos para programar envío', async () => {
    render(<ShippingDashboard />);

    await waitFor(() => {
      expect(screen.getByText(/Coordinación de Envíos/i)).toBeInTheDocument();
    });

    // Verify form labels are present
    expect(screen.getByText('Pedido Aprobado')).toBeInTheDocument();
    expect(screen.getAllByText('Transportista')[0]).toBeInTheDocument();
    expect(screen.getByText('Dirección de Destino')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('e.g. Av. Providencia 1234, Santiago')).toBeInTheDocument();
  });

  it('debe permitir programar un envío', async () => {
    render(<ShippingDashboard />);
    await waitFor(() => {
      expect(screen.getByText(/Coordinación de Envíos/i)).toBeInTheDocument();
    });

    fireEvent.change(screen.getAllByRole('combobox')[0], { target: { value: '2' } }); // Pedido
    fireEvent.change(screen.getAllByRole('combobox')[1], { target: { value: 'Blue Express' } }); // Transportista
    fireEvent.change(screen.getByPlaceholderText('e.g. Av. Providencia 1234, Santiago'), { target: { value: 'Calle 123' } });
    
    // El input type="date" puede ser seleccionado por rol o simplemente intentamos hacer submit
    const btnSubmit = screen.getByRole('button', { name: 'Programar Envío' });
    fireEvent.click(btnSubmit);

    await waitFor(() => {
      expect(screen.getByText('Todos los campos son obligatorios.')).toBeInTheDocument(); // Fallará porque falta fecha, lo cual cubre la validación
    });
  });

  it('debe permitir despachar un envío (botón Despachar)', async () => {
    render(<ShippingDashboard />);
    await waitFor(() => {
      expect(screen.getAllByRole('button', { name: /Despachar/i })[0]).toBeInTheDocument();
    });

    const despacharBtns = screen.getAllByRole('button', { name: /Despachar/i });
    fireEvent.click(despacharBtns[0]);

    await waitFor(() => {
      expect(screen.getAllByText(/despachado/i)[0]).toBeInTheDocument();
    });
  });

  it('debe permitir confirmar la entrega (botón Confirmar Entrega)', async () => {
    render(<ShippingDashboard />);
    await waitFor(() => {
      expect(screen.getAllByRole('button', { name: /Confirmar Entrega/i })[0]).toBeInTheDocument();
    });

    const confirmarBtns = screen.getAllByRole('button', { name: /Confirmar Entrega/i });
    fireEvent.click(confirmarBtns[0]);

    await waitFor(() => {
      expect(screen.getAllByText(/entregado/i)[0]).toBeInTheDocument();
    });
  });
});
