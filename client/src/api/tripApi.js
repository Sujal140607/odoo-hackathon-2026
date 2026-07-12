const TRIPS_BASE = 'http://localhost:5000/api/trips';
const VEHICLES_BASE = 'http://localhost:5000/api/trips/vehicles';

export async function fetchTrips(status = '') {
  const params = new URLSearchParams();
  if (status) params.append('status', status);
  const res = await fetch(`${TRIPS_BASE}?${params}`);
  if (!res.ok) throw new Error('Failed to fetch trips');
  return res.json();
}

export async function createTrip(data) {
  const res = await fetch(TRIPS_BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function dispatchTrip(id) {
  const res = await fetch(`${TRIPS_BASE}/${id}/dispatch`, { method: 'POST' });
  return res.json();
}

export async function completeTrip(id, data) {
  const res = await fetch(`${TRIPS_BASE}/${id}/complete`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function cancelTrip(id) {
  const res = await fetch(`${TRIPS_BASE}/${id}/cancel`, { method: 'POST' });
  return res.json();
}

// Teammate's vehicles endpoint
export async function fetchAvailableVehicles() {
  const res = await fetch(`${VEHICLES_BASE}?status=AVAILABLE`);
  if (!res.ok) throw new Error('Failed to fetch vehicles');
  return res.json();
}
