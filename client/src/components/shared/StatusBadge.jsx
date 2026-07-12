/**
 * StatusBadge — reusable badge component for both driver and trip statuses.
 */
export function StatusBadge({ status }) {
  const map = {
    AVAILABLE:  'badge-available',
    COMPLETED:  'badge-completed',
    ON_TRIP:  'badge-ontrip',
    DISPATCHED: 'badge-dispatched',
    OFF_DUTY: 'badge-offduty',
    DRAFT:      'badge-draft',
    SUSPENDED:  'badge-suspended',
    CANCELLED:  'badge-cancelled',
  };
  
  const displayMap = {
    AVAILABLE: 'Available',
    COMPLETED: 'Completed',
    ON_TRIP: 'On Trip',
    DISPATCHED: 'Dispatched',
    OFF_DUTY: 'Off Duty',
    DRAFT: 'Draft',
    SUSPENDED: 'Suspended',
    CANCELLED: 'Cancelled',
  };
  
  const cls = map[status] || 'badge-draft';
  const displayStatus = displayMap[status] || status;
  return <span className={`badge ${cls}`}>{displayStatus}</span>;
}

/**
 * SafetyScore — colored score display.
 */
export function SafetyScore({ score }) {
  const n = Number(score);
  const color = n >= 90 ? 'var(--safety-high)' : n >= 70 ? 'var(--safety-mid)' : 'var(--safety-low)';
  return (
    <span className="safety-score" style={{ color }}>
      <span className="safety-dot" style={{ background: color }} />
      {n.toFixed(1)}
    </span>
  );
}
