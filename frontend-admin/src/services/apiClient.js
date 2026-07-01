// Default to true so it only retrieves data when the database/BFF services are active,
// but automatically toggle to false during unit tests so that they don't depend on live servers.
const IS_TEST_ENV = typeof process !== 'undefined' && process.env.NODE_ENV === 'test';
const USE_BFF = !IS_TEST_ENV;
const BFF_URL = 'http://localhost:8083/api/bff';

class ApiClient {
  constructor() {
    if (!ApiClient.instance) {
      this.products = [
        { id: 1, sku: 'LAPTOP-ACER-001', nombre: 'Laptop Acer Aspire 5', stock: 15, ubicacionBodega: 'Bodega Central Santiago', precio: 600000.0 },
        { id: 2, sku: 'TECLADO-LOGI-002', nombre: 'Teclado Logitech K380', stock: 5, ubicacionBodega: 'Bodega Central Santiago', precio: 35000.0 },
        { id: 3, sku: 'MOUSE-RAZER-003', nombre: 'Mouse Razer DeathAdder', stock: 25, ubicacionBodega: 'Bodega Norte Antofagasta', precio: 45000.0 },
        { id: 4, sku: 'MONITOR-SAMS-004', nombre: 'Monitor Samsung 24"', stock: 8, ubicacionBodega: 'Bodega Sur Concepcion', precio: 150000.0 },
        { id: 5, sku: 'AURIC-SONY-005', nombre: 'Audífonos Sony WH-1000XM4', stock: 30, ubicacionBodega: 'Bodega Central Santiago', precio: 250000.0 }
      ];

      this.orders = [
        { id: 1, clienteNombre: 'Tienda de Calzado SpA', productoId: 1, cantidad: 2, estado: 'PENDIENTE', total: 1200000.0 },
        { id: 2, clienteNombre: 'Distribuidora Eléctrica', productoId: 2, cantidad: 10, estado: 'APROBADO', total: 350000.0 },
        { id: 3, clienteNombre: 'Juan Pérez', productoId: 3, cantidad: 1, estado: 'PENDIENTE', total: 45000.0 },
        { id: 4, clienteNombre: 'Clínica San José', productoId: 4, cantidad: 5, estado: 'RECHAZADO', total: 750000.0 }
      ];

      this.shipments = [
        { id: 1, pedidoId: 2, transportista: 'Chilexpress', estado: 'EN_TRANSITO', direccionDestino: 'Av. Providencia 1234, Santiago', fechaEstimada: '2026-06-28' },
        { id: 2, pedidoId: 4, transportista: 'Starken', estado: 'PREPARANDO', direccionDestino: 'Calle Prat 567, Concepción', fechaEstimada: '2026-07-01' }
      ];

      ApiClient.instance = this;
    }
    return ApiClient.instance;
  }

  // --- Products Endpoints ---
  async getProducts() {
    if (USE_BFF) {
      const res = await fetch(`${BFF_URL}/dashboard`);
      if (!res.ok) throw new Error('Error de conexión con el servidor');
      const data = await res.json();
      return data.productos;
    }

    return new Promise((resolve) => {
      setTimeout(() => resolve([...this.products]), 300);
    });
  }

