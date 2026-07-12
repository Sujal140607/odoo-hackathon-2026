const STEPS = [
  { key: 'DRAFT',      label: 'Draft',      num: '1' },
  { key: 'DISPATCHED', label: 'Dispatched', num: '2' },
  { key: 'COMPLETED',  label: 'Completed',  num: '3' },
  { key: 'CANCELLED',  label: 'Cancelled',  num: '✕' },
];

const ORDER = { DRAFT: 0, DISPATCHED: 1, COMPLETED: 2, CANCELLED: 2 };

export default function TripLifecycleStepper({ currentStatus = 'DRAFT' }) {
  const activeIdx = ORDER[currentStatus] ?? 0;

  const getStepClass = (step, idx) => {
    if (currentStatus === 'CANCELLED' && step.key === 'CANCELLED') return 'step cancelled';
    if (idx < activeIdx) return 'step completed';
    if (step.key === currentStatus) return 'step active';
    return 'step';
  };

  return (
    <div style={{ borderBottom: '1px solid var(--border)' }}>
      <div style={{ padding: '12px 20px 4px', fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1 }}>
        Trip Lifecycle
      </div>
      <div className="stepper">
        {STEPS.filter(s => currentStatus === 'CANCELLED' ? s.key !== 'COMPLETED' : s.key !== 'CANCELLED').map((step, idx, arr) => (
          <div key={step.key} className={getStepClass(step, idx)} style={{ flex: 1 }}>
            {idx < arr.length - 1 && (
              <div style={{
                position: 'absolute', top: 14, left: '50%', width: '100%', height: 2,
                background: idx < activeIdx ? 'var(--status-completed-border)' : 'var(--border)',
                zIndex: 0,
              }} />
            )}
            <div className="step-dot">{step.num}</div>
            <div className="step-label">{step.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
