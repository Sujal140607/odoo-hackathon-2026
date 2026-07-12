import { useState } from 'react';
import TripLifecycleStepper from '../components/trips/TripLifecycleStepper';
import CreateTripForm from '../components/trips/CreateTripForm';
import LiveBoard from '../components/trips/LiveBoard';

export default function TripDispatcherPage() {
  const [currentStatus, setCurrentStatus] = useState('DRAFT');
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleDispatched = (trip) => {
    setCurrentStatus(trip.status || 'DISPATCHED');
    setRefreshTrigger((n) => n + 1);
    // Reset stepper after 3 seconds
    setTimeout(() => setCurrentStatus('DRAFT'), 3000);
  };

  return (
    <div className="main-content">
      {/* Page Header Area */}
      <div className="page-header">
        <div className="breadcrumb">Operations <span>›</span> Dispatch Management</div>
        <div className="page-title">
          <span>📦 Trip Dispatcher</span>
          <div className="page-actions">
            <button className="btn btn-ghost"><span>⚙️</span> Config</button>
            <button className="btn btn-ghost"><span>🔄</span> Sync Data</button>
          </div>
        </div>
      </div>

      <div className="dispatcher-grid" style={{ marginTop: 12 }}>
        {/* LEFT COLUMN — Stepper + Form */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
          <div className="card" style={{ overflow: 'hidden' }}>
            {/* Lifecycle stepper */}
            <TripLifecycleStepper currentStatus={currentStatus} />

            {/* Create trip form */}
            <CreateTripForm onDispatched={handleDispatched} />
          </div>
        </div>

        {/* RIGHT COLUMN — Live Board */}
        <div>
          <LiveBoard refreshTrigger={refreshTrigger} />
        </div>
      </div>
    </div>
  );
}
