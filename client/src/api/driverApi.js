const BASE = 'http://localhost:5000/api/drivers';

export async function fetchDrivers(search = '', status = '') {
  const params = new URLSearchParams();
  if (search) params.append('search', search);
  if (status) params.append('status', status);
  const res = await fetch(`${BASE}?${params}`);
  if (!res.ok) throw new Error('Failed to fetch drivers');
  return res.json();
}

export async function fetchEligibleDrivers() {
  const res = await fetch(`${BASE}/eligible`);
  if (!res.ok) throw new Error('Failed to fetch eligible drivers');
  return res.json();
}

export async function createDriver(data) {
  const res = await fetch(BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function updateDriverStatus(id, status) {
  const res = await fetch(`${BASE}/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  return res.json();
}

export async function fetchTripCompletion(id) {
  const res = await fetch(`${BASE}/${id}/trip-completion`);
  if (!res.ok) throw new Error('Failed to fetch trip completion');
  return res.json();
}
