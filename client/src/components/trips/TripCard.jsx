import { StatusBadge } from '../shared/StatusBadge';
import { completeTrip, cancelTrip } from '../../api/tripApi';
import { useState } from 'react';

const STATUS_NOTE = {
  DRAFT:      'Awaiting dispatch',
  DISPATCHED: (t) => 'En route', // Removed ETA calculation for simplicity in Prisma schema
  COMPLETED:  'Delivered ✓',
  CANCELLED:  'Trip cancelled',
};

export default function TripCard({ trip, onUpdated }) {
  const [completing, setCompleting] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [showComplete, setShowComplete] = useState(false);
  const [completeData, setCompleteData] = useState({ actualDistance: '', fuelLiters: '', fuelCost: '' });

  const note = typeof STATUS_NOTE[trip.status] === 'function'
    ? STATUS_NOTE[trip.status](trip)
    : STATUS_NOTE[trip.status] || '';

  const handleCancel = async () => {
    if (!window.confirm(`Cancel Trip #${trip.tripNumber}?`)) return;
    setCancelling(true);
    try {
      const res = await cancelTrip(trip.id);
      if (res.success) onUpdated(res.data);
    } finally {
      setCancelling(false);
    }
  };

  const handleComplete = async (e) => {
    e.preventDefault();
    setCompleting(true);
    try {
      const res = await completeTrip(trip.id, {
        actualDistance: Number(completeData.actualDistance),
        fuelLiters: Number(completeData.fuelLiters),
        fuelCost: Number(completeData.fuelCost),
      });
      if (res.success) {
        setShowComplete(false);
        onUpdated(res.data);
      }
    } finally {
      setCompleting(false);
    }
  };

  const fmt = (d) => d ? new Date(d).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' }) : '—';

  const statusColors = {
    DRAFT: 'var(--status-draft-border)',
    DISPATCHED: 'var(--status-dispatched-border)',
    COMPLETED: 'var(--status-completed-border)',
    CANCELLED: 'var(--error-border)',
  };

  const cardStyle = {
    borderLeft: `5px solid ${statusColors[trip.status] || 'var(--border)'}`,
    opacity: trip.status === 'CANCELLED' ? 0.7 : 1,
    transition: 'all 0.2s ease',
  };

  return (
    <div className="trip-card" style={cardStyle}>
      <div className="trip-card-header">
        <div className="trip-id">Trip {trip.tripNumber} &nbsp;·&nbsp; {fmt(trip.createdAt)}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <StatusBadge status={trip.status} />
          <span className="trip-status-note">{note}</span>
        </div>
      </div>

      <div className="trip-route">
        {trip.source} <span>→</span> {trip.destination}
      </div>

      <div className="trip-meta">
        <span>🚛 {trip.vehicle?.vehicleName || `Vehicle #${trip.vehicleId}`}</span>
        <span>🧑‍✈️ {trip.driver?.fullName || `Driver #${trip.driverId}`}</span>
        <span>📦 {trip.cargoWeight} kg</span>
        <span>📍 {trip.plannedDistance} km</span>
        {trip.startTime && trip.status !== 'DRAFT' && <span>🚀 {fmt(trip.startTime)}</span>}
        {trip.endTime && <span>✅ {fmt(trip.endTime)}</span>}
      </div>

      {/* Action buttons for Dispatched trips */}
      {trip.status === 'DISPATCHED' && !showComplete && (
        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          <button className="btn btn-sm btn-primary" onClick={() => setShowComplete(true)}>
            ✅ Complete
          </button>
          <button className="btn btn-sm btn-danger" onClick={handleCancel} disabled={cancelling}>
            {cancelling ? '…' : '✕ Cancel'}
          </button>
        </div>
      )}

      {/* Inline complete form */}
      {showComplete && (
        <form onSubmit={handleComplete} style={{
          marginTop: 12,
          padding: 12,
          background: 'var(--bg-input)',
          borderRadius: 'var(--radius-sm)',
          border: '1px solid var(--border)',
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
        }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)' }}>Complete Trip — Enter Actuals</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
            <div className="form-group">
              <label className="form-label">Actual Dist. (km)</label>
              <input type="number" min="0" step="0.1" className="form-control" required
                value={completeData.actualDistance}
                onChange={(e) => setCompleteData(p => ({ ...p, actualDistance: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Fuel (L)</label>
              <input type="number" min="0" step="0.1" className="form-control"
                value={completeData.fuelLiters}
                onChange={(e) => setCompleteData(p => ({ ...p, fuelLiters: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Fuel Cost (₹)</label>
              <input type="number" min="0" step="1" className="form-control"
                value={completeData.fuelCost}
                onChange={(e) => setCompleteData(p => ({ ...p, fuelCost: e.target.value }))} />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="submit" className="btn btn-sm btn-primary" disabled={completing}>
              {completing ? '…' : 'Confirm Complete'}
            </button>
            <button type="button" className="btn btn-sm btn-ghost" onClick={() => setShowComplete(false)}>
              Back
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
