import React, { useState } from 'react';
import './App.css';
import InventoryDashboard from './views/InventoryDashboard';
import OrderDashboard from './views/OrderDashboard';
import ShippingDashboard from './views/ShippingDashboard';

function App() {
  const [activeTab, setActiveTab] = useState('inventory');

  return (
    <div className="app-container">
      <header className="header">
        <div className="logo-section">
          <h1>SmartLogix Admin</h1>
          <p>Plataforma Modular de Gestión de Inventario, Pedidos y Envíos</p>
        </div>
        <nav className="nav-tabs">
          <button
            className={`tab-btn ${activeTab === 'inventory' ? 'active' : ''}`}
            onClick={() => setActiveTab('inventory')}
          >
            📦 Inventario
          </button>
          <button
            className={`tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            🛒 Pedidos y Ventas
          </button>
          <button
            className={`tab-btn ${activeTab === 'shipping' ? 'active' : ''}`}
            onClick={() => setActiveTab('shipping')}
          >
            🚚 Envíos
          </button>
        </nav>
      </header>

      <main>
        {activeTab === 'inventory' && <InventoryDashboard />}
        {activeTab === 'orders' && <OrderDashboard />}
        {activeTab === 'shipping' && <ShippingDashboard />}
      </main>
    </div>
  );
}

export default App;

