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
          <h1 className="text-2xl font-bold tracking-tight text-zinc-950 flex items-center gap-2">
            <ShieldIcon className="text-primary" size={26} />
            Safety & Compliance
          </h1>
          <p className="text-zinc-500 text-sm mt-0.5">Enforce driver certifications, evaluate safety scores, and address warnings.</p>
        </div>
        <button
          onClick={fetchSafetyData}
          className="p-2.5 bg-white border border-zinc-200 hover:bg-zinc-50 text-zinc-650 hover:text-zinc-950 rounded-lg transition-colors shadow-sm"
          title="Refresh Data"
        >
          <RefreshCw size={16} />
        </button>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-zinc-200 p-5 rounded-xl flex items-center justify-between shadow-sm">
          <div>
            <div className="text-zinc-400 text-xs font-bold uppercase tracking-wider">License Expiry Alerts</div>
            <div className="text-2xl font-bold text-amber-600 mt-1">{summary.expiringSoonCount}</div>
            <div className="text-xs text-zinc-500 mt-0.5">Expiring in &lt; 30 days</div>
          </div>
          <div className="p-3 bg-amber-50 rounded-lg text-amber-650 border border-amber-100">
            <AlertTriangle size={22} />
          </div>
        </div>

        <div className="bg-white border border-zinc-200 p-5 rounded-xl flex items-center justify-between shadow-sm">
          <div>
            <div className="text-zinc-400 text-xs font-bold uppercase tracking-wider">Suspended Drivers</div>
            <div className="text-2xl font-bold text-rose-600 mt-1">{summary.suspendedCount}</div>
            <div className="text-xs text-zinc-500 mt-0.5">Currently suspended</div>
          </div>
          <div className="p-3 bg-rose-50 rounded-lg text-rose-600 border border-rose-100">
            <Ban size={22} />
          </div>
        </div>

        <div className="bg-white border border-zinc-200 p-5 rounded-xl flex items-center justify-between shadow-sm">
          <div>
            <div className="text-zinc-400 text-xs font-bold uppercase tracking-wider">Fleet Safety Average</div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">{parseFloat(summary.averageSafetyScore).toFixed(1)}%</div>
            <div className="text-xs text-zinc-500 mt-0.5">Target is &gt; 85%</div>
          </div>
          <div className="p-3 bg-emerald-50 rounded-lg text-emerald-600 border border-emerald-100">
            <Star size={22} />
          </div>
        </div>

        <div className="bg-white border border-zinc-200 p-5 rounded-xl flex items-center justify-between shadow-sm">
          <div>
            <div className="text-zinc-400 text-xs font-bold uppercase tracking-wider">High Risk Drivers</div>
            <div className="text-2xl font-bold text-rose-700 mt-1">{summary.lowScoreCount}</div>
            <div className="text-xs text-zinc-500 mt-0.5">Safety score &lt; 75%</div>
          </div>
          <div className="p-3 bg-rose-50 rounded-lg text-rose-700 border border-rose-100">
            <AlertCircle size={22} />
          </div>
        </div>
      </div>

      {/* Critical Expiry Alerts */}
      <div className="bg-white border border-zinc-200 rounded-xl p-5 shadow-sm">
        <h2 className="text-lg font-bold text-zinc-950 mb-4 flex items-center gap-2">
          <ShieldAlert className="text-amber-500" size={20} />
          License Expiry Warnings
        </h2>
        
        {expiringDrivers.length === 0 ? (
          <div className="text-zinc-400 text-sm py-4">All driver licenses are fully valid and certified.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {expiringDrivers.map(d => {
              const days = d.daysRemaining;
              const isExpired = d.isExpired;
              return (
                <div 
                  key={d.id} 
                  className={`p-4 rounded-xl border flex justify-between items-center ${
                    isExpired 
                      ? 'bg-rose-50 border-rose-200 text-rose-800' 
                      : 'bg-amber-50 border-amber-200 text-amber-800'
                  }`}
                >
                  <div>
                    <div className="font-bold text-zinc-900 text-base">{d.fullName}</div>
                    <div className="text-xs opacity-75 mt-0.5 font-mono">License: {d.licenseNumber}</div>
                    <div className="text-xs font-bold mt-2">
                      {isExpired 
                        ? 'EXPIRED CERTIFICATE' 
                        : `License expiring in ${days} days`}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    {d.status !== 'SUSPENDED' && (
                      <button
                        onClick={() => handleUpdateStatus(d.id, 'SUSPENDED')}
                        className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded text-xs font-bold transition-all shadow-sm shadow-rose-600/10"
                      >
                        Suspend Driver
                      </button>
                    )}
                    <span className="text-xs opacity-60">Exp: {new Date(d.licenseExpiryDate).toLocaleDateString()}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Suspended Table */}
        <div className="bg-white border border-zinc-200 rounded-xl p-5 shadow-sm">
          <h2 className="text-lg font-bold text-zinc-950 mb-4 flex items-center gap-2">
            <Ban className="text-rose-500" size={18} />
            Suspended Profiles
          </h2>
          {suspendedDrivers.length === 0 ? (
            <div className="text-zinc-400 text-sm py-4">No drivers are currently suspended.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-zinc-200 text-zinc-500 font-bold">
                    <th className="py-2.5">Driver</th>
                    <th className="py-2.5">Score</th>
                    <th className="py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-150">
                  {suspendedDrivers.map(d => (
                    <tr key={d.id}>
                      <td className="py-3 font-semibold text-zinc-900">{d.fullName}</td>
                      <td className="py-3 text-zinc-700">{d.safetyScore}%</td>
                      <td className="py-3 text-right">
                        <button
                          onClick={() => handleUpdateStatus(d.id, 'AVAILABLE')}
                          className="px-2.5 py-1 bg-zinc-50 border border-zinc-200 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200 text-zinc-700 rounded text-xs font-bold transition-colors"
                        >
                          Reinstate
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* High Risk Table */}
        <div className="bg-white border border-zinc-200 rounded-xl p-5 shadow-sm">
          <h2 className="text-lg font-bold text-zinc-950 mb-4 flex items-center gap-2">
            <AlertCircle className="text-rose-500" size={18} />
            Risk Monitor (Score &lt; 75%)
          </h2>
          {riskDrivers.length === 0 ? (
            <div className="text-zinc-400 text-sm py-4">No high-risk drivers detected in the fleet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-zinc-200 text-zinc-500 font-bold">
                    <th className="py-2.5">Driver</th>
                    <th className="py-2.5">Safety Score</th>
                    <th className="py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-150">
                  {riskDrivers.map(d => (
                    <tr key={d.id}>
                      <td className="py-3 font-semibold text-zinc-900">{d.fullName}</td>
                      <td className="py-3 text-rose-600 font-bold">{d.safetyScore}%</td>
                      <td className="py-3 text-right">
                        {d.status !== 'SUSPENDED' ? (
                          <button
                            onClick={() => handleUpdateStatus(d.id, 'SUSPENDED')}
                            className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded text-xs font-bold border border-rose-250 transition-colors"
                          >
                            Suspend
                          </button>
                        ) : (
                          <span className="text-rose-600 text-xs uppercase font-bold">Suspended</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SafetyDashboard;
