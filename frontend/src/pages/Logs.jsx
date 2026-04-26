import React, { useState, useEffect } from 'react';
import { logsAPI } from '../utils/api';

export default function Logs() {
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  const load = async () => {
    try {
      const [logsRes, statsRes] = await Promise.all([logsAPI.getAll(200), logsAPI.getStats()]);
      setLogs(logsRes.data);
      setStats(statsRes.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this log entry?')) return;
    try { await logsAPI.delete(id); await load(); }
    catch (e) { console.error(e); }
  };

  const filtered = logs.filter(l => {
    const matchFilter = filter === 'all' || l.status === filter;
    const matchSearch = !search || l.detected_plate?.toLowerCase().includes(search.toLowerCase()) || (l.owner_name || '').toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const fmt = (ts) => {
    const d = new Date(ts);
    return d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="logs-page">
      <h2>Scan Logs</h2>

      {stats && (
        <div className="stats-grid">
          <div className="stat-card total"><div className="stat-num">{stats.total_scans}</div><div className="stat-label">Total Scans</div></div>
          <div className="stat-card auth"><div className="stat-num">{stats.authorized}</div><div className="stat-label">Authorized</div></div>
          <div className="stat-card denied"><div className="stat-num">{stats.denied}</div><div className="stat-label">Denied</div></div>
          <div className="stat-card today"><div className="stat-num">{stats.today}</div><div className="stat-label">Today</div></div>
        </div>
      )}

      <div className="logs-controls">
        <input className="search-input" type="text" placeholder="Search plate or owner..." value={search} onChange={e => setSearch(e.target.value)} />
        <div className="filter-tabs">
          {['all', 'authorized', 'denied'].map(f => (
            <button key={f} className={`filter-tab ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
        <button className="btn-refresh" onClick={load}>↻ Refresh</button>
      </div>

      {loading ? <div className="loading">Loading logs...</div> : (
        <div className="table-wrap">
          <table className="logs-table">
            <thead>
              <tr><th>Time</th><th>Plate</th><th>Status</th><th>Owner</th><th>Unit</th><th>Mobile</th><th></th></tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={7} className="empty-row">No logs found</td></tr>
              ) : filtered.map(l => (
                <tr key={l.id}>
                  <td className="time-cell">{fmt(l.scanned_at)}</td>
                  <td className="plate-cell">{l.detected_plate || '—'}</td>
                  <td>
                    <span className={`status-badge ${l.status}`}>
                      {l.status === 'authorized' ? '✓ Auth' : l.status === 'denied' ? '✗ Denied' : '⚠ Error'}
                    </span>
                  </td>
                  <td>{l.owner_name || '—'}</td>
                  <td>{l.house_number || '—'}</td>
                  <td>{l.mobile || '—'}</td>
                  <td>
                    <button className="btn-icon danger" onClick={() => handleDelete(l.id)} title="Delete">🗑️</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="table-footer">{filtered.length} entries shown</div>
        </div>
      )}
    </div>
  );
}
