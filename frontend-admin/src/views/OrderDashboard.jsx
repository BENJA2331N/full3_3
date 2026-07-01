import React, { useState, useEffect } from 'react';
import apiClient from '../services/apiClient';

export default function OrderDashboard() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [connectionError, setConnectionError] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form states
  const [clienteNombre, setClienteNombre] = useState('');
  const [productoId, setProductoId] = useState('');
  const [cantidad, setCantidad] = useState('');
  const [total, setTotal] = useState(0);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (productoId && cantidad) {
      const product = products.find(p => p.id === parseInt(productoId, 10));
      const qty = parseInt(cantidad, 10);
      if (product && product.precio && !isNaN(qty) && qty > 0) {
        setTotal(product.precio * qty);
      } else {
        setTotal(0);
      }
    } else {
      setTotal(0);
    }
  }, [productoId, cantidad, products]);

  const loadData = async () => {
    try {
      setLoading(true);
      setConnectionError(false);
      const ordersData = await apiClient.getOrders();
      const productsData = await apiClient.getProducts();
      setOrders(ordersData);
      setProducts(productsData);
    } catch (err) {
      setConnectionError(true);
      setError('Servidor o base de datos fuera de línea.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>Conectando con el panel de pedidos...</div>;
  }

  if (connectionError) {
    return (
      <div className="glass-card" style={{ maxWidth: '600px', margin: '2rem auto', textAlign: 'center', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⚠️</div>
        <h2 style={{ color: '#ef4444', marginTop: 0 }}>Base de Datos Desconectada</h2>
        <p style={{ color: '#cbd5e1', lineHeight: '1.6' }}>
          No se pudo establecer comunicación con el microservicio de pedidos.
          Para gestionar las ventas y revisar los pedidos de clientes, asegúrate de:
        </p>
        <ul style={{ textAlign: 'left', display: 'inline-block', color: '#94a3b8', margin: '1rem 0' }}>
          <li>Encender el microservicio de pedidos (Spring Boot en puerto 8082).</li>
          <li>Iniciar el orquestador BFF (`Bffull3` en puerto 8080).</li>
        </ul>
        <div style={{ marginTop: '1.5rem' }}>
          <button onClick={loadData} className="btn btn-primary">
            🔄 Reintentar Conexión
          </button>
        </div>
      </div>
    );
  }

  const handleCreateOrder = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!clienteNombre || !productoId || !cantidad) {
      setError('Todos los campos son obligatorios.');
      return;
    }

    try {
      const cantNum = parseInt(cantidad, 10);
      const totalNum = parseFloat(total);

      if (isNaN(cantNum) || cantNum <= 0) {
        setError('La cantidad debe ser mayor a 0.');
        return;
      }
      if (isNaN(totalNum) || totalNum <= 0) {
        setError('El total debe ser calculado automáticamente y mayor a 0. Elige un producto.');
        return;
      }

      await apiClient.createOrder({
        clienteNombre,
        productoId: parseInt(productoId, 10),
        cantidad: cantNum,
        total: totalNum
      });

      setSuccess('Pedido registrado en estado PENDIENTE.');
      setClienteNombre('');
      setProductoId('');
      setCantidad('');
      setTotal(0);
      loadData();
    } catch (err) {
      setError(err.message || 'Error al crear pedido.');
    }
  };

  const handleApprove = async (id) => {
    setError('');
    setSuccess('');
    try {
      await apiClient.approveOrder(id);
      setSuccess(`Pedido #${id} aprobado con éxito. Stock descontado del producto.`);
      loadData();
    } catch (err) {
      setError(err.message || `Error al aprobar el pedido #${id}.`);
      loadData();
    }
  };

  const handleReject = async (id) => {
    setError('');
    setSuccess('');
    try {
      await apiClient.rejectOrder(id);
      setSuccess(`Pedido #${id} rechazado.`);
      loadData();
    } catch (err) {
      setError(err.message || 'Error al rechazar el pedido.');
    }
  };

  const getProductName = (prodId) => {
    const product = products.find(p => p.id === prodId);
    return product ? product.nombre : `Producto (ID: ${prodId})`;
  };

  return (
    <div className="dashboard-grid">
      <div className="glass-card">
        <h2>
          <span>Lista de Pedidos</span>
          <span style={{ fontSize: '0.9rem', color: '#94a3b8' }}>{orders.length} Registros</span>
        </h2>

        {error && <div className="alert-banner error">{error}</div>}
        {success && <div className="alert-banner success">{success}</div>}

        <div className="table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Cliente</th>
                <th>Producto</th>
                <th>Cantidad</th>
                <th>Total</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => {
                let badgeClass = 'primary';
                if (o.estado === 'APROBADO') badgeClass = 'success';
                if (o.estado === 'RECHAZADO') badgeClass = 'danger';
                if (o.estado === 'PENDIENTE') badgeClass = 'warning';

                return (
                  <tr key={o.id}>
                    <td>#{o.id}</td>
                    <td style={{ fontWeight: '600' }}>{o.clienteNombre}</td>
                    <td>{getProductName(o.productoId)}</td>
                    <td>{o.cantidad}</td>
                    <td>${o.total.toLocaleString()}</td>
                    <td>
                      <span className={`badge ${badgeClass}`}>{o.estado}</span>
                    </td>
                    <td>
                      {o.estado === 'PENDIENTE' && (
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button
                            onClick={() => handleApprove(o.id)}
                            className="btn btn-success"
                            style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                          >
                            ✓ Aprobar
                          </button>
                          <button
                            onClick={() => handleReject(o.id)}
                            className="btn btn-danger"
                            style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                          >
                            ✕ Rechazar
                          </button>
                        </div>
                      )}
                      {o.estado !== 'PENDIENTE' && (
                        <span style={{ color: '#64748b', fontSize: '0.85rem' }}>Procesado</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="glass-card">
        <h2>Registrar Pedido</h2>
        <form onSubmit={handleCreateOrder}>
          <div className="form-group">
            <label>Nombre del Cliente</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Distribuidora Sur"
              value={clienteNombre}
              onChange={(e) => setClienteNombre(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Seleccionar Producto</label>
            <select
              className="form-control"
              value={productoId}
              onChange={(e) => setProductoId(e.target.value)}
              style={{ background: '#0f172a' }}
            >
              <option value="">Selecciona un producto...</option>
              {products.map(p => (
                <option key={p.id} value={p.id}>
                  {p.nombre} (Stock: {p.stock})
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Cantidad</label>
            <input
              type="number"
              className="form-control"
              placeholder="e.g. 5"
              value={cantidad}
              onChange={(e) => setCantidad(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Total Pedido ($)</label>
            <div className="form-control" style={{ background: 'rgba(15, 23, 42, 0.4)', color: '#a5b4fc', fontWeight: 'bold' }}>
              {total > 0 ? `$${total.toLocaleString()}` : '$0'}
            </div>
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
            Generar Pedido
          </button>
        </form>
      </div>
    </div>
  );
}
