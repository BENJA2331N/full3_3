import React, { useState, useEffect } from 'react';
import apiClient from '../services/apiClient';

export default function InventoryDashboard() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [connectionError, setConnectionError] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form states
  const [sku, setSku] = useState('');
  const [nombre, setNombre] = useState('');
  const [stock, setStock] = useState('');
  const [ubicacionBodega, setUbicacionBodega] = useState('');

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      setConnectionError(false);
      const data = await apiClient.getProducts();
      setProducts(data);
    } catch (err) {
      setConnectionError(true);
      setError('Servidor o base de datos fuera de línea.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>Conectando con el inventario...</div>;
  }

  if (connectionError) {
    return (
      <div className="glass-card" style={{ maxWidth: '600px', margin: '2rem auto', textAlign: 'center', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⚠️</div>
        <h2 style={{ color: '#ef4444', marginTop: 0 }}>Base de Datos Desconectada</h2>
        <p style={{ color: '#cbd5e1', lineHeight: '1.6' }}>
          No se pudo establecer comunicación con el microservicio de inventario.
          Para ver el stock en tiempo real y registrar productos, asegúrate de:
        </p>
        <ul style={{ textAlign: 'left', display: 'inline-block', color: '#94a3b8', margin: '1rem 0' }}>
          <li>Encender el microservicio de inventario (Spring Boot en puerto 8081).</li>
          <li>Iniciar el orquestador BFF (`Bffull3` en puerto 8080).</li>
        </ul>
        <div style={{ marginTop: '1.5rem' }}>
          <button onClick={loadProducts} className="btn btn-primary">
            🔄 Reintentar Conexión
          </button>
        </div>
      </div>
    );
  }

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!sku || !nombre || !stock || !ubicacionBodega) {
      setError('Todos los campos son obligatorios.');
      return;
    }

    try {
      const stockNum = parseInt(stock, 10);
      if (isNaN(stockNum) || stockNum < 0) {
        setError('El stock debe ser un número entero no negativo.');
        return;
      }

      await apiClient.createProduct({
        sku,
        nombre,
        stock: stockNum,
        ubicacionBodega
      });

      setSuccess('Producto registrado con éxito.');
      setSku('');
      setNombre('');
      setStock('');
      setUbicacionBodega('');
      loadProducts();
    } catch (err) {
      setError(err.message || 'Error al registrar el producto.');
    }
  };

  return (
    <div className="dashboard-grid">
      <div className="glass-card">
        <h2>
          <span>Lista de Stock en Bodega</span>
          <span style={{ fontSize: '0.9rem', color: '#94a3b8' }}>{products.length} Productos</span>
        </h2>

        {error && <div className="alert-banner error">{error}</div>}
        {success && <div className="alert-banner success">{success}</div>}

        <div className="table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>SKU</th>
                <th>Nombre</th>
                <th>Ubicación</th>
                <th>Stock</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => {
                const isCritical = p.stock < 10;
                return (
                  <tr key={p.id} className={isCritical ? 'critical-row' : ''}>
                    <td>#{p.id}</td>
                    <td style={{ fontWeight: 'bold', color: '#818cf8' }}>{p.sku}</td>
                    <td>{p.nombre}</td>
                    <td>{p.ubicacionBodega}</td>
                    <td style={{ fontWeight: 'bold' }}>{p.stock}</td>
                    <td>
                      {isCritical ? (
                        <span className="badge danger">Crítico</span>
                      ) : (
                        <span className="badge success">Óptimo</span>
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
        <h2>Registrar Producto</h2>
        <form onSubmit={handleCreateProduct}>
          <div className="form-group">
            <label>SKU del Producto</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. LAPTOP-ACER-001"
              value={sku}
              onChange={(e) => setSku(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Nombre</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Laptop Acer Aspire 5"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Stock Inicial</label>
            <input
              type="number"
              className="form-control"
              placeholder="e.g. 15"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Ubicación de Bodega</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Bodega Central Santiago"
              value={ubicacionBodega}
              onChange={(e) => setUbicacionBodega(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
            Añadir al Inventario
          </button>
        </form>
      </div>
    </div>
  );
}
