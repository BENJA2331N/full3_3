import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import InventoryDashboard from '../views/InventoryDashboard';

describe('InventoryDashboard', () => {
  it('debe renderizar el título y la tabla de productos', async () => {
    render(<InventoryDashboard />);

    // Wait for the title and data to render (since initial state is loading)
    await waitFor(() => {
      expect(screen.getByText(/Lista de Stock en Bodega/i)).toBeInTheDocument();
    });

    expect(screen.getByText('Laptop Acer Aspire 5')).toBeInTheDocument();
    expect(screen.getByText('LAPTOP-ACER-001')).toBeInTheDocument();
    expect(screen.getByText('Teclado Logitech K380')).toBeInTheDocument();
  });

  it('debe mostrar la alerta "Crítico" para productos con stock menor a 10', async () => {
    render(<InventoryDashboard />);

    await waitFor(() => {
      expect(screen.getByText('Teclado Logitech K380')).toBeInTheDocument();
    });

    // Teclado has stock 5, so it should be marked as "Crítico"
    const badges = screen.getAllByText('Crítico');
    expect(badges.length).toBeGreaterThan(0);
  });

  it('debe permitir registrar un nuevo producto a través del formulario', async () => {
    render(<InventoryDashboard />);

    await waitFor(() => {
      expect(screen.getByText('Laptop Acer Aspire 5')).toBeInTheDocument();
    });

    // Fill form
    fireEvent.change(screen.getByPlaceholderText('e.g. LAPTOP-ACER-001'), { target: { value: 'NUEVO-PROD-999' } });
    fireEvent.change(screen.getByPlaceholderText('e.g. Laptop Acer Aspire 5'), { target: { value: 'Nuevo Monitor Gamer 144Hz' } });
    fireEvent.change(screen.getByPlaceholderText('e.g. 15'), { target: { value: '45' } });
    fireEvent.change(screen.getByPlaceholderText('e.g. Bodega Central Santiago'), { target: { value: 'Bodega Norte' } });

    // Submit form
    fireEvent.click(screen.getByRole('button', { name: /Añadir al Inventario/i }));

    // Verify success banner and new product presence
    await waitFor(() => {
      expect(screen.getByText('Producto registrado con éxito.')).toBeInTheDocument();
    });

    await waitFor(() => {
      expect(screen.getByText('Nuevo Monitor Gamer 144Hz')).toBeInTheDocument();
    });
  });

  it('debe manejar error al registrar un producto', async () => {
    import('../services/apiClient').then((module) => {
      const originalCreate = module.default.createProduct;
      module.default.createProduct = async () => { throw new Error('Error simulado al crear'); };
      
      render(<InventoryDashboard />);
      
      waitFor(() => {
        expect(screen.getByText('Laptop Acer Aspire 5')).toBeInTheDocument();
      }).then(() => {
        fireEvent.change(screen.getByPlaceholderText('e.g. LAPTOP-ACER-001'), { target: { value: 'NUEVO' } });
        fireEvent.change(screen.getByPlaceholderText('e.g. Laptop Acer Aspire 5'), { target: { value: 'Monitor' } });
        fireEvent.change(screen.getByPlaceholderText('e.g. 15'), { target: { value: '1' } });
        fireEvent.change(screen.getByPlaceholderText('e.g. Bodega Central Santiago'), { target: { value: 'Bodega' } });
        fireEvent.click(screen.getByRole('button', { name: /Añadir al Inventario/i }));

        waitFor(() => {
          expect(screen.getByText('Error simulado al crear')).toBeInTheDocument();
        }).then(() => {
          module.default.createProduct = originalCreate; // restore
        });
      });
    });
  });
});
