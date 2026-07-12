import React, { useState, useEffect } from 'react';
import { ShieldAlert, AlertTriangle, AlertCircle, RefreshCw, Star, Ban, ShieldAlert as ShieldIcon } from 'lucide-react';

const API_BASE = 'http://localhost:5000/api';

const SafetyDashboard = ({ onError, onSuccess }) => {
  const [summary, setSummary] = useState({
    expiringSoonCount: 0,
    suspendedCount: 0,
    averageSafetyScore: 100,
    lowScoreCount: 0
  });
  const [expiringDrivers, setExpiringDrivers] = useState([]);
  const [suspendedDrivers, setSuspendedDrivers] = useState([]);
  const [riskDrivers, setRiskDrivers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSafetyData = async () => {
    try {
      setLoading(true);
      const [sumRes, expRes, suspRes, riskRes] = await Promise.all([
        fetch(`${API_BASE}/safety/summary`),
        fetch(`${API_BASE}/safety/expiring`),
        fetch(`${API_BASE}/safety/suspended`),
        fetch(`${API_BASE}/safety/risk-alerts`)
      ]);

      if (!sumRes.ok || !expRes.ok || !suspRes.ok || !riskRes.ok) {
        throw new Error('Failed to load safety datasets');
      }

      setSummary(await sumRes.json());
      setExpiringDrivers(await expRes.json());
      setSuspendedDrivers(await suspRes.json());
      setRiskDrivers(await riskRes.json());
    } catch (err) {
      onError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSafetyData();
  }, []);

  const handleUpdateStatus = async (driverId, newStatus) => {
    try {
      const res = await fetch(`${API_BASE}/drivers/${driverId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update driver status');
      onSuccess(`Driver status updated to ${newStatus}`);
      fetchSafetyData();
    } catch (err) {
      onError(err.message);
    }
  };

  if (loading) {
    return <div className="py-20 text-center text-zinc-500">Loading safety records...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] flex items-center gap-2">
            <ShieldIcon className="text-[var(--accent)]" size={26} />
            Safety & Compliance
          </h1>
          <p className="text-[var(--text-secondary)] text-sm mt-0.5 font-medium">Enforce driver certifications, evaluate safety scores, and address warnings.</p>
        </div>
        <button
          onClick={fetchSafetyData}
          className="p-2.5 bg-[var(--bg-surface)] border border-[var(--border)] hover:bg-[var(--bg-card-hover)] text-[var(--text-primary)] rounded-lg transition-colors shadow-sm cursor-pointer"
          title="Refresh Data"
        >
          <RefreshCw size={16} />
        </button>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[var(--bg-surface)] border border-[var(--border)] p-5 rounded-xl flex items-center justify-between shadow-sm">
          <div>
            <div className="text-zinc-500 text-xs font-bold uppercase tracking-wider">License Expiry Alerts</div>
            <div className="text-2xl font-black text-amber-500 mt-1">{summary.expiringSoonCount}</div>
            <div className="text-xs text-[var(--text-secondary)] mt-0.5">Expiring in &lt; 30 days</div>
          </div>
          <div className="p-3 bg-amber-500/10 text-amber-500 rounded-lg border border-amber-500/20">
            <AlertTriangle size={22} />
          </div>
        </div>

        <div className="bg-[var(--bg-surface)] border border-[var(--border)] p-5 rounded-xl flex items-center justify-between shadow-sm">
          <div>
            <div className="text-zinc-500 text-xs font-bold uppercase tracking-wider">Active Suspensions</div>
            <div className="text-2xl font-black text-rose-500 mt-1">{summary.suspendedCount}</div>
            <div className="text-xs text-[var(--text-secondary)] mt-0.5">Drivers suspended</div>
          </div>
          <div className="p-3 bg-rose-500/10 text-rose-500 rounded-lg border border-rose-500/20">
            <Ban size={22} />
          </div>
        </div>

        <div className="bg-[var(--bg-surface)] border border-[var(--border)] p-5 rounded-xl flex items-center justify-between shadow-sm">
          <div>
            <div className="text-zinc-500 text-xs font-bold uppercase tracking-wider">Safety Average</div>
            <div className="text-2xl font-black text-emerald-500 mt-1">{summary.averageSafetyScore.toFixed(1)}%</div>
            <div className="text-xs text-[var(--text-secondary)] mt-0.5">Fleet-wide average</div>
          </div>
          <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-lg border border-emerald-500/20">
            <Star size={22} />
          </div>
        </div>

        <div className="bg-[var(--bg-surface)] border border-[var(--border)] p-5 rounded-xl flex items-center justify-between shadow-sm">
          <div>
            <div className="text-zinc-500 text-xs font-bold uppercase tracking-wider">High Risk Drivers</div>
            <div className="text-2xl font-black text-rose-500 mt-1">{summary.lowScoreCount}</div>
            <div className="text-xs text-[var(--text-secondary)] mt-0.5">Safety score &lt; 75%</div>
          </div>
          <div className="p-3 bg-rose-500/10 text-rose-500 rounded-lg border border-rose-500/20">
            <ShieldAlert size={22} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Expiring Licenses */}
        <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-xl shadow-sm overflow-hidden">
          <div className="p-5 border-b border-[var(--border)] bg-[var(--bg-card-hover)]/30">
            <h2 className="text-base font-bold text-[var(--text-primary)]">License Expiry Alerts</h2>
            <p className="text-[var(--text-secondary)] text-xs mt-0.5">Licenses expiring soon or already expired.</p>
          </div>
          {expiringDrivers.length === 0 ? (
            <div className="py-10 text-center text-zinc-500 text-sm">All driver licenses are fully valid.</div>
          ) : (
            <div className="divide-y divide-[var(--border)]">
              {expiringDrivers.map((driver) => {
                const isExpired = new Date(driver.licenseExpiryDate) < new Date();
                return (
                  <div key={driver.id} className="p-4 flex justify-between items-center hover:bg-[var(--bg-card-hover)]/10 transition-colors">
                    <div>
                      <div className="font-semibold text-[var(--text-primary)]">{driver.fullName}</div>
                      <div className="text-zinc-500 text-xs mt-0.5 font-mono">License: {driver.licenseNumber}</div>
                    </div>
                    <div className="text-right">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-bold border ${
                        isExpired 
                          ? 'bg-rose-500/10 text-rose-500 border-rose-500/20' 
                          : 'bg-amber-500/10 text-amber-500 border-amber-500/20'
                      }`}>
                        {isExpired ? 'Expired' : 'Expires Soon'}
                      </span>
                      <div className="text-xs text-[var(--text-secondary)] mt-1.5 font-mono">
                        {new Date(driver.licenseExpiryDate).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* High Risk Monitors */}
        <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-xl shadow-sm overflow-hidden">
          <div className="p-5 border-b border-[var(--border)] bg-[var(--bg-card-hover)]/30">
            <h2 className="text-base font-bold text-[var(--text-primary)]">Compliance & Risk Monitor</h2>
            <p className="text-[var(--text-secondary)] text-xs mt-0.5">Drivers with scores below safety threshold (&lt; 75%).</p>
          </div>
          {riskDrivers.length === 0 ? (
            <div className="py-10 text-center text-zinc-500 text-sm">No safety score warnings active.</div>
          ) : (
            <div className="divide-y divide-[var(--border)]">
              {riskDrivers.map((driver) => (
                <div key={driver.id} className="p-4 flex justify-between items-center hover:bg-[var(--bg-card-hover)]/10 transition-colors">
                  <div>
                    <div className="font-semibold text-[var(--text-primary)]">{driver.fullName}</div>
                    <div className="text-xs text-rose-500 flex items-center gap-1 mt-0.5 font-medium">
                      <AlertCircle size={12} />
                      Critical Safety Risk
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-rose-500 bg-rose-500/10 border border-rose-500/20 px-2.5 py-1 rounded-lg text-xs font-bold">
                      {driver.safetyScore}%
                    </span>
                    {driver.status === 'SUSPENDED' ? (
                      <button
                        onClick={() => handleUpdateStatus(driver.id, 'AVAILABLE')}
                        className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-black text-xs font-bold rounded transition-colors cursor-pointer"
                      >
                        Reinstate
                      </button>
                    ) : (
                      <button
                        onClick={() => handleUpdateStatus(driver.id, 'SUSPENDED')}
                        className="px-3 py-1.5 bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold rounded transition-colors cursor-pointer"
                      >
                        Suspend
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Suspended Drivers Directory */}
      <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-xl shadow-sm overflow-hidden">
        <div className="p-5 border-b border-[var(--border)] bg-[var(--bg-card-hover)]/30">
          <h2 className="text-base font-bold text-[var(--text-primary)]">Suspension Audit Log</h2>
          <p className="text-[var(--text-secondary)] text-xs mt-0.5 font-medium">Drivers currently barred from dispatch operations.</p>
        </div>
        {suspendedDrivers.length === 0 ? (
          <div className="py-10 text-center text-zinc-500 text-sm">No drivers are currently suspended.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] text-zinc-400 text-xs font-bold uppercase tracking-wider bg-[var(--bg-card-hover)]/20">
                  <th className="py-3 px-5">Driver Name</th>
                  <th className="py-3 px-5">Contact Details</th>
                  <th className="py-3 px-5">License Details</th>
                  <th className="py-3 px-5">Safety Rating</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {suspendedDrivers.map((driver) => (
                  <tr key={driver.id} className="hover:bg-[var(--bg-card-hover)]/5 transition-colors">
                    <td className="py-3.5 px-5 font-semibold text-[var(--text-primary)]">{driver.fullName}</td>
                    <td className="py-3.5 px-5 text-[var(--text-secondary)]">{driver.contactNumber}</td>
                    <td className="py-3.5 px-5 text-[var(--text-secondary)] font-mono">{driver.licenseNumber}</td>
                    <td className="py-3.5 px-5">
                      <span className="text-rose-500 bg-rose-500/10 border border-rose-500/20 px-2 py-0.5 rounded text-xs font-bold">
                        {driver.safetyScore}%
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <button
                        onClick={() => handleUpdateStatus(driver.id, 'AVAILABLE')}
                        className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-black text-xs font-bold rounded transition-all cursor-pointer"
                      >
                        Reinstate Profile
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default SafetyDashboard;
