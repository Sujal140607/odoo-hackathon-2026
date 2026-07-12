import React, { useState, useEffect } from 'react';
import { Download, RefreshCw, TrendingUp, Fuel } from 'lucide-react';

const API_BASE = 'http://localhost:5000/api';

const AnalyticsDashboard = ({ onError, onSuccess }) => {
  const [kpis, setKpis] = useState({
    activeVehicles: 0,
    availableVehicles: 0,
    maintenanceVehicles: 0,
    totalVehicles: 0,
    activeTrips: 0,
    pendingTrips: 0,
    completedTrips: 0,
    driversOnDuty: 0,
    fleetUtilization: 0
  });

  const [vehiclesData, setVehiclesData] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [kpiRes, vehRes] = await Promise.all([
        fetch(`${API_BASE}/analytics/kpis`),
        fetch(`${API_BASE}/analytics/vehicles`)
      ]);

      if (!kpiRes.ok || !vehRes.ok) {
        throw new Error('Failed to retrieve analytics datasets');
      }

      setKpis(await kpiRes.json());
      setVehiclesData(await vehRes.json());
    } catch (err) {
      onError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleExportCSV = () => {
    window.open(`${API_BASE}/analytics/export-csv`, '_blank');
    onSuccess('CSV fleet report downloaded');
  };

  if (loading) {
    return <div className="py-20 text-center text-zinc-500">Generating analytics metrics...</div>;
  }

  // Find max value for chart scaling
  const maxCostOrRevenue = Math.max(
    ...vehiclesData.map(v => Math.max(v.totalOperationalCost, v.revenue, 1000)),
    10000
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-950 flex items-center gap-2">
            <TrendingUp className="text-primary" size={26} />
            Analytics & ROI Reports
          </h1>
          <p className="text-zinc-500 text-sm mt-0.5">Real-time operational efficiency metrics and vehicle return on investment.</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={fetchData}
            className="p-2.5 bg-white border border-zinc-200 hover:bg-zinc-50 text-zinc-600 hover:text-zinc-900 rounded-lg transition-colors shadow-sm"
            title="Refresh Data"
          >
            <RefreshCw size={16} />
          </button>
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 px-4 py-2.5 bg-primary hover:bg-primary-light text-white font-bold rounded-lg text-sm transition-all shadow-md shadow-primary/10"
          >
            <Download size={16} />
            Export Fleet CSV
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-zinc-200 p-5 rounded-xl shadow-sm">
          <div className="text-zinc-400 text-xs font-bold uppercase tracking-wider">Fleet Utilization</div>
          <div className="text-2xl font-black text-zinc-900 mt-1">{kpis.fleetUtilization}%</div>
          <div className="text-xs text-zinc-500 mt-1.5 flex items-center gap-1.5 font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            {kpis.activeVehicles} of {kpis.totalVehicles} on trips
          </div>
        </div>

        <div className="bg-white border border-zinc-200 p-5 rounded-xl shadow-sm">
          <div className="text-zinc-400 text-xs font-bold uppercase tracking-wider">Active Dispatches</div>
          <div className="text-2xl font-black text-zinc-900 mt-1">{kpis.activeTrips}</div>
          <div className="text-xs text-zinc-500 mt-1.5 flex items-center gap-1.5 font-medium">
            <span className="w-2 h-2 rounded-full bg-primary-light"></span>
            {kpis.pendingTrips} drafts pending dispatch
          </div>
        </div>

        <div className="bg-white border border-zinc-200 p-5 rounded-xl shadow-sm">
          <div className="text-zinc-400 text-xs font-bold uppercase tracking-wider">In Maintenance</div>
          <div className="text-2xl font-black text-zinc-900 mt-1">{kpis.maintenanceVehicles}</div>
          <div className="text-xs text-zinc-500 mt-1.5 flex items-center gap-1.5 font-medium">
            <span className="w-2 h-2 rounded-full bg-amber-500"></span>
            Vehicles out of service
          </div>
        </div>

        <div className="bg-white border border-zinc-200 p-5 rounded-xl shadow-sm">
          <div className="text-zinc-400 text-xs font-bold uppercase tracking-wider">Drivers on Duty</div>
          <div className="text-2xl font-black text-zinc-900 mt-1">{kpis.driversOnDuty}</div>
          <div className="text-xs text-zinc-500 mt-1.5 flex items-center gap-1.5 font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            Ready or on delivery
          </div>
        </div>
      </div>

      {/* SVG Charts section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Cost vs Revenue SVG Bar Chart */}
        <div className="bg-white border border-zinc-200 rounded-xl p-5 lg:col-span-2 shadow-sm">
          <h2 className="text-base font-bold text-zinc-900 mb-4">Operational Costs vs Estimated Revenue ($)</h2>
          {vehiclesData.length === 0 ? (
            <div className="h-60 flex items-center justify-center text-zinc-400 text-sm">No vehicle cost records found.</div>
          ) : (
            <div className="relative">
              {/* Custom SVG Bar Chart */}
              <svg className="w-full h-64 bg-zinc-50/50 rounded-xl p-4 border border-zinc-150" viewBox="0 0 500 240">
                {/* Horizontal Gridlines */}
                {[0, 0.25, 0.5, 0.75, 1].map((ratio, index) => {
                  const y = 20 + ratio * 160;
                  const label = Math.round(maxCostOrRevenue * (1 - ratio));
                  return (
                    <g key={index}>
                      <line x1="55" y1={y} x2="480" y2={y} stroke="#e4e4e7" strokeDasharray="4 4" />
                      <text x="10" y={y + 4} fill="#71717a" className="text-[10px] font-semibold font-mono text-right">{label}</text>
                    </g>
                  );
                })}

                {/* Bars rendering */}
                {vehiclesData.slice(0, 5).map((veh, i) => {
                  const gap = 80;
                  const startX = 65 + i * gap;
                  
                  // Height scale based on maxCostOrRevenue
                  const opCostHeight = (veh.totalOperationalCost / maxCostOrRevenue) * 160;
                  const revHeight = (veh.revenue / maxCostOrRevenue) * 160;

                  const opCostY = 180 - opCostHeight;
                  const revY = 180 - revHeight;

                  return (
                    <g key={veh.id} className="group">
                      {/* Operational Cost Bar (Red/Orange) */}
                      <rect 
                        x={startX} 
                        y={opCostY} 
                        width="18" 
                        height={Math.max(opCostHeight, 2)} 
                        fill="#f43f5e" 
                        rx="2"
                        className="transition-all hover:opacity-85 cursor-pointer"
                      />
                      {/* Revenue Bar (Teal Accent) */}
                      <rect 
                        x={startX + 22} 
                        y={revY} 
                        width="18" 
                        height={Math.max(revHeight, 2)} 
                        fill="#017e84" 
                        rx="2"
                        className="transition-all hover:opacity-85 cursor-pointer"
                      />
                      {/* Label */}
                      <text 
                        x={startX + 20} 
                        y="200" 
                        fill="#71717a" 
                        className="text-[9px] font-bold font-mono" 
                        textAnchor="middle"
                      >
                        {veh.registrationNumber.slice(0, 8)}
                      </text>
                    </g>
                  );
                })}

                {/* Chart Legends */}
                <g transform="translate(100, 220)">
                  <rect x="0" y="0" width="10" height="10" fill="#f43f5e" rx="2" />
                  <text x="15" y="9" fill="#27272a" className="text-[10px] font-bold">Operational Cost</text>

                  <rect x="150" y="0" width="10" height="10" fill="#017e84" rx="2" />
                  <text x="165" y="9" fill="#27272a" className="text-[10px] font-bold">Est. Revenue</text>
                </g>
              </svg>
            </div>
          )}
        </div>

        {/* Utilization Gauge */}
        <div className="bg-white border border-zinc-200 rounded-xl p-5 flex flex-col justify-between shadow-sm">
          <h2 className="text-base font-bold text-zinc-900 mb-2">Fleet ROI Distribution</h2>
          
          <div className="flex-1 flex flex-col items-center justify-center py-4">
            <div className="relative w-40 h-40">
              {/* Circle Gauge SVG */}
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="40" fill="transparent" stroke="#e4e4e7" strokeWidth="8" />
                <circle 
                  cx="50" 
                  cy="50" 
                  r="40" 
                  fill="transparent" 
                  stroke="#57344f" 
                  strokeWidth="8" 
                  strokeDasharray="251.2"
                  strokeDashoffset={251.2 - (251.2 * (kpis.fleetUtilization || 0)) / 100}
                  strokeLinecap="round"
                  className="transition-all duration-1000 ease-out"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-black text-zinc-900">{kpis.fleetUtilization}%</span>
                <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-widest">Utilized</span>
              </div>
            </div>
          </div>

          <div className="text-xs text-zinc-500 text-center px-2 leading-relaxed">
            Active vehicles are currently carrying cargo in active dispatches. High utilization lowers overhead cost per vehicle.
          </div>
        </div>
      </div>

      {/* Fleet ROI Table */}
      <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden shadow-sm">
        <div className="p-5 border-b border-zinc-200 bg-zinc-50/50">
          <h2 className="text-base font-bold text-zinc-950">Vehicle Profitability & ROI Log</h2>
          <p className="text-zinc-500 text-xs mt-0.5">Summary of costs, efficiency metrics, and return on investment.</p>
        </div>
        
        {vehiclesData.length === 0 ? (
          <div className="py-10 text-center text-zinc-400 text-sm">No vehicle financial data logs exist.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-zinc-200 text-zinc-500 text-xs font-bold uppercase tracking-wider bg-zinc-55/20">
                  <th className="py-3 px-5">Vehicle Name / Reg</th>
                  <th className="py-3 px-5">Total Distance</th>
                  <th className="py-3 px-5">Operational Cost</th>
                  <th className="py-3 px-5">Est. Revenue</th>
                  <th className="py-3 px-5">Fuel Efficiency</th>
                  <th className="py-3 px-5 text-right">ROI %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-150">
                {vehiclesData.map(v => (
                  <tr key={v.id} className="hover:bg-zinc-50/50 transition-colors">
                    <td className="py-3.5 px-5">
                      <div className="font-semibold text-zinc-900">{v.vehicleName} {v.vehicleModel}</div>
                      <div className="text-zinc-500 text-xs mt-0.5 font-mono">{v.registrationNumber}</div>
                    </td>
                    <td className="py-3.5 px-5 text-zinc-700 font-mono">{v.totalDistance} km</td>
                    <td className="py-3.5 px-5 text-zinc-700 font-mono">${v.totalOperationalCost}</td>
                    <td className="py-3.5 px-5 text-zinc-550 font-mono">${v.revenue}</td>
                    <td className="py-3.5 px-5 text-zinc-700">
                      <span className="inline-flex items-center gap-1.5 font-mono">
                        <Fuel size={14} className="text-zinc-400" />
                        {v.fuelEfficiency} km/L
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-right font-bold">
                      <span className={v.roi >= 0 ? 'text-emerald-600' : 'text-rose-600'}>
                        {v.roi}%
                      </span>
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

export default AnalyticsDashboard;
