const BASE_URL = process.env.REACT_APP_API_URL || '';

const api = async (endpoint, options = {}) => {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Request failed');
  return data;
};

export const vehicleAPI = {
  getAll: () => api('/api/vehicles'),
  check: (plate) => api(`/api/vehicles/check/${encodeURIComponent(plate)}`),
  add: (vehicle) => api('/api/vehicles', { method: 'POST', body: JSON.stringify(vehicle) }),
  update: (id, vehicle) => api(`/api/vehicles/${id}`, { method: 'PUT', body: JSON.stringify(vehicle) }),
  delete: (id) => api(`/api/vehicles/${id}`, { method: 'DELETE' })
};

export const logsAPI = {
  getAll: (limit = 100) => api(`/api/logs?limit=${limit}`),
  getStats: () => api('/api/logs/stats'),
  create: (log) => api('/api/logs', { method: 'POST', body: JSON.stringify(log) }),
  delete: (id) => api(`/api/logs/${id}`, { method: 'DELETE' })
};

export const ocrAPI = {
  scan: (plateOrData) => api('/api/ocr/scan', { method: 'POST', body: JSON.stringify(plateOrData) })
};
