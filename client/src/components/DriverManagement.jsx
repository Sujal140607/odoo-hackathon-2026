import React, { useState, useEffect } from 'react';
import { Search, UserPlus, Edit2, Trash2, ShieldAlert, Award, AlertCircle } from 'lucide-react';

const API_BASE = 'http://localhost:5000/api';

const DriverManagement = ({ onError, onSuccess }) => {
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDriver, setEditingDriver] = useState(null);
  
  // Form state
  const [formData, setFormData] = useState({
    fullName: '',
    licenseNumber: '',
    licenseCategory: '',
    licenseExpiryDate: '',
    contactNumber: '',
    safetyScore: 100,
    status: 'AVAILABLE'
  });

  const fetchDrivers = async () => {
    try {
      setLoading(true);
      let url = `${API_BASE}/drivers`;
      const params = [];
      if (statusFilter) params.push(`status=${statusFilter}`);
      if (searchTerm) params.push(`search=${encodeURIComponent(searchTerm)}`);
      if (params.length) url += `?${params.join('&')}`;

      const res = await fetch(url);
      if (!res.ok) throw new Error('Failed to load drivers');
      const data = await res.json();
      setDrivers(data);
    } catch (err) {
      onError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchDrivers();
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm, statusFilter]);

  const handleOpenCreate = () => {
    setEditingDriver(null);
    setFormData({
      fullName: '',
      licenseNumber: '',
      licenseCategory: '',
      licenseExpiryDate: '',
      contactNumber: '',
      safetyScore: 100,
      status: 'AVAILABLE'
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (driver) => {
    setEditingDriver(driver);
    setFormData({
      fullName: driver.fullName,
      licenseNumber: driver.licenseNumber,
      licenseCategory: driver.licenseCategory,
      licenseExpiryDate: new Date(driver.licenseExpiryDate).toISOString().split('T')[0],
      contactNumber: driver.contactNumber,
      safetyScore: driver.safetyScore,
      status: driver.status
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = editingDriver 
        ? `${API_BASE}/drivers/${editingDriver.id}` 
        : `${API_BASE}/drivers`;
      const method = editingDriver ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Operation failed');

      onSuccess(editingDriver ? 'Driver updated successfully' : 'Driver registered successfully');
      setIsModalOpen(false);
      fetchDrivers();
    } catch (err) {
      onError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to remove this driver?')) return;
    try {
      const res = await fetch(`${API_BASE}/drivers/${id}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete driver');

      onSuccess('Driver deleted successfully');
      fetchDrivers();
    } catch (err) {
      onError(err.message);
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'AVAILABLE':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'ON_TRIP':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'OFF_DUTY':
        return 'bg-zinc-800 text-zinc-400 border-zinc-700';
      case 'SUSPENDED':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      default:
        return 'bg-zinc-850 text-zinc-400 border-zinc-750';
    }
  };

  const getScoreBadgeClass = (score) => {
    if (score >= 90) return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
    if (score >= 75) return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
    return 'text-rose-400 bg-rose-500/10 border-rose-500/20';
  };

  return (
    <div className="space-y-6">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Driver Directory</h1>
          <p className="text-zinc-400 text-sm mt-0.5">Manage profiles, license certifications, and compliance logs.</p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="flex items-center gap-2 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 active:bg-amber-700 transition-all text-black font-bold rounded-lg text-sm shadow-md shadow-amber-500/10"
        >
          <UserPlus size={16} />
          Register Driver
        </button>
      </div>

      {/* Filters Bar */}
      <div className="bg-[#121217] border border-zinc-850 rounded-xl p-4 flex flex-col md:flex-row gap-4 items-center justify-between shadow-sm">
        <div className="relative w-full md:w-80">
          <Search size={18} className="absolute left-3.5 top-3 text-zinc-500" />
          <input
            type="text"
            placeholder="Search by name, license number..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-zinc-900 border border-zinc-800 rounded-lg text-sm text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-amber-500/60 focus:ring-1 focus:ring-amber-500/30 transition-all"
          />
        </div>
        <div className="flex items-center gap-2.5 w-full md:w-auto justify-end">
          <label className="text-zinc-400 text-xs font-bold uppercase tracking-wider">Status:</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-zinc-900 border border-zinc-800 text-zinc-200 text-sm rounded-lg py-2.5 px-3 focus:outline-none focus:border-amber-500/60 cursor-pointer"
          >
            <option value="">All Statuses</option>
            <option value="AVAILABLE">Available</option>
            <option value="ON_TRIP">On Trip</option>
            <option value="OFF_DUTY">Off Duty</option>
            <option value="SUSPENDED">Suspended</option>
          </select>
        </div>
      </div>

      {/* Table section */}
      <div className="bg-[#121217] border border-zinc-850 rounded-xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="py-20 text-center text-zinc-500">Loading driver records...</div>
        ) : drivers.length === 0 ? (
          <div className="py-20 text-center text-zinc-500">No driver records found matching your filters.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-800 bg-zinc-900/50 text-zinc-400 text-xs font-bold uppercase tracking-wider">
                  <th className="py-4 px-6">Driver Info</th>
                  <th className="py-4 px-6">License Details</th>
                  <th className="py-4 px-6">Expiry</th>
                  <th className="py-4 px-6">Status</th>
                  <th className="py-4 px-6">Safety Score</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-850">
                {drivers.map((driver) => {
                  const expiryDate = new Date(driver.licenseExpiryDate);
                  const isExpired = expiryDate < new Date();
                  return (
                    <tr key={driver.id} className="hover:bg-zinc-800/10 transition-colors group">
                      <td className="py-4 px-6">
                        <div className="font-semibold text-white">{driver.fullName}</div>
                        <div className="text-zinc-500 text-xs mt-0.5">{driver.contactNumber || 'No contact info'}</div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="text-zinc-300 text-sm font-mono">{driver.licenseNumber}</div>
                        <div className="text-zinc-500 text-xs mt-0.5">Cat: {driver.licenseCategory}</div>
                      </td>
                      <td className="py-4 px-6">
                        <span className={`text-sm flex items-center gap-1.5 ${isExpired ? 'text-rose-450 font-semibold animate-pulse' : 'text-zinc-300'}`}>
                          {isExpired && <AlertCircle size={14} className="text-rose-500" />}
                          {expiryDate.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center px-2.5 py-0.5 text-xs font-semibold rounded-full border ${getStatusBadgeClass(driver.status)}`}>
                          {driver.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold border rounded-lg ${getScoreBadgeClass(driver.safetyScore)}`}>
                          <Award size={12} />
                          {driver.safetyScore}%
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div className="flex justify-end gap-2 opacity-80 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => handleOpenEdit(driver)}
                            className="p-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white rounded-lg transition-colors border border-zinc-700"
                            title="Edit Driver"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            onClick={() => handleDelete(driver.id)}
                            className="p-1.5 bg-rose-950/40 hover:bg-rose-900/60 text-rose-400 hover:text-rose-300 rounded-lg transition-colors border border-rose-900/50"
                            title="Delete Driver"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-[#121217] border border-zinc-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl relative">
            <h3 className="text-lg font-bold text-white mb-4">
              {editingDriver ? 'Edit Driver Profile' : 'Register New Driver'}
            </h3>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-zinc-400 text-xs font-bold uppercase mb-1.5">Full Name</label>
                  <input
                    type="text"
                    required
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-amber-500/60"
                    placeholder="John Doe"
                  />
                </div>
                
                <div>
                  <label className="block text-zinc-400 text-xs font-bold uppercase mb-1.5">License Number</label>
                  <input
                    type="text"
                    required
                    value={formData.licenseNumber}
                    onChange={(e) => setFormData({ ...formData, licenseNumber: e.target.value })}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-amber-500/60 font-mono"
                    placeholder="DL-XXXXXXXXXXXX"
                  />
                </div>

                <div>
                  <label className="block text-zinc-400 text-xs font-bold uppercase mb-1.5">License Category</label>
                  <input
                    type="text"
                    required
                    value={formData.licenseCategory}
                    onChange={(e) => setFormData({ ...formData, licenseCategory: e.target.value })}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-amber-500/60"
                    placeholder="LMV / HMV"
                  />
                </div>

                <div>
                  <label className="block text-zinc-400 text-xs font-bold uppercase mb-1.5">License Expiry Date</label>
                  <input
                    type="date"
                    required
                    value={formData.licenseExpiryDate}
                    onChange={(e) => setFormData({ ...formData, licenseExpiryDate: e.target.value })}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-amber-500/60"
                  />
                </div>

                <div>
                  <label className="block text-zinc-400 text-xs font-bold uppercase mb-1.5">Contact Number</label>
                  <input
                    type="text"
                    value={formData.contactNumber}
                    onChange={(e) => setFormData({ ...formData, contactNumber: e.target.value })}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-amber-500/60"
                    placeholder="+91 XXXXX XXXXX"
                  />
                </div>

                <div>
                  <label className="block text-zinc-400 text-xs font-bold uppercase mb-1.5">Safety Score (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    value={formData.safetyScore}
                    onChange={(e) => setFormData({ ...formData, safetyScore: e.target.value })}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-amber-500/60"
                  />
                </div>

                <div>
                  <label className="block text-zinc-400 text-xs font-bold uppercase mb-1.5">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-amber-500/60 cursor-pointer"
                  >
                    <option value="AVAILABLE">Available</option>
                    <option value="ON_TRIP">On Trip</option>
                    <option value="OFF_DUTY">Off Duty</option>
                    <option value="SUSPENDED">Suspended</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-zinc-800 text-zinc-400 hover:text-white rounded-lg text-sm font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-black font-bold rounded-lg text-sm transition-colors shadow-sm cursor-pointer"
                >
                  {editingDriver ? 'Save Changes' : 'Register'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DriverManagement;
