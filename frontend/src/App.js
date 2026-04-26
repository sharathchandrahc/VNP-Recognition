import React, { useState } from 'react';
import Scanner from './pages/Scanner';
import Admin from './pages/Admin';
import Logs from './pages/Logs';
import './App.css';

export default function App() {
  const [tab, setTab] = useState('scanner');

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-brand">
          <div className="brand-icon">⬡</div>
          <div>
            <div className="brand-name">GUARDGATE</div>
            <div className="brand-sub">Vehicle Access Control</div>
          </div>
        </div>
        <nav className="app-nav">
          {[
            { id: 'scanner', label: '⬤ Scan', icon: '📷' },
            { id: 'admin', label: 'Registry', icon: '🚗' },
            { id: 'logs', label: 'Logs', icon: '📋' }
          ].map(n => (
            <button key={n.id} className={`nav-btn ${tab === n.id ? 'active' : ''}`} onClick={() => setTab(n.id)}>
              <span className="nav-icon">{n.icon}</span>
              <span className="nav-label">{n.id === 'scanner' ? 'SCAN' : n.id.charAt(0).toUpperCase() + n.id.slice(1)}</span>
            </button>
          ))}
        </nav>
      </header>

      <main className="app-main">
        {tab === 'scanner' && <Scanner />}
        {tab === 'admin' && <Admin />}
        {tab === 'logs' && <Logs />}
      </main>
    </div>
  );
}
