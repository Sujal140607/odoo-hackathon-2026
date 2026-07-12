import { useState, useEffect } from 'react';
import { createTrip, dispatchTrip } from '../../api/tripApi';
import { fetchEligibleDrivers } from '../../api/driverApi';
import { fetchAvailableVehicles } from '../../api/tripApi';

const EMPTY_FORM = {
  source: '',
  destination: '',
  vehicleId: '',
  driverId: '',
  cargoWeight: '',
  plannedDistance: '',
};

export default function CreateTripForm({ onDispatched }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [capacityErrors, setCapacityErrors] = useState([]);
  const [serverErrors, setServerErrors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingDropdowns, setLoadingDropdowns] = useState(true);

  // Load dropdowns on mount
  useEffect(() => {
    const loadDropdowns = async () => {
      setLoadingDropdowns(true);
      try {
        const [vRes, dRes] = await Promise.allSettled([
          fetchAvailableVehicles(),
          fetchEligibleDrivers(),
        ]);
        if (vRes.status === 'fulfilled') {
          const data = vRes.value;
          setVehicles(data.data || data || []);
        }
        if (dRes.status === 'fulfilled') {
          setDrivers(dRes.value.data || []);
        }
      } catch (err) {
        console.error('Dropdown load error', err);
      } finally {
        setLoadingDropdowns(false);
      }
    };
    loadDropdowns();
  }, []);

  // Live capacity validation
  useEffect(() => {
    setCapacityErrors([]);
    if (!form.vehicleId || !form.cargoWeight) return;
    const selectedVehicle = vehicles.find((v) => String(v.id) === String(form.vehicleId));
    if (!selectedVehicle) return;

    const cargo = Number(form.cargoWeight);
    const capacity = Number(selectedVehicle.maximumLoadCapacity);
    if (cargo > capacity) {
      const overage = (cargo - capacity).toFixed(2);
      setCapacityErrors([
        `Vehicle Capacity ${capacity} kg, Cargo Weight ${cargo} kg — Capacity exceeded by ${overage} kg → dispatch blocked`,
      ]);
    }
  }, [form.vehicleId, form.cargoWeight, vehicles]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setServerErrors([]);
  };

  const isValid = () => {
    const { source, destination, vehicleId, driverId, cargoWeight, plannedDistance } = form;
    return source && destination && vehicleId && driverId && cargoWeight && plannedDistance && capacityErrors.length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isValid()) return;

    setLoading(true);
    setServerErrors([]);

    try {
      // Step 1: Create trip as Draft
      const createRes = await createTrip({
        source: form.source,
        destination: form.destination,
        vehicleId: Number(form.vehicleId),
        driverId: Number(form.driverId),
        cargoWeight: Number(form.cargoWeight),
        plannedDistance: Number(form.plannedDistance),
      });

      if (!createRes.success) {
        setServerErrors(createRes.errors || ['Failed to create trip']);
        return;
      }

      // Step 2: Immediately dispatch
      const dispatchRes = await dispatchTrip(createRes.data.id);
      if (!dispatchRes.success) {
        setServerErrors(dispatchRes.errors || ['Failed to dispatch trip']);
        return;
      }

      // Success
      setForm(EMPTY_FORM);
      onDispatched(dispatchRes.data);
    } catch {
      setServerErrors(['Network error — is the server running?']);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setForm(EMPTY_FORM);
    setCapacityErrors([]);
    setServerErrors([]);
  };

  const selectedVehicle = vehicles.find((v) => String(v.id) === String(form.vehicleId));

  const allErrors = [...capacityErrors, ...serverErrors];

  return (
    <form onSubmit={handleSubmit} style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.7 }}>
        Create Trip
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        <div className="form-group">
          <label className="form-label">Source *</label>
          <input name="source" className="form-control" placeholder="e.g. Mumbai" value={form.source} onChange={handleChange} />
        </div>
        <div className="form-group">
          <label className="form-label">Destination *</label>
          <input name="destination" className="form-control" placeholder="e.g. Pune" value={form.destination} onChange={handleChange} />
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Vehicle (Available only) *</label>
        <select name="vehicleId" className="form-control" value={form.vehicleId} onChange={handleChange} disabled={loadingDropdowns}>
          <option value="">{loadingDropdowns ? 'Loading vehicles…' : '— Select Vehicle —'}</option>
          {vehicles.map((v) => (
            <option key={v.id} value={v.id}>
              {v.vehicleName} ({v.registrationNumber}) — {v.maximumLoadCapacity} kg
            </option>
          ))}
        </select>
        {selectedVehicle && (
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
            Max Capacity: <strong style={{ color: 'var(--accent-light)' }}>{selectedVehicle.maximumLoadCapacity} kg</strong>
            &nbsp;|&nbsp;Type: {selectedVehicle.vehicleType}
          </div>
        )}
      </div>

      <div className="form-group">
        <label className="form-label">Driver (Available + Licensed) *</label>
        <select name="driverId" className="form-control" value={form.driverId} onChange={handleChange} disabled={loadingDropdowns}>
          <option value="">{loadingDropdowns ? 'Loading drivers…' : '— Select Driver —'}</option>
          {drivers.map((d) => (
            <option key={d.id} value={d.id}>
              {d.fullName} — {d.licenseCategory} (Exp: {d.licenseExpiryDate?.slice(0, 10)})
            </option>
          ))}
        </select>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        <div className="form-group">
          <label className="form-label">Cargo Weight (kg) *</label>
          <input
            name="cargoWeight" type="number" min="0" step="0.01"
            className="form-control"
            placeholder="e.g. 5000"
            value={form.cargoWeight}
            onChange={handleChange}
            style={{ borderColor: capacityErrors.length ? 'var(--error-border)' : undefined }}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Planned Distance (km) *</label>
          <input
            name="plannedDistance" type="number" min="0" step="0.1"
            className="form-control"
            placeholder="e.g. 180"
            value={form.plannedDistance}
            onChange={handleChange}
          />
        </div>
      </div>

      {/* Inline validation error box */}
      {allErrors.length > 0 && (
        <div className="error-box">
          <strong>⚠ Dispatch Blocked</strong>
          <ul style={{ marginTop: 6 }}>
            {allErrors.map((e, i) => <li key={i}>{e}</li>)}
          </ul>
        </div>
      )}

      <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={!isValid() || loading}
          style={{ flex: 1 }}
        >
          {loading ? '⏳ Dispatching…' : '🚀 Dispatch Trip'}
        </button>
        <button type="button" className="btn btn-ghost" onClick={handleCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
