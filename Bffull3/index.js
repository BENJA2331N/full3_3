const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const INVENTORY_SERVICE_URL = 'http://localhost:8081/api/productos';
const ORDER_SERVICE_URL = 'http://localhost:8082/api/pedidos';
const SHIPPING_SERVICE_URL = 'http://localhost:8084/api/envios';

// 1. Dashboard Aggregator Endpoint
app.get('/api/bff/dashboard', async (req, res) => {
  try {
    const [productsRes, ordersRes, shippingRes] = await Promise.all([
      axios.get(INVENTORY_SERVICE_URL),
      axios.get(ORDER_SERVICE_URL),
      axios.get(SHIPPING_SERVICE_URL).catch(() => ({ data: [] }))
    ]);

    const products = productsRes.data;
    const orders = ordersRes.data;
    const envios = shippingRes.data;

    // Map product details onto orders
    const consolidatedOrders = orders.map(order => {
      const product = products.find(p => p.id === order.productoId);
      return {
        ...order,
        productoDetalle: product ? {
          nombre: product.nombre,
          sku: product.sku,
          bodega: product.ubicacionBodega
        } : null
      };
    });

    res.json({
      productos: products,
      pedidos: consolidatedOrders,
      envios: envios
    });
  } catch (error) {
    console.error('Error in BFF Dashboard consolidation:', error.message);
    res.status(500).json({ error: 'No se pudo consolidar la información de los microservicios.' });
  }
});

// 2. Add product proxy
app.post('/api/bff/productos', async (req, res) => {
  try {
    const response = await axios.post(INVENTORY_SERVICE_URL, req.body);
    res.status(201).json(response.data);
  } catch (error) {
    res.status(error.response?.status || 500).json({ error: error.response?.data || error.message });
  }
});

// 3. Add order proxy
app.post('/api/bff/pedidos', async (req, res) => {
  try {
    const response = await axios.post(ORDER_SERVICE_URL, req.body);
    res.status(201).json(response.data);
  } catch (error) {
    res.status(error.response?.status || 500).json({ error: error.response?.data || error.message });
  }
});

// 4. Coordinated Order Approval flow
app.put('/api/bff/pedidos/:id/aprobar', async (req, res) => {
  const orderId = req.params.id;

  try {
    // A. Fetch order details from order-service
    const orderRes = await axios.get(`${ORDER_SERVICE_URL}/${orderId}`);
    const order = orderRes.data;

    if (order.estado !== 'PENDIENTE') {
      return res.status(400).json({ error: 'El pedido ya no está en estado PENDIENTE.' });
    }

    // B. Discount stock in inventory-service
    try {
      await axios.put(`${INVENTORY_SERVICE_URL}/${order.productoId}/descontar`, null, {
        params: { cantidad: order.cantidad }
      });
    } catch (invError) {
      // If stock discount fails (insufficient stock), reject the order in order-service
      await axios.put(`${ORDER_SERVICE_URL}/${orderId}/rechazar`);
      return res.status(400).json({
        error: 'Stock insuficiente. El pedido ha sido RECHAZADO automáticamente.',
        detalles: invError.response?.data || invError.message
      });
    }

    // C. If discount succeeded, approve the order in order-service
    const approvedOrderRes = await axios.put(`${ORDER_SERVICE_URL}/${orderId}/aprobar`);
    res.json({
      message: 'Pedido aprobado con éxito. Inventario actualizado.',
      pedido: approvedOrderRes.data
    });
  } catch (error) {
    res.status(error.response?.status || 500).json({
      error: 'Error durante la coordinación del pedido.',
      detalles: error.response?.data || error.message
    });
  }
});

// 5. Order Rejection
app.put('/api/bff/pedidos/:id/rechazar', async (req, res) => {
  const orderId = req.params.id;
  try {
    const response = await axios.put(`${ORDER_SERVICE_URL}/${orderId}/rechazar`);
    res.json(response.data);
  } catch (error) {
    res.status(error.response?.status || 500).json({ error: error.response?.data || error.message });
  }
});

// 6. List all shipments proxy
app.get('/api/bff/envios', async (req, res) => {
  try {
    const response = await axios.get(SHIPPING_SERVICE_URL);
    res.json(response.data);
  } catch (error) {
    res.status(error.response?.status || 500).json({ error: error.response?.data || error.message });
  }
});

// 7. Create shipment proxy
app.post('/api/bff/envios', async (req, res) => {
  try {
    const response = await axios.post(SHIPPING_SERVICE_URL, req.body);
    res.status(201).json(response.data);
  } catch (error) {
    res.status(error.response?.status || 500).json({ error: error.response?.data || error.message });
  }
});

// 8. Dispatch shipment proxy
app.put('/api/bff/envios/:id/despachar', async (req, res) => {
  try {
    const response = await axios.put(`${SHIPPING_SERVICE_URL}/${req.params.id}/despachar`);
    res.json(response.data);
  } catch (error) {
    res.status(error.response?.status || 500).json({ error: error.response?.data || error.message });
  }
});

// 9. Deliver shipment proxy
app.put('/api/bff/envios/:id/entregar', async (req, res) => {
  try {
    const response = await axios.put(`${SHIPPING_SERVICE_URL}/${req.params.id}/entregar`);
    res.json(response.data);
  } catch (error) {
    res.status(error.response?.status || 500).json({ error: error.response?.data || error.message });
  }
});

const PORT = 8083;
app.listen(PORT, () => {
  console.log(`SmartLogix Orquestador BFF corriendo en http://localhost:${PORT}`);
});

