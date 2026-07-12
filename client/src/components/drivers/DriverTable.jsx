import { StatusBadge, SafetyScore } from '../shared/StatusBadge';

export default function DriverTable({ drivers, onSelectDriver, selectedDriver, loading }) {
  const fmt = (dateStr) => {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const isExpired = (dateStr) => {
    if (!dateStr) return false;
    return new Date(dateStr) < new Date();
  };

  if (loading) {
    return (
      <div className="card" style={{ overflow: 'hidden' }}>
        <table className="data-table">
          <tbody><tr className="loading-row"><td colSpan={8}>Loading drivers…</td></tr></tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="card" style={{ overflow: 'auto' }}>
      <table className="data-table">
        <thead>
          <tr>
            <th>Driver</th>
            <th>License No.</th>
            <th>Category</th>
            <th>Expiry</th>
            <th>Contact</th>
            <th>Trip Compl.</th>
            <th>Safety</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {drivers.length === 0 && (
            <tr>
              <td colSpan={8} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                No drivers found.
              </td>
            </tr>
          )}
          {drivers.map((d) => {
            const expired = isExpired(d.licenseExpiryDate);
            const isSelected = selectedDriver?.id === d.id;
            return (
              <tr
                key={d.id}
                onClick={() => onSelectDriver(isSelected ? null : d)}
                style={{
                  cursor: 'pointer',
                  outline: isSelected ? '1px solid var(--accent)' : undefined,
                  background: isSelected ? 'rgba(201,129,47,0.06)' : undefined,
                }}
              >
                <td>
                  <div style={{ fontWeight: 600 }}>{d.fullName}</div>
                </td>
                <td className="muted" style={{ fontFamily: 'monospace', fontSize: 13 }}>{d.licenseNumber}</td>
                <td>
                  <span style={{
                    background: 'rgba(201,129,47,0.1)',
                    color: 'var(--accent-light)',
                    borderRadius: 4,
                    padding: '2px 8px',
                    fontSize: 12,
                    fontWeight: 600,
                  }}>
                    {d.licenseCategory}
                  </span>
                </td>
                <td>
                  <span style={{ color: expired ? 'var(--error-text)' : 'var(--text-primary)', fontWeight: expired ? 700 : 400 }}>
                    {fmt(d.licenseExpiryDate)}
                    {expired && <span style={{ fontSize: 10, marginLeft: 5, background: 'var(--error-bg)', color: 'var(--error-text)', padding: '1px 5px', borderRadius: 3 }}>EXPIRED</span>}
                  </span>
                </td>
                <td className="muted">{d.contactNumber || '—'}</td>
                <td>
                  <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>
                    {d.completionRate !== undefined ? `${d.completionRate}%` : '—'}
                  </span>
                </td>
                <td><SafetyScore score={d.safetyScore} /></td>
                <td><StatusBadge status={d.status} /></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
