import React, { useState, useEffect } from 'react';
import apiClient from '../services/apiClient';

export default function ShippingDashboard() {
  const [envios, setEnvios] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [connectionError, setConnectionError] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form states
  const [pedidoId, setPedidoId] = useState('');
  const [transportista, setTransportista] = useState('');
  const [direccionDestino, setDireccionDestino] = useState('');
  const [fechaEstimada, setFechaEstimada] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setConnectionError(false);
      const enviosData = await apiClient.getShipments();
      const ordersData = await apiClient.getOrders();
      setEnvios(enviosData);
      setOrders(ordersData);
    } catch (err) {
      setConnectionError(true);
      setError('Servidor o base de datos fuera de línea.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>Conectando con el panel de envíos...</div>;
  }

  if (connectionError) {
    return (
      <div className="glass-card" style={{ maxWidth: '600px', margin: '2rem auto', textAlign: 'center', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⚠️</div>
        <h2 style={{ color: '#ef4444', marginTop: 0 }}>Base de Datos Desconectada</h2>
        <p style={{ color: '#cbd5e1', lineHeight: '1.6' }}>
          No se pudo establecer comunicación con el microservicio de envíos.
          Para gestionar los despachos, asegúrate de:
        </p>
        <ul style={{ textAlign: 'left', display: 'inline-block', color: '#94a3b8', margin: '1rem 0' }}>
          <li>Encender el microservicio de envíos (Spring Boot en puerto 8084).</li>
          <li>Iniciar el orquestador BFF (`Bffull3` en puerto 8083).</li>
        </ul>
        <div style={{ marginTop: '1.5rem' }}>
          <button onClick={loadData} className="btn btn-primary">
            🔄 Reintentar Conexión
          </button>
        </div>
      </div>
    );
  }

  const handleCreateShipment = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!pedidoId || !transportista || !direccionDestino || !fechaEstimada) {
      setError('Todos los campos son obligatorios.');
      return;
    }

    try {
      await apiClient.createShipment({
        pedidoId: parseInt(pedidoId, 10),
        transportista,
        direccionDestino,
        fechaEstimada
      });

      setSuccess('Envío registrado en estado PREPARANDO.');
      setPedidoId('');
      setTransportista('');
      setDireccionDestino('');
      setFechaEstimada('');
      loadData();
    } catch (err) {
      setError(err.message || 'Error al crear envío.');
    }
  };

  const handleDispatch = async (id) => {
    setError('');
    setSuccess('');
    try {
      await apiClient.dispatchShipment(id);
      setSuccess(`Envío #${id} despachado — en tránsito.`);
      loadData();
    } catch (err) {
      setError(err.message || `Error al despachar el envío #${id}.`);
    }
  };

  const handleDeliver = async (id) => {
    setError('');
    setSuccess('');
    try {
      await apiClient.deliverShipment(id);
      setSuccess(`Envío #${id} marcado como entregado.`);
      loadData();
    } catch (err) {
      setError(err.message || `Error al entregar el envío #${id}.`);
    }
  };

  const getOrderClient = (pId) => {
    const order = orders.find(o => o.id === pId);
    return order ? order.clienteNombre : `Pedido #${pId}`;
  };

  // Filter only approved orders for the dropdown
  const approvedOrders = orders.filter(o => o.estado === 'APROBADO');

  return (
    <div className="dashboard-grid">
      <div className="glass-card">
        <h2>
          <span>Coordinación de Envíos</span>
          <span style={{ fontSize: '0.9rem', color: '#94a3b8' }}>{envios.length} Registros</span>
        </h2>

        {error && <div className="alert-banner error">{error}</div>}
        {success && <div className="alert-banner success">{success}</div>}

        <div className="table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Cliente (Pedido)</th>
                <th>Transportista</th>
                <th>Destino</th>
                <th>Fecha Est.</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {envios.map((e) => {
                let badgeClass = 'primary';
                if (e.estado === 'PREPARANDO') badgeClass = 'warning';
                if (e.estado === 'EN_TRANSITO') badgeClass = 'primary';
                if (e.estado === 'ENTREGADO') badgeClass = 'success';

                return (
                  <tr key={e.id}>
                    <td>#{e.id}</td>
                    <td style={{ fontWeight: '600' }}>{getOrderClient(e.pedidoId)}</td>
                    <td>{e.transportista}</td>
                    <td>{e.direccionDestino}</td>
                    <td>{e.fechaEstimada}</td>
                    <td>
                      <span className={`badge ${badgeClass}`}>{e.estado.replace('_', ' ')}</span>
                    </td>
                    <td>
                      {e.estado === 'PREPARANDO' && (
                        <button
                          onClick={() => handleDispatch(e.id)}
                          className="btn btn-primary"
                          style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                        >
                          🚚 Despachar
                        </button>
                      )}
                      {e.estado === 'EN_TRANSITO' && (
                        <button
                          onClick={() => handleDeliver(e.id)}
                          className="btn btn-success"
                          style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                        >
                          ✓ Confirmar Entrega
                        </button>
                      )}
                      {e.estado === 'ENTREGADO' && (
                        <span style={{ color: '#64748b', fontSize: '0.85rem' }}>Completado</span>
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
        <h2>Programar Envío</h2>
        <form onSubmit={handleCreateShipment}>
          <div className="form-group">
            <label>Pedido Aprobado</label>
            <select
              className="form-control"
              value={pedidoId}
              onChange={(e) => setPedidoId(e.target.value)}
              style={{ background: '#0f172a' }}
            >
              <option value="">Selecciona un pedido aprobado...</option>
              {approvedOrders.map(o => (
                <option key={o.id} value={o.id}>
                  Pedido #{o.id} — {o.clienteNombre}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Transportista</label>
            <select
              className="form-control"
              value={transportista}
              onChange={(e) => setTransportista(e.target.value)}
              style={{ background: '#0f172a' }}
            >
              <option value="">Selecciona transportista...</option>
              <option value="Chilexpress">Chilexpress</option>
              <option value="Starken">Starken</option>
              <option value="Blue Express">Blue Express</option>
              <option value="Correos de Chile">Correos de Chile</option>
            </select>
          </div>
          <div className="form-group">
            <label>Dirección de Destino</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Av. Providencia 1234, Santiago"
              value={direccionDestino}
              onChange={(e) => setDireccionDestino(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Fecha Estimada de Entrega</label>
            <input
              type="date"
              className="form-control"
              value={fechaEstimada}
              onChange={(e) => setFechaEstimada(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
            Programar Envío
          </button>
        </form>
      </div>
    </div>
  );
}
