import React, { useState, useEffect } from 'react';
import { Download, RefreshCw, TrendingUp, Fuel, Filter, Search } from 'lucide-react';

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
  const [exportDropdownOpen, setExportDropdownOpen] = useState(false);

  // ROI filter & Search query states
  const [roiFilter, setRoiFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Custom interactive tooltip state for chart bars
  const [tooltip, setTooltip] = useState({ visible: false, x: 0, y: 0, content: "" });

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

  const handleExportPDF = () => {
    setExportDropdownOpen(false);
    onSuccess('Opening PDF print configuration...');
    setTimeout(() => {
      window.print();
    }, 300);
  };

  if (loading) {
    return <div className="py-20 text-center text-zinc-500">Generating analytics metrics...</div>;
  }

  // Calculate dynamic maximum limit rounded to the next 5000 above the highest value
  const maxRawValue = Math.max(
    ...vehiclesData.map(v => Math.max(v.totalOperationalCost, v.revenue)),
    5000
  );
  // Round up to nearest 5000 and add one additional 5000 interval for headroom
  const maxLimit = Math.ceil((maxRawValue + 1) / 5000) * 5000;

  // Generate gridline values at 5000 intervals
  const gridIntervals = [];
  for (let val = 0; val <= maxLimit; val += 5000) {
    gridIntervals.push(val);
  }

  // Filtered vehicles for ROI Log based on both ROI margin filter and Google-style search query
  const filteredVehicles = vehiclesData.filter(v => {
    // ROI margin filtering
    let matchesRoi = true;
    const roiVal = v.roi;
    switch (roiFilter) {
      case 'positive':
        matchesRoi = roiVal > 0;
        break;
      case 'high-positive':
        matchesRoi = roiVal >= 50;
        break;
      case 'negative':
        matchesRoi = roiVal < 0;
        break;
      case 'high-negative':
        matchesRoi = roiVal <= -50;
        break;
    }

    // Google-style search (matches vehicleName, model, or registration number)
    const query = searchQuery.toLowerCase().trim();
    if (!query) return matchesRoi;

    const nameMatch = v.vehicleName.toLowerCase().includes(query);
    const modelMatch = v.vehicleModel.toLowerCase().includes(query);
    const regMatch = v.registrationNumber.toLowerCase().includes(query);

    return matchesRoi && (nameMatch || modelMatch || regMatch);
  });

  // Dynamically calculate chart width to support horizontal sliding/scroll if many vehicles exist
  const barGap = 90;
  const chartWidth = Math.max(500, 100 + vehiclesData.length * barGap);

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
        <div className="flex gap-3 relative no-print">
          <button
            onClick={fetchData}
            className="p-2.5 bg-white border border-zinc-200 hover:bg-zinc-50 text-zinc-600 hover:text-zinc-900 rounded-lg transition-colors shadow-sm"
            title="Refresh Data"
          >
            <RefreshCw size={16} />
          </button>

          <div className="relative">
            <button
              onClick={() => setExportDropdownOpen(!exportDropdownOpen)}
              className="flex items-center gap-2 px-4 py-2.5 bg-primary hover:bg-primary-light text-white font-bold rounded-lg text-sm transition-all shadow-md shadow-primary/10 cursor-pointer"
            >
              <Download size={16} />
              Export Report
            </button>

            {exportDropdownOpen && (
              <div className="absolute right-0 mt-2 window-dropdown w-48 bg-white border border-zinc-200 rounded-xl shadow-xl z-50 py-1.5 animate-fade-in">
                <button
                  onClick={() => {
                    handleExportCSV();
                    setExportDropdownOpen(false);
                  }}
                  className="w-full text-left px-4 py-2.5 text-sm text-zinc-700 hover:bg-zinc-50 hover:text-zinc-900 font-semibold transition-colors cursor-pointer"
                >
                  Export as CSV (.csv)
                </button>
                <button
                  onClick={handleExportPDF}
                  className="w-full text-left px-4 py-2.5 text-sm text-zinc-700 hover:bg-zinc-50 hover:text-zinc-900 font-semibold transition-colors border-t border-zinc-150 cursor-pointer"
                >
                  Export as PDF (.pdf)
                </button>
              </div>
            )}
          </div>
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
        {/* Scrollable / Slidable Cost vs Revenue SVG Bar Chart */}
        <div className="bg-white border border-zinc-200 rounded-xl p-5 lg:col-span-2 shadow-sm">
          <h2 className="text-base font-bold text-zinc-900 mb-2">Operational Costs vs Estimated Revenue (₹)</h2>
          <p className="text-zinc-450 text-xs mb-4">Hover over bars to see detail. Scroll horizontally to view more vehicles.</p>
          {vehiclesData.length === 0 ? (
            <div className="h-60 flex items-center justify-center text-zinc-400 text-sm">No vehicle cost records found.</div>
          ) : (
            <div className="overflow-x-auto pb-2 scrollbar-style">
              {/* Custom Scrollable SVG Bar Chart */}
              <svg
                className="bg-zinc-50/50 rounded-xl p-4 border border-zinc-150"
                width={chartWidth}
                height="240"
              >
                {/* Horizontal Gridlines based on 5k gaps */}
                {gridIntervals.map((val, index) => {
                  const ratio = 1 - (val / maxLimit);
                  const y = 20 + ratio * 160;
                  return (
                    <g key={index}>
                      <line x1="75" y1={y} x2={chartWidth - 20} y2={y} stroke="#e4e4e7" strokeDasharray="4 4" />
                      <text x="10" y={y + 4} fill="#71717a" className="text-[10px] font-bold font-mono text-right">
                        ₹{val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}
                      </text>
                    </g>
                  );
                })}

                {/* Bars rendering */}
                {vehiclesData.map((veh, i) => {
                  const startX = 85 + i * barGap;

                  // Height scale based on computed maxLimit
                  const opCostHeight = (veh.totalOperationalCost / maxLimit) * 160;
                  const revHeight = (veh.revenue / maxLimit) * 160;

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
                        className="transition-all hover:opacity-85 cursor-pointer animate-height"
                        onMouseEnter={(e) => {
                          setTooltip({
                            visible: true,
                            x: startX + 5,
                            y: opCostY - 10,
                            content: `${veh.vehicleName}: Cost ₹${veh.totalOperationalCost.toLocaleString('en-IN')}`
                          });
                        }}
                        onMouseLeave={() => setTooltip({ ...tooltip, visible: false })}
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
                        onMouseEnter={(e) => {
                          setTooltip({
                            visible: true,
                            x: startX + 25,
                            y: revY - 10,
                            content: `${veh.vehicleName}: Rev ₹${veh.revenue.toLocaleString('en-IN')}`
                          });
                        }}
                        onMouseLeave={() => setTooltip({ ...tooltip, visible: false })}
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
                <g transform={`translate(${Math.max(100, (chartWidth / 2) - 120)}, 220)`}>
                  <rect x="0" y="0" width="10" height="10" fill="#f43f5e" rx="2" />
                  <text x="15" y="9" fill="#27272a" className="text-[10px] font-bold">Operational Cost</text>

                  <rect x="150" y="0" width="10" height="10" fill="#017e84" rx="2" />
                  <text x="165" y="9" fill="#27272a" className="text-[10px] font-bold">Est. Revenue</text>
                </g>

                {/* Interactive Tooltip inside SVG */}
                {tooltip.visible && (
                  <g transform={`translate(${tooltip.x}, ${tooltip.y})`} className="pointer-events-none">
                    <rect
                      x="-60"
                      y="-25"
                      width="150"
                      height="22"
                      fill="#1f2937"
                      rx="4"
                      className="shadow-md"
                    />
                    <text
                      x="15"
                      y="-10"
                      fill="#ffffff"
                      className="text-[9px] font-bold"
                      textAnchor="middle"
                    >
                      {tooltip.content}
                    </text>
                  </g>
                )}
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
        <div className="p-5 border-b border-zinc-200 bg-zinc-50/50 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div>
            <h2 className="text-base font-bold text-zinc-950">Vehicle Profitability & ROI Log</h2>
            <p className="text-zinc-500 text-xs mt-0.5">Summary of costs, efficiency metrics, and return on investment.</p>
          </div>

          {/* Search and Filters Bento Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 no-print w-full lg:w-auto">
            {/* Google-style Dynamic Search */}
            <div className="relative flex-1 sm:flex-none">
              <Search size={16} className="absolute left-3 top-2.5 text-zinc-400" />
              <input
                type="text"
                placeholder="Search A Vehicle"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full sm:w-64 pl-9 pr-4 py-2 bg-zinc-50 border border-zinc-250 rounded-lg text-xs text-zinc-800 placeholder-zinc-400 focus:outline-none focus:border-primary transition-all font-medium"
              />
            </div>

            {/* Advanced Profitability Filter */}
            <div className="flex items-center gap-2">
              <Filter size={16} className="text-zinc-400" />
              <select
                value={roiFilter}
                onChange={(e) => setRoiFilter(e.target.value)}
                className="bg-zinc-50 border border-zinc-250 text-zinc-800 text-xs font-semibold rounded-lg py-2 px-2.5 focus:outline-none focus:border-primary cursor-pointer"
              >
                <option value="all">All ROI Margins</option>
                <option value="positive">Positive ROI (&gt; 0%)</option>
                <option value="high-positive">High Positive (&gt; 50%)</option>
                <option value="negative">Negative ROI (&lt; 0%)</option>
                <option value="high-negative">High Negative (&lt; -50%)</option>
              </select>
            </div>
          </div>
        </div>

        {filteredVehicles.length === 0 ? (
          <div className="py-10 text-center text-zinc-400 text-sm">No vehicle financial data matches your active search filters.</div>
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
                {filteredVehicles.map(v => (
                  <tr key={v.id} className="hover:bg-zinc-50/50 transition-colors">
                    <td className="py-3.5 px-5">
                      <div className="font-semibold text-zinc-900">{v.vehicleName} {v.vehicleModel}</div>
                      <div className="text-zinc-500 text-xs mt-0.5 font-mono">{v.registrationNumber}</div>
                    </td>
                    <td className="py-3.5 px-5 text-zinc-700 font-mono">{v.totalDistance} km</td>
                    <td className="py-3.5 px-5 text-zinc-700 font-mono">₹{v.totalOperationalCost.toLocaleString('en-IN')}</td>
                    <td className="py-3.5 px-5 text-zinc-550 font-mono">₹{v.revenue.toLocaleString('en-IN')}</td>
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
