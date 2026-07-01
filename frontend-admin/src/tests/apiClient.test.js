import { describe, it, expect, beforeEach } from 'vitest';
import apiClient from '../services/apiClient';

describe('ApiClient', () => {
  beforeEach(() => {
    // Restaurar envíos por defecto para pruebas
    apiClient.shipments = [
      { id: 1, pedidoId: 2, transportista: 'Chilexpress', estado: 'EN_TRANSITO', direccionDestino: 'Av. Providencia 1234, Santiago', fechaEstimada: '2026-06-28' },
      { id: 2, pedidoId: 4, transportista: 'Starken', estado: 'PREPARANDO', direccionDestino: 'Calle Prat 567, Concepción', fechaEstimada: '2026-07-01' }
    ];
  });

  it('debe crear un envío correctamente', async () => {
    const newShipment = { pedidoId: 5, transportista: 'BlueExpress' };
    const result = await apiClient.createShipment(newShipment);
    expect(result.id).toBe(3);
    expect(result.estado).toBe('PREPARANDO');
    expect(apiClient.shipments.length).toBe(3);
  });

  it('debe despachar un envío existente', async () => {
    const result = await apiClient.dispatchShipment(2);
    expect(result.estado).toBe('EN_TRANSITO');
  });

  it('debe lanzar error al despachar un envío inexistente', async () => {
    await expect(apiClient.dispatchShipment(999)).rejects.toThrow('Envío no encontrado');
  });

  it('debe entregar un envío existente', async () => {
    const result = await apiClient.deliverShipment(1);
    expect(result.estado).toBe('ENTREGADO');
  });

  it('debe lanzar error al entregar un envío inexistente', async () => {
    await expect(apiClient.deliverShipment(999)).rejects.toThrow('Envío no encontrado');
  });

  // --- NUEVOS TESTS PARA SUBIR COVERAGE ---
  it('debe crear un producto correctamente', async () => {
    const p = await apiClient.createProduct({ nombre: 'Test', stock: '10' });
    expect(p.nombre).toBe('Test');
    expect(p.stock).toBe(10);
  });

  it('debe crear un pedido correctamente', async () => {
    const o = await apiClient.createOrder({ clienteNombre: 'Test Cliente' });
    expect(o.estado).toBe('PENDIENTE');
  });

  it('debe aprobar un pedido si hay stock', async () => {
    // Pedido 1 (2 unidades), Producto 1 (15 stock) -> Debería aprobar
    const result = await apiClient.approveOrder(1);
    expect(result.order.estado).toBe('APROBADO');
    expect(result.product.stock).toBe(13); // 15 - 2
  });

  it('debe rechazar un pedido manualmente', async () => {
    const result = await apiClient.rejectOrder(1);
    expect(result.estado).toBe('RECHAZADO');
  });

  it('debe fallar al aprobar si no hay stock', async () => {
    // Vamos a agotar el stock del producto 1
    const p = apiClient.products.find(x => x.id === 1);
    p.stock = 0;
    await expect(apiClient.approveOrder(1)).rejects.toThrow('Stock insuficiente');
  });
});
