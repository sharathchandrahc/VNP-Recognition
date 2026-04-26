import React, { useState, useEffect } from 'react';
import { vehicleAPI } from '../utils/api';

const VEHICLE_TYPES = ['Car', 'Motorcycle', 'Truck', 'Van', 'SUV', 'Other'];
const EMPTY_FORM = { plate_number: '', owner_name: '', house_number: '', mobile: '', vehicle_type: 'Car', photo_url: '' };

export default function Admin() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const res = await vehicleAPI.getAll();
      setVehicles(res.data);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async () => {
    if (!form.plate_number.trim()) return setError('Plate number is required');
    setSaving(true); setError('');
    try {
      if (editId) {
        await vehicleAPI.update(editId, form);
      } else {
        await vehicleAPI.add(form);
      }
      setShowForm(false); setEditId(null); setForm(EMPTY_FORM);
      await load();
    } catch (e) { setError(e.message); }
    finally { setSaving(false); }
  };

  const handleEdit = (v) => {
    setForm({ plate_number: v.plate_number, owner_name: v.owner_name || '', house_number: v.house_number || '', mobile: v.mobile || '', vehicle_type: v.vehicle_type || 'Car', photo_url: v.photo_url || '' });
    setEditId(v.id); setShowForm(true); setError('');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this vehicle?')) return;
    try { await vehicleAPI.delete(id); await load(); }
    catch (e) { setError(e.message); }
  };

  const handleToggle = async (v) => {
    try { await vehicleAPI.update(v.id, { is_active: !v.is_active }); await load(); }
    catch (e) { setError(e.message); }
  };

  const filtered = vehicles.filter(v =>
    v.plate_number.toLowerCase().includes(search.toLowerCase()) ||
    (v.owner_name || '').toLowerCase().includes(search.toLowerCase()) ||
    (v.house_number || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="admin-page">
      <div className="admin-header">
        <h2>Vehicle Registry</h2>
        <button className="btn-add" onClick={() => { setShowForm(true); setEditId(null); setForm(EMPTY_FORM); setError(''); }}>
          + Add Vehicle
        </button>
      </div>

      <input className="search-input" type="text" placeholder="Search by plate, name or unit..." value={search} onChange={e => setSearch(e.target.value)} />

      {error && <div className="error-banner">{error}</div>}

      {/* Form Modal */}
      {showForm && (
        <div className="modal-backdrop" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editId ? 'Edit Vehicle' : 'Add New Vehicle'}</h3>
              <button onClick={() => setShowForm(false)}>✕</button>
            </div>
            <div className="form-grid">
              <label>Plate Number *
                <input type="text" value={form.plate_number} onChange={e => setForm(f => ({ ...f, plate_number: e.target.value.toUpperCase() }))} placeholder="e.g. ABC 1234" maxLength={12} />
              </label>
              <label>Owner Name
                <input type="text" value={form.owner_name} onChange={e => setForm(f => ({ ...f, owner_name: e.target.value }))} placeholder="Full name" />
              </label>
              <label>House / Unit No.
                <input type="text" value={form.house_number} onChange={e => setForm(f => ({ ...f, house_number: e.target.value }))} placeholder="e.g. B-204" />
              </label>
              <label>Mobile Number
                <input type="text" value={form.mobile} onChange={e => setForm(f => ({ ...f, mobile: e.target.value }))} placeholder="+91 98765 43210" />
              </label>
              <label>Vehicle Type
                <select value={form.vehicle_type} onChange={e => setForm(f => ({ ...f, vehicle_type: e.target.value }))}>
                  {VEHICLE_TYPES.map(t => <option key={t}>{t}</option>)}
                </select>
              </label>
              <label>Photo URL (optional)
                <input type="text" value={form.photo_url} onChange={e => setForm(f => ({ ...f, photo_url: e.target.value }))} placeholder="https://..." />
              </label>
            </div>
            {error && <div className="error-inline">{error}</div>}
            <div className="modal-actions">
              <button onClick={() => setShowForm(false)} className="btn-cancel">Cancel</button>
              <button onClick={handleSubmit} className="btn-save" disabled={saving}>{saving ? 'Saving...' : 'Save Vehicle'}</button>
            </div>
          </div>
        </div>
      )}

      {/* Table */}
      {loading ? <div className="loading">Loading vehicles...</div> : (
        <div className="table-wrap">
          <table className="vehicles-table">
            <thead>
              <tr><th>Plate</th><th>Owner</th><th>Unit</th><th>Mobile</th><th>Type</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={7} className="empty-row">No vehicles found</td></tr>
              ) : filtered.map(v => (
                <tr key={v.id} className={!v.is_active ? 'inactive-row' : ''}>
                  <td className="plate-cell">{v.plate_number}</td>
                  <td>{v.owner_name || '—'}</td>
                  <td>{v.house_number || '—'}</td>
                  <td>{v.mobile || '—'}</td>
                  <td>{v.vehicle_type || '—'}</td>
                  <td>
                    <span className={`status-badge ${v.is_active ? 'active' : 'inactive'}`}>
                      {v.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="action-cell">
                    <button className="btn-icon" onClick={() => handleEdit(v)} title="Edit">✏️</button>
                    <button className="btn-icon" onClick={() => handleToggle(v)} title="Toggle">{v.is_active ? '⛔' : '✅'}</button>
                    <button className="btn-icon danger" onClick={() => handleDelete(v.id)} title="Delete">🗑️</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="table-footer">{filtered.length} of {vehicles.length} vehicles</div>
        </div>
      )}
    </div>
  );
}