  async createProduct(product) {
    if (USE_BFF) {
      const res = await fetch(`${BFF_URL}/productos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(product)
      });
      if (!res.ok) throw new Error('No se pudo guardar el producto. Verifica la conexión.');
      return await res.json();
    }

    return new Promise((resolve) => {
      setTimeout(() => {
        const newProduct = {
          ...product,
          id: this.products.length ? Math.max(...this.products.map(p => p.id)) + 1 : 1,
          stock: parseInt(product.stock, 10) || 0
        };
        this.products.push(newProduct);
        resolve(newProduct);
      }, 300);
    });
  }

  // --- Orders Endpoints ---
  async getOrders() {
    if (USE_BFF) {
      const res = await fetch(`${BFF_URL}/dashboard`);
      if (!res.ok) throw new Error('Error de conexión con el servidor');
      const data = await res.json();
      return data.pedidos;
    }

    return new Promise((resolve) => {
      setTimeout(() => resolve([...this.orders]), 300);
    });
  }

  async createOrder(order) {
    if (USE_BFF) {
      const res = await fetch(`${BFF_URL}/pedidos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order)
      });
      if (!res.ok) throw new Error('No se pudo guardar el pedido. Verifica la conexión.');
      return await res.json();
    }

    return new Promise((resolve) => {
      setTimeout(() => {
        const newOrder = {
          ...order,
          id: this.orders.length ? Math.max(...this.orders.map(o => o.id)) + 1 : 1,
          estado: 'PENDIENTE'
        };
        this.orders.push(newOrder);
        resolve(newOrder);
      }, 300);
    });
  }

  async approveOrder(id) {
    if (USE_BFF) {
      const res = await fetch(`${BFF_URL}/pedidos/${id}/aprobar`, {
        method: 'PUT'
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Error al procesar la aprobación.');
      }
      return await res.json();
    }

    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const order = this.orders.find(o => o.id === parseInt(id, 10));
        if (!order) return reject(new Error('Pedido no encontrado'));

        const product = this.products.find(p => p.id === order.productoId);
        if (!product) {
          return reject(new Error('Producto asociado al pedido no existe en inventario'));
        }

        if (product.stock < order.cantidad) {
          order.estado = 'RECHAZADO';
          return reject(new Error(`Stock insuficiente para aprobar el pedido. Requerido: ${order.cantidad}, Disponible: ${product.stock}`));
        }

        product.stock -= order.cantidad;
        order.estado = 'APROBADO';
        resolve({ order, product });
      }, 300);
    });
  }

  async rejectOrder(id) {
    if (USE_BFF) {
      const res = await fetch(`${BFF_URL}/pedidos/${id}/rechazar`, {
        method: 'PUT'
      });
      if (!res.ok) throw new Error('Error al procesar el rechazo.');
      return await res.json();
    }

    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const order = this.orders.find(o => o.id === parseInt(id, 10));
        if (!order) return reject(new Error('Pedido no encontrado'));

        order.estado = 'RECHAZADO';
        resolve(order);
      }, 300);
    });
  }

  // --- Shipping Endpoints ---
  async getShipments() {
    if (USE_BFF) {
      const res = await fetch(`${BFF_URL}/dashboard`);
      if (!res.ok) throw new Error('Error de conexión con el servidor');
      const data = await res.json();
      return data.envios || [];
    }

    return new Promise((resolve) => {
      setTimeout(() => resolve([...this.shipments]), 300);
    });
  }

  async createShipment(shipment) {
    if (USE_BFF) {
      const res = await fetch(`${BFF_URL}/envios`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(shipment)
      });
      if (!res.ok) throw new Error('No se pudo registrar el envío. Verifica la conexión.');
      return await res.json();
    }

    return new Promise((resolve) => {
      setTimeout(() => {
        const newShipment = {
          ...shipment,
          id: this.shipments.length ? Math.max(...this.shipments.map(s => s.id)) + 1 : 1,
          estado: 'PREPARANDO'
        };
        this.shipments.push(newShipment);
        resolve(newShipment);
      }, 300);
    });
  }

  async dispatchShipment(id) {
    if (USE_BFF) {
      const res = await fetch(`${BFF_URL}/envios/${id}/despachar`, {
        method: 'PUT'
      });
      if (!res.ok) throw new Error('Error al despachar el envío.');
      return await res.json();
    }

    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const shipment = this.shipments.find(s => s.id === parseInt(id, 10));
        if (!shipment) return reject(new Error('Envío no encontrado'));
        shipment.estado = 'EN_TRANSITO';
        resolve(shipment);
      }, 300);
    });
  }

  async deliverShipment(id) {
    if (USE_BFF) {
      const res = await fetch(`${BFF_URL}/envios/${id}/entregar`, {
        method: 'PUT'
      });
      if (!res.ok) throw new Error('Error al confirmar la entrega.');
      return await res.json();
    }

    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const shipment = this.shipments.find(s => s.id === parseInt(id, 10));
        if (!shipment) return reject(new Error('Envío no encontrado'));
        shipment.estado = 'ENTREGADO';
        resolve(shipment);
      }, 300);
    });
  }
}

const apiClient = new ApiClient();
export default apiClient;
export { USE_BFF };

