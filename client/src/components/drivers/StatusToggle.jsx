import { useState } from 'react';
import { updateDriverStatus } from '../../api/driverApi';

const STATUSES = [
  { value: 'AVAILABLE', label: '✅ Available', cls: 'active-available' },
  { value: 'ON_TRIP',   label: '🚛 On Trip',   cls: 'active-ontrip' },
  { value: 'OFF_DUTY',  label: '💤 Off Duty',  cls: 'active-offduty' },
  { value: 'SUSPENDED', label: '⛔ Suspended', cls: 'active-suspended' },
];

export default function StatusToggle({ driver, onUpdated }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!driver) {
    return (
      <div style={{
        padding: '14px 16px',
        background: 'var(--bg-input)',
        borderRadius: 'var(--radius-sm)',
        color: 'var(--text-muted)',
        fontSize: 13,
        border: '1px dashed var(--border)',
        textAlign: 'center',
      }}>
        👆 Click a row to select a driver, then change status here
      </div>
    );
  }

  const handleStatus = async (newStatus) => {
    if (newStatus === driver.status || loading) return;
    setLoading(true);
    setError('');
    try {
      const res = await updateDriverStatus(driver.id, newStatus);
      if (res.success) {
        onUpdated(res.data);
      } else {
        setError(res.errors?.[0] || 'Failed to update status');
      }
    } catch {
      setError('Network error — is the server running?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
      <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
        Status: <strong style={{ color: 'var(--text-primary)' }}>{driver.fullName}</strong>
      </div>
      <div className="status-toggle">
        {STATUSES.map(({ value, label, cls }) => (
          <button
            key={value}
            className={`toggle-btn ${driver.status === value ? cls : ''}`}
            onClick={() => handleStatus(value)}
            disabled={loading}
          >
            {label}
          </button>
        ))}
      </div>
      {error && <div className="error-box" style={{ padding: '4px 8px', fontSize: 11 }}>{error}</div>}
    </div>
  );
}
