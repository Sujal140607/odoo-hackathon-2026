import { useState, useEffect, useCallback } from 'react';
import { fetchTrips } from '../../api/tripApi';
import TripCard from './TripCard';

const POLL_INTERVAL = 10000; // 10 seconds

export default function LiveBoard({ refreshTrigger }) {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState(null);
  const [filterStatus, setFilterStatus] = useState('');

  const load = useCallback(async () => {
    try {
      const res = await fetchTrips(filterStatus);
      setTrips(res.data || []);
      setLastRefresh(new Date());
    } catch (err) {
      console.error('LiveBoard fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [filterStatus]);

  // Initial load + polling
  useEffect(() => {
    setLoading(true);
    load();
    const interval = setInterval(load, POLL_INTERVAL);
    return () => clearInterval(interval);
  }, [load]);

  // External refresh trigger (new trip dispatched)
  useEffect(() => {
    if (refreshTrigger > 0) load();
  }, [refreshTrigger, load]);

  const handleUpdated = (updatedTrip) => {
    setTrips((prev) => prev.map((t) => (t.id === updatedTrip.id ? updatedTrip : t)));
  };

  const fmtTime = (d) => d ? d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '—';

  const STATUS_FILTERS = ['', 'DRAFT', 'DISPATCHED', 'COMPLETED', 'CANCELLED'];
  const DISPLAY_FILTERS = {
    '': 'All',
    'DRAFT': 'Draft',
    'DISPATCHED': 'Dispatched',
    'COMPLETED': 'Completed',
    'CANCELLED': 'Cancelled'
  };

  return (
    <div className="card" style={{ overflow: 'hidden' }}>
      {/* Header */}
      <div style={{
        padding: '16px 20px',
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 10,
      }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 15, display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{
              width: 8, height: 8, borderRadius: '50%',
              background: 'var(--status-available-text)',
              display: 'inline-block',
              animation: 'pulse 1.5s infinite',
            }} />
            Live Board
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
            {lastRefresh ? `Updated: ${fmtTime(lastRefresh)}` : 'Loading…'}
            &nbsp;·&nbsp; auto-refreshes every 10s
          </div>
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {STATUS_FILTERS.map((s) => (
            <button
              key={s || 'all'}
              onClick={() => setFilterStatus(s)}
              style={{
                padding: '4px 10px',
                borderRadius: 99,
                fontSize: 12,
                fontWeight: 600,
                border: '1px solid var(--border)',
                background: filterStatus === s ? 'var(--accent-muted)' : 'transparent',
                color: filterStatus === s ? 'var(--accent-light)' : 'var(--text-muted)',
                cursor: 'pointer',
                transition: 'all 0.15s',
              }}
            >
              {DISPLAY_FILTERS[s]}
            </button>
          ))}
          <button
            onClick={load}
            style={{
              padding: '4px 10px',
              borderRadius: 99,
              fontSize: 12,
              fontWeight: 600,
              border: '1px solid var(--border)',
              background: 'transparent',
              color: 'var(--text-muted)',
              cursor: 'pointer',
            }}
          >
            ↻ Refresh
          </button>
        </div>
      </div>

      {/* Footer note */}
      <div style={{
        padding: '8px 20px',
        fontSize: 11,
        color: 'var(--accent)',
        background: 'rgba(201,129,47,0.06)',
        borderBottom: '1px solid var(--border)',
      }}>
        ℹ On Complete: odometer → fuel log → vehicle/driver Available
      </div>

      {/* Trip list */}
      <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12, maxHeight: 600, overflowY: 'auto' }}>
        {loading && (
          <div className="empty-state"><span className="pulse">⏳</span><p>Loading trips…</p></div>
        )}
        {!loading && trips.length === 0 && (
          <div className="empty-state">
            <span className="empty-icon">📭</span>
            <p>No trips found{filterStatus ? ` with status "${DISPLAY_FILTERS[filterStatus]}"` : ''}.</p>
          </div>
        )}
        {!loading && trips.map((trip) => (
          <TripCard key={trip.id} trip={trip} onUpdated={handleUpdated} />
        ))}
      </div>
    </div>
  );
}
