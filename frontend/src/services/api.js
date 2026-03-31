const API_BASE = '/api';

async function request(url, options = {}) {
  const res = await fetch(`${API_BASE}${url}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw { status: res.status, ...data };
  return data;
}

export const vehiclesApi = {
  getAll: (params = {}) => {
    const query = new URLSearchParams(
      Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v != null))
    ).toString();
    return request(`/vehicles${query ? `?${query}` : ''}`);
  },
  getById: (id) => request(`/vehicles/${id}`),
  getSummary: () => request('/vehicles/summary'),
  create: (data, token) =>
    request('/vehicles', {
      method: 'POST',
      headers: { 'x-admin-token': token },
      body: JSON.stringify(data),
    }),
};

export const bookmarksApi = {
  getAll: () => request('/bookmarks'),
  create: (vehicleId) =>
    request('/bookmarks', { method: 'POST', body: JSON.stringify({ vehicle_id: vehicleId }) }),
  remove: (id) => request(`/bookmarks/${id}`, { method: 'DELETE' }),
};

export const bookingsApi = {
  getAll: () => request('/bookings'),
  create: (data) =>
    request('/bookings', { method: 'POST', body: JSON.stringify(data) }),
};
