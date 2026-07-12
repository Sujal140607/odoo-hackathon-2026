import { useState, useEffect, useCallback } from 'react';
import { fetchDrivers } from '../api/driverApi';
import DriverTable from '../components/drivers/DriverTable';
import AddDriverModal from '../components/drivers/AddDriverModal';
import StatusToggle from '../components/drivers/StatusToggle';

export default function DriversPage() {
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedDriver, setSelectedDriver] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchDrivers(search);
      const raw = res.data || [];
      // Enrich with completion rate
      const enriched = await Promise.all(
        raw.map(async (d) => {
          try {
            const crRes = await fetch(`http://localhost:5000/api/drivers/${d.id}/trip-completion`);
            const crData = await crRes.json();
            return { ...d, completionRate: crData.data?.completionRate ?? 0 };
          } catch {
            return { ...d, completionRate: 0 };
          }
        })
      );
      setDrivers(enriched);
    } catch (err) {
      console.error('Failed to load drivers', err);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const t = setTimeout(load, 300); // debounce search
    return () => clearTimeout(t);
  }, [load]);

  const handleCreated = (newDriver) => {
    setDrivers((prev) => [{ ...newDriver, completionRate: 0 }, ...prev]);
  };

  const handleStatusUpdated = (updated) => {
    setDrivers((prev) => prev.map((d) => d.id === updated.id ? { ...d, ...updated } : d));
    setSelectedDriver((prev) => prev?.id === updated.id ? { ...prev, ...updated } : prev);
  };

  const expiredCount = drivers.filter((d) => new Date(d.licenseExpiryDate) < new Date()).length;
  const suspendedCount = drivers.filter((d) => d.status === 'SUSPENDED').length;
  const activeCount = drivers.filter((d) => d.status === 'AVAILABLE' || d.status === 'ON_TRIP').length;

  return (
    <div className="main-content">
      
      {/* Page Header Area */}
      <div className="page-header">
        <div className="breadcrumb">Operations <span>›</span> Fleet Management</div>
        <div className="page-title">
          <span>Driver Inventory</span>
          <div className="page-actions">
            <button className="btn btn-ghost"><span>⚙️</span> Filter</button>
            <button className="btn btn-ghost"><span>📥</span> Export</button>
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>
              ➕ Add Driver
            </button>
          </div>
        </div>
      </div>

      {/* Metrics Row (matching the Vehicle Inventory style) */}
      <div className="metrics-row">
        <div className="metric-card">
          <div className="metric-title">Total Drivers <span style={{color: 'var(--accent)'}}>👤</span></div>
          <div className="metric-value">
            {drivers.length}
            {drivers.length > 0 && <span className="metric-sub" style={{color: 'var(--status-available-text)'}}>↑ Stable</span>}
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-title">Active / On-duty <span style={{color: 'var(--status-available-text)'}}>🚛</span></div>
          <div className="metric-value">
            {activeCount}
            <span className="metric-sub">{drivers.length > 0 ? Math.round((activeCount / drivers.length) * 100) : 0}% Capacity</span>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-title">Suspended <span style={{color: 'var(--status-suspended-text)'}}>⚠️</span></div>
          <div className="metric-value">
            {suspendedCount}
            {suspendedCount > 0 && <span className="metric-sub" style={{color: 'var(--error-text)'}}>! Action Req</span>}
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-title">Expired Licenses <span style={{color: 'var(--error-text)'}}>🛑</span></div>
          <div className="metric-value">
            {expiredCount}
            {expiredCount > 0 && <span className="metric-sub" style={{color: 'var(--error-text)'}}>! Critical</span>}
          </div>
        </div>
      </div>

      {/* Table Container Card */}
      <div className="card" style={{ padding: 0 }}>
        
        {/* Table Toolbar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
          
          <div style={{ display: 'flex', gap: 16 }}>
            {/* Tabs Mockup */}
            <div style={{ display: 'flex', background: 'var(--bg-surface)', borderRadius: 6, overflow: 'hidden' }}>
              <button style={{ padding: '6px 16px', background: 'var(--sidebar-bg)', color: '#fff', border: 'none', borderRadius: 4, fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>All Drivers</button>
              <button style={{ padding: '6px 16px', background: 'transparent', color: 'var(--text-secondary)', border: 'none', fontWeight: 500, fontSize: 13, cursor: 'pointer' }}>Heavy Motor</button>
              <button style={{ padding: '6px 16px', background: 'transparent', color: 'var(--text-secondary)', border: 'none', fontWeight: 500, fontSize: 13, cursor: 'pointer' }}>Light Motor</button>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
             {/* Search inside table toolbar */}
             <div className="search-bar" style={{ minWidth: 220 }}>
              <span className="search-icon">🔍</span>
              <input
                className="form-control"
                placeholder="Search drivers..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ padding: '6px 12px 6px 32px', fontSize: 13 }}
              />
            </div>
            {/* Status toggle for selected driver */}
            {selectedDriver && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <StatusToggle driver={selectedDriver} onUpdated={handleStatusUpdated} />
              </div>
            )}
          </div>
        </div>

        {/* Business rule banner (moved inside the card, above table) */}
        {expiredCount > 0 && (
          <div style={{ padding: '0 20px' }}>
            <div className="rule-banner" style={{ marginTop: 16, marginBottom: 4 }}>
              ⚡ <strong>Rule Active:</strong> {expiredCount} driver(s) have expired licenses and are blocked from trip assignment.
            </div>
          </div>
        )}

        {/* Driver table */}
        <DriverTable
          drivers={drivers}
          loading={loading}
          onSelectDriver={setSelectedDriver}
          selectedDriver={selectedDriver}
        />
        
        {/* Table Footer */}
        <div className="table-footer">
          <div>Showing 1 to {drivers.length} of {drivers.length} entries</div>
          <div className="pagination">
            <button className="page-btn">‹</button>
            <button className="page-btn active">1</button>
            <button className="page-btn">›</button>
          </div>
        </div>
      </div>

      {/* Add Driver Modal */}
      {showModal && (
        <AddDriverModal onClose={() => setShowModal(false)} onCreated={handleCreated} />
      )}
    </div>
  );
}
