import { useState, useMemo, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Truck,
  Users,
  Route,
  Wrench,
  Droplet,
  BarChart3,
  Settings,
  Search,
  ChevronDown,
  Bell,
  LogOut,
  Plus,
  Compass,
  Check,
  Activity,
  AlertTriangle,
  X,
  Sun,
  Moon
} from "lucide-react";
import useAuthStore from "../../stores/useAuthStore";
import toast from "react-hot-toast";

// Feature imports
import AnalyticsDashboard from "../../components/AnalyticsDashboard";
import DriverManagement from "../../components/DriverManagement";
import SafetyDashboard from "../../components/SafetyDashboard";
import TripDispatcherPage from "../TripDispatcherPage";
import SettingsPage from "../../components/SettingsPage";

// nav items
const navItems = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "fleet", label: "Fleet", icon: Truck },
  { id: "drivers", label: "Drivers", icon: Users },
  { id: "trips", label: "Trips", icon: Route },
  { id: "safety", label: "Safety & Compliance", icon: AlertTriangle },
  { id: "maintenance", label: "Maintenance", icon: Wrench },
  { id: "fuel", label: "Fuel & Expenses", icon: Droplet },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "settings", label: "Settings", icon: Settings },
];

const initialTrips = [
  { id: "TR001", tripNumber: "TR001", vehicle: "VAN-05", driver: "Alex", status: "On Trip", eta: "45 min", type: "Van", region: "North" },
  { id: "TR002", tripNumber: "TR002", vehicle: "TRK-12", driver: "John", status: "Completed", eta: "—", type: "Truck", region: "South" },
  { id: "TR003", tripNumber: "TR003", vehicle: "MINI-08", driver: "Priya", status: "Dispatched", eta: "1h 10m", type: "Mini", region: "East" },
  { id: "TR004", tripNumber: "TR004", vehicle: "—", driver: "—", status: "Draft", eta: "Awaiting vehicle", type: "Mini", region: "West" },
  { id: "TR005", tripNumber: "TR005", vehicle: "TRK-15", driver: "Marcus", status: "On Trip", eta: "1h 45m", type: "Truck", region: "North" },
  { id: "TR006", tripNumber: "TR006", vehicle: "VAN-02", driver: "Sarah", status: "Completed", eta: "—", type: "Van", region: "West" },
  { id: "TR007", tripNumber: "TR007", vehicle: "TRK-09", driver: "David", status: "Dispatched", eta: "30 min", type: "Truck", region: "South" },
  { id: "TR008", tripNumber: "TR008", vehicle: "MINI-03", driver: "Li", status: "Draft", eta: "Awaiting vehicle", type: "Mini", region: "East" }
];

const DashboardPage = ({ tab = "dashboard" }) => {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const displayName = user?.fullName || "Raven K.";
  const userInitials = displayName.split(" ").map(n => n[0]).join("").toUpperCase();

  const [activeTab, setActiveTab] = useState(tab);

  useEffect(() => {
    setActiveTab(tab);
  }, [tab]);
  const [trips, setTrips] = useState(initialTrips);
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState({
    vehicleType: "All",
    status: "All",
    region: "All"
  });

  // Dropdown states
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isTypeOpen, setIsTypeOpen] = useState(false);
  const [isStatusOpen, setIsStatusOpen] = useState(false);
  const [isRegionOpen, setIsRegionOpen] = useState(false);

  // Theme Toggler Hook
  const [darkMode, setDarkMode] = useState(() => {
    return document.documentElement.classList.contains("dark") || localStorage.getItem("theme") === "dark";
  });

  const toggleDarkMode = () => {
    const isDark = !darkMode;
    setDarkMode(isDark);
    if (isDark) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  };

  useEffect(() => {
    const localTheme = localStorage.getItem("theme");
    if (localTheme === "dark" || (!localTheme && window.matchMedia("(prefers-color-scheme: dark)").matches)) {
      document.documentElement.classList.add("dark");
      setDarkMode(true);
    } else {
      document.documentElement.classList.remove("dark");
      setDarkMode(false);
    }
  }, []);

  // RBAC Access Control
  const allowedTabs = useMemo(() => {
    const role = user?.role;
    if (!role || role === 'ADMIN') {
      return ['dashboard', 'fleet', 'drivers', 'trips', 'safety', 'maintenance', 'fuel', 'analytics', 'settings'];
    }
    switch (role) {
      case 'FLEET_MANAGER':
        return ['dashboard', 'fleet', 'drivers', 'trips', 'safety', 'maintenance', 'fuel', 'analytics', 'settings'];
      case 'DRIVER':
        return ['dashboard', 'trips', 'settings'];
      case 'SAFETY_OFFICER':
        return ['dashboard', 'drivers', 'safety', 'settings'];
      case 'FINANCIAL_ANALYST':
        return ['dashboard', 'fuel', 'analytics', 'settings'];
      default:
        return ['dashboard'];
    }
  }, [user]);

  // Prevent unauthorized page access
  useEffect(() => {
    if (!allowedTabs.includes(activeTab)) {
      setActiveTab(allowedTabs[0] || 'dashboard');
    }
  }, [activeTab, allowedTabs]);

  const visibleNavItems = useMemo(() => {
    return navItems.filter(item => allowedTabs.includes(item.id));
  }, [allowedTabs]);


  // Create Trip Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newTrip, setNewTrip] = useState({
    tripNumber: "",
    vehicle: "",
    driver: "",
    status: "Draft",
    eta: "",
    type: "Truck",
    region: "North"
  });

  const profileRef = useRef(null);
  const typeRef = useRef(null);
  const statusRef = useRef(null);
  const regionRef = useRef(null);

  // Close dropdowns on click outside
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) setIsProfileOpen(false);
      if (typeRef.current && !typeRef.current.contains(e.target)) setIsTypeOpen(false);
      if (statusRef.current && !statusRef.current.contains(e.target)) setIsStatusOpen(false);
      if (regionRef.current && !regionRef.current.contains(e.target)) setIsRegionOpen(false);
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      toast.success("Logged out successfully");
      navigate("/login");
    } catch {
      toast.error("Logout failed");
    }
  };

  const handleCreateTrip = (e) => {
    e.preventDefault();
    if (!newTrip.tripNumber.trim()) {
      toast.error("Trip number is required");
      return;
    }
    if (trips.some(t => t.tripNumber.toUpperCase() === newTrip.tripNumber.toUpperCase())) {
      toast.error("Trip number already exists");
      return;
    }

    const createdTrip = {
      id: newTrip.tripNumber.toUpperCase(),
      tripNumber: newTrip.tripNumber.toUpperCase(),
      vehicle: newTrip.vehicle.trim() || "—",
      driver: newTrip.driver.trim() || "—",
      status: newTrip.status,
      eta: newTrip.status === "Completed" ? "—" : newTrip.eta.trim() || "Awaiting vehicle",
      type: newTrip.type,
      region: newTrip.region
    };

    setTrips([createdTrip, ...trips]);
    setIsCreateModalOpen(false);
    setNewTrip({
      tripNumber: "",
      vehicle: "",
      driver: "",
      status: "Draft",
      eta: "",
      type: "Truck",
      region: "North"
    });
    toast.success(`Trip ${createdTrip.tripNumber} created successfully!`);
  };

  // Filter trips
  const filteredTrips = useMemo(() => {
    return trips.filter(trip => {
      const matchesSearch =
        trip.tripNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        trip.vehicle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        trip.driver.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = filters.vehicleType === "All" || trip.type === filters.vehicleType;
      const matchesStatus = filters.status === "All" || trip.status === filters.status;
      const matchesRegion = filters.region === "All" || trip.region === filters.region;
      return matchesSearch && matchesType && matchesStatus && matchesRegion;
    });
  }, [trips, searchQuery, filters]);

  // Dynamic statistics matching/scaling based on filters
  const stats = useMemo(() => {
    const totalCount = trips.length;
    const filteredCount = filteredTrips.length;
    const ratio = totalCount > 0 ? filteredCount / totalCount : 0;

    return {
      activeVehicles: Math.max(1, Math.round(53 * ratio)),
      availableVehicles: Math.max(0, Math.round(42 * ratio)),
      maintenanceVehicles: Math.max(0, Math.round(5 * ratio)),
      activeTrips: Math.max(0, Math.round(18 * ratio)),
      pendingTrips: Math.max(0, Math.round(9 * ratio)),
      driversOnDuty: Math.max(1, Math.round(26 * ratio)),
      fleetUtilization: Math.min(100, Math.max(10, Math.round(81 * (ratio > 0 ? (0.6 + ratio * 0.4) : 0.1))))
    };
  }, [trips, filteredTrips]);

  // Status distributions for dynamic progress bars
  const statusBars = useMemo(() => {
    const total = stats.activeVehicles + stats.availableVehicles + stats.maintenanceVehicles;
    if (total === 0) return { available: 0, onTrip: 0, inShop: 0, retired: 0 };
    
    // Base percentages close to drawing (Available: ~80%, On Trip: ~20%, In Shop: ~5%, Retired: ~2%)
    return {
      available: Math.min(100, Math.round((stats.availableVehicles / total) * 100)),
      onTrip: Math.min(100, Math.round((stats.activeTrips / total) * 100)),
      inShop: Math.min(100, Math.round((stats.maintenanceVehicles / total) * 100)),
      retired: 2 // Keep stable retired stat or scale
    };
  }, [stats]);

  return (
    <div className="min-h-screen bg-[var(--bg-base)] text-[var(--text-primary)] font-sans flex overflow-hidden">
      {/* ── Left Sidebar ── */}
      <aside className="w-[240px] bg-[var(--sidebar-bg)] border-r border-[var(--border)] flex flex-col justify-between flex-shrink-0 z-30">
        <div>
          {/* Logo / Brand */}
          <div className="h-16 flex items-center gap-3 px-6 border-b border-white/10">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-orange-500/20">
              <Truck size={18} className="text-white" strokeWidth={2.5} />
            </div>
            <span className="text-lg font-bold tracking-tight text-white">
              TransitOps
            </span>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1">
            {visibleNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    navigate("/" + item.id);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-[14px] font-semibold transition-all duration-200 group relative ${
                    isActive
                      ? "text-white bg-white/15 border-l-4 border-[var(--sidebar-active-border)] pl-3.5 shadow-sm"
                      : "text-white/70 hover:text-white hover:bg-white/10 border-l-4 border-transparent"
                  }`}
                >
                  <Icon
                    size={18}
                    className={`transition-colors duration-200 ${
                      isActive ? "text-white" : "text-white/60 group-hover:text-white"
                    }`}
                  />
                  {item.label}
                  {isActive && (
                    <span className="absolute right-3 w-1.5 h-1.5 rounded-full bg-[var(--sidebar-active-border)] shadow-[0_0_8px_var(--sidebar-active-border)]" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer / User Info */}
        <div className="p-4 border-t border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center border border-white/20 text-xs font-semibold text-white">
              {userInitials}
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-white leading-none">{displayName}</span>
              <span className="text-[10px] text-white/60 mt-0.5">{user?.role ? user.role.replace('_', ' ') : "Fleet Manager"}</span>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="p-1.5 rounded-lg text-white/50 hover:text-red-400 hover:bg-red-500/10 transition-all"
            title="Log Out"
          >
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      {/* ── Main Content Wrapper ── */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto relative bg-[var(--bg-base)]">
        
        {/* ── Top Header ── */}
        <header className="h-16 border-b border-[var(--border)] bg-[var(--bg-surface)] backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-20 shadow-sm">
          {/* Search Box */}
          <div className="relative w-80">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-450" />
            <input
              type="text"
              placeholder="Search trips, vehicles, drivers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-9 pl-10 pr-4 rounded-lg bg-[var(--bg-input)] border border-[var(--border)] text-sm text-[var(--text-primary)] placeholder-zinc-500 focus:outline-none focus:border-amber-500/60"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 text-xs"
              >
                Clear
              </button>
            )}
          </div>

          {/* Right Header Controls */}
          <div className="flex items-center gap-4">
            {/* Create Trip Trigger Button */}
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="h-9 px-3.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-light)] text-[var(--text-on-accent)] text-xs font-bold flex items-center gap-1.5 transition-all shadow-md cursor-pointer"
            >
              <Plus size={15} strokeWidth={2.5} />
              Create Trip
            </button>

            {/* Theme Toggle Button */}
            <button 
              onClick={toggleDarkMode}
              className="w-9 h-9 rounded-lg bg-[var(--bg-input)] border border-[var(--border)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all hover:bg-zinc-800/10 cursor-pointer no-print"
              title="Toggle Theme"
            >
              {darkMode ? <Sun size={16} className="text-amber-500" /> : <Moon size={16} />}
            </button>

            {/* Notification Badge */}
            <button className="w-9 h-9 rounded-lg bg-[var(--bg-input)] border border-[var(--border)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all hover:bg-zinc-800/10 relative">
              <Bell size={16} />
              <span className="absolute top-2.5 right-2.5 w-1.5 h-1.5 rounded-full bg-orange-500 shadow-[0_0_8px_#f97316]" />
            </button>

            <div className="w-px h-6 bg-[var(--border)]" />

            {/* Profile Dropdown Trigger */}
            <div className="relative" ref={profileRef}>
              <button
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center gap-2.5 p-1 rounded-lg hover:bg-zinc-800/10 transition-all text-left"
              >
                {/* Pill Button styled like mockup */}
                <div className="flex items-center gap-2 border border-blue-500/50 bg-blue-500/5 rounded-full pl-3.5 pr-2 py-1 text-xs text-blue-400 font-semibold transition-all hover:border-blue-400">
                  <span>Dispatched</span>
                  <div className="w-5 h-5 rounded-full bg-blue-500 text-black text-[9px] font-bold flex items-center justify-center">
                    {userInitials}
                  </div>
                </div>
                <ChevronDown size={14} className="text-zinc-500" />
              </button>

              {/* Profile Menu Dropdown */}
              {isProfileOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-[var(--bg-surface)] border border-[var(--border)] rounded-xl shadow-xl py-1 z-50 animate-scale-in text-[var(--text-primary)]">
                  <div className="px-4 py-2.5 border-b border-[var(--border)]">
                    <p className="text-xs text-zinc-400 font-medium">Logged in as</p>
                    <p className="text-sm font-bold leading-tight mt-0.5">{displayName}</p>
                    <p className="text-[11px] text-zinc-500 mt-0.5">{user?.email || "fleet@transitops.com"}</p>
                  </div>
                  <div className="p-1">
                    <button
                      onClick={() => navigate("/dashboard")}
                      className="w-full text-left px-3 py-2 rounded-lg text-xs hover:bg-[var(--bg-card-hover)] flex items-center gap-2"
                    >
                      <LayoutDashboard size={14} />
                      Dashboard Home
                    </button>
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-3 py-2 rounded-lg text-xs text-red-500 hover:bg-red-500/5 flex items-center gap-2 mt-1"
                    >
                      <LogOut size={14} />
                      Logout Session
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>


        {/* ── Tabs Content Switcher ── */}
        {activeTab === "dashboard" ? (
          <div className="p-6 space-y-6">
            
            {/* ── Filters Section ── */}
            <div className="flex flex-col gap-2.5">
              <span className="text-[10px] font-bold text-zinc-500 tracking-widest uppercase">
                Filters
              </span>
              <div className="flex flex-wrap gap-3">
                {/* Vehicle Type Filter */}
                <div className="relative" ref={typeRef}>
                  <button
                    onClick={() => setIsTypeOpen(!isTypeOpen)}
                    className="h-9 px-4 rounded-lg bg-zinc-900/60 border border-zinc-850 hover:border-zinc-700 text-xs font-semibold text-zinc-300 flex items-center gap-3 transition-all min-w-[140px] justify-between cursor-pointer"
                  >
                    <span className="text-zinc-500 font-medium">Vehicle Type: <span className="text-zinc-200">{filters.vehicleType}</span></span>
                    <ChevronDown size={14} className="text-zinc-500" />
                  </button>
                  {isTypeOpen && (
                    <div className="absolute left-0 mt-1.5 w-44 bg-zinc-900 border border-zinc-800 rounded-lg shadow-xl z-30 py-1 py-1">
                      {["All", "Truck", "Van", "Mini"].map((type) => (
                        <button
                          key={type}
                          onClick={() => {
                            setFilters({ ...filters, vehicleType: type });
                            setIsTypeOpen(false);
                          }}
                          className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-zinc-800 ${
                            filters.vehicleType === type ? "text-amber-400 bg-amber-500/5 font-semibold" : "text-zinc-400"
                          }`}
                        >
                          {type}
                          {filters.vehicleType === type && <Check size={12} />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Status Filter */}
                <div className="relative" ref={statusRef}>
                  <button
                    onClick={() => setIsStatusOpen(!isStatusOpen)}
                    className="h-9 px-4 rounded-lg bg-zinc-900/60 border border-zinc-850 hover:border-zinc-700 text-xs font-semibold text-zinc-300 flex items-center gap-3 transition-all min-w-[140px] justify-between cursor-pointer"
                  >
                    <span className="text-zinc-500 font-medium">Status: <span className="text-zinc-200">{filters.status}</span></span>
                    <ChevronDown size={14} className="text-zinc-500" />
                  </button>
                  {isStatusOpen && (
                    <div className="absolute left-0 mt-1.5 w-44 bg-zinc-900 border border-zinc-800 rounded-lg shadow-xl z-30 py-1">
                      {["All", "On Trip", "Completed", "Dispatched", "Draft"].map((status) => (
                        <button
                          key={status}
                          onClick={() => {
                            setFilters({ ...filters, status: status });
                            setIsStatusOpen(false);
                          }}
                          className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-zinc-800 ${
                            filters.status === status ? "text-amber-400 bg-amber-500/5 font-semibold" : "text-zinc-400"
                          }`}
                        >
                          {status}
                          {filters.status === status && <Check size={12} />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Region Filter */}
                <div className="relative" ref={regionRef}>
                  <button
                    onClick={() => setIsRegionOpen(!isRegionOpen)}
                    className="h-9 px-4 rounded-lg bg-zinc-900/60 border border-zinc-850 hover:border-zinc-700 text-xs font-semibold text-zinc-300 flex items-center gap-3 transition-all min-w-[140px] justify-between cursor-pointer"
                  >
                    <span className="text-zinc-500 font-medium">Region: <span className="text-zinc-200">{filters.region}</span></span>
                    <ChevronDown size={14} className="text-zinc-500" />
                  </button>
                  {isRegionOpen && (
                    <div className="absolute left-0 mt-1.5 w-44 bg-zinc-900 border border-zinc-800 rounded-lg shadow-xl z-30 py-1">
                      {["All", "North", "South", "East", "West"].map((region) => (
                        <button
                          key={region}
                          onClick={() => {
                            setFilters({ ...filters, region: region });
                            setIsRegionOpen(false);
                          }}
                          className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-zinc-800 ${
                            filters.region === region ? "text-amber-400 bg-amber-500/5 font-semibold" : "text-zinc-400"
                          }`}
                        >
                          {region}
                          {filters.region === region && <Check size={12} />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Reset Filters */}
                {(filters.vehicleType !== "All" || filters.status !== "All" || filters.region !== "All") && (
                  <button
                    onClick={() => setFilters({ vehicleType: "All", status: "All", region: "All" })}
                    className="h-9 px-3 rounded-lg hover:bg-zinc-800/40 text-xs text-amber-500 font-semibold border border-dashed border-amber-500/30 transition-all flex items-center gap-1.5"
                  >
                    <X size={12} />
                    Reset Filters
                  </button>
                )}
              </div>
            </div>

            {/* ── Statistics Cards Grid ── */}
            <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-4">
              {/* Card 1: Active Vehicles */}
              <div className="bg-[var(--bg-card)] rounded-xl border border-[var(--border)] p-4 relative overflow-hidden flex flex-col justify-between min-h-[96px] group hover:border-[var(--accent)] hover:bg-[var(--bg-card-hover)] transition-all duration-300">
                <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-blue-500 group-hover:shadow-[0_0_8px_rgba(59,130,246,0.5)] transition-all" />
                <span className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider pl-1.5">Active Vehicles</span>
                <span className="text-3xl font-extrabold text-[var(--text-primary)] pl-1.5 mt-2 leading-none">{stats.activeVehicles}</span>
              </div>

              {/* Card 2: Available Vehicles */}
              <div className="bg-[var(--bg-card)] rounded-xl border border-[var(--border)] p-4 relative overflow-hidden flex flex-col justify-between min-h-[96px] group hover:border-[var(--accent)] hover:bg-[var(--bg-card-hover)] transition-all duration-300">
                <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-emerald-500 group-hover:shadow-[0_0_8px_rgba(16,185,129,0.5)] transition-all" />
                <span className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider pl-1.5">Available Vehicles</span>
                <span className="text-3xl font-extrabold text-[var(--text-primary)] pl-1.5 mt-2 leading-none">{stats.availableVehicles}</span>
              </div>

              {/* Card 3: Vehicles in Maintenance */}
              <div className="bg-[var(--bg-card)] rounded-xl border border-[var(--border)] p-4 relative overflow-hidden flex flex-col justify-between min-h-[96px] group hover:border-[var(--accent)] hover:bg-[var(--bg-card-hover)] transition-all duration-300">
                <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-orange-500 group-hover:shadow-[0_0_8px_rgba(249,115,22,0.5)] transition-all" />
                <span className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider pl-1.5">Vehicles in Maint.</span>
                <span className="text-3xl font-extrabold text-[var(--text-primary)] pl-1.5 mt-2 leading-none">{String(stats.maintenanceVehicles).padStart(2, "0")}</span>
              </div>

              {/* Card 4: Active Trips */}
              <div className="bg-[var(--bg-card)] rounded-xl border border-[var(--border)] p-4 relative overflow-hidden flex flex-col justify-between min-h-[96px] group hover:border-[var(--accent)] hover:bg-[var(--bg-card-hover)] transition-all duration-300">
                <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-cyan-500 group-hover:shadow-[0_0_8px_rgba(6,182,212,0.5)] transition-all" />
                <span className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider pl-1.5">Active Trips</span>
                <span className="text-3xl font-extrabold text-[var(--text-primary)] pl-1.5 mt-2 leading-none">{stats.activeTrips}</span>
              </div>

              {/* Card 5: Pending Trips */}
              <div className="bg-[var(--bg-card)] rounded-xl border border-[var(--border)] p-4 relative overflow-hidden flex flex-col justify-between min-h-[96px] group hover:border-[var(--accent)] hover:bg-[var(--bg-card-hover)] transition-all duration-300">
                <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-indigo-500 group-hover:shadow-[0_0_8px_rgba(99,102,241,0.5)] transition-all" />
                <span className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider pl-1.5">Pending Trips</span>
                <span className="text-3xl font-extrabold text-[var(--text-primary)] pl-1.5 mt-2 leading-none">{String(stats.pendingTrips).padStart(2, "0")}</span>
              </div>

              {/* Card 6: Drivers on Duty */}
              <div className="bg-[var(--bg-card)] rounded-xl border border-[var(--border)] p-4 relative overflow-hidden flex flex-col justify-between min-h-[96px] group hover:border-[var(--accent)] hover:bg-[var(--bg-card-hover)] transition-all duration-300">
                <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-sky-500 group-hover:shadow-[0_0_8px_rgba(14,165,233,0.5)] transition-all" />
                <span className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider pl-1.5">Drivers on Duty</span>
                <span className="text-3xl font-extrabold text-[var(--text-primary)] pl-1.5 mt-2 leading-none">{stats.driversOnDuty}</span>
              </div>

              {/* Card 7: Fleet Utilization */}
              <div className="bg-[var(--bg-card)] rounded-xl border border-[var(--border)] p-4 relative overflow-hidden flex flex-col justify-between min-h-[96px] group hover:border-[var(--accent)] hover:bg-[var(--bg-card-hover)] transition-all duration-300 col-span-2 md:col-span-1">
                <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-emerald-500 group-hover:shadow-[0_0_8px_rgba(16,185,129,0.5)] transition-all" />
                <span className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider pl-1.5">Fleet Utilization</span>
                <span className="text-3xl font-extrabold text-[var(--text-primary)] pl-1.5 mt-2 leading-none">{stats.fleetUtilization}%</span>
              </div>
            </div>

            {/* ── Main Dashboard Content Split ── */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

              {/* Recent Trips Table Panel (Left 2 cols) */}
              <div className="lg:col-span-2 bg-[var(--bg-card)] rounded-2xl border border-[var(--border)] p-6 flex flex-col shadow-xl">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
                    Recent Trips
                  </span>
                  <span className="text-[11px] text-zinc-500">
                    Showing {filteredTrips.length} of {trips.length} entries
                  </span>
                </div>

                <div className="overflow-x-auto min-h-[280px]">
                  <table className="w-full border-collapse text-left">
                    <thead>
                      <tr className="border-b border-zinc-800 text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
                        <th className="py-3 px-4">Trip</th>
                        <th className="py-3 px-4">Vehicle</th>
                        <th className="py-3 px-4">Driver</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4">ETA</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-850">
                      {filteredTrips.length > 0 ? (
                        filteredTrips.map((trip) => {
                          const statusBadge =
                            trip.status === "On Trip"
                              ? "bg-blue-500/10 border border-blue-500/30 text-blue-400"
                              : trip.status === "Completed"
                              ? "bg-emerald-500/10 border border-emerald-500/30 text-emerald-400"
                              : trip.status === "Dispatched"
                              ? "bg-cyan-500/10 border border-cyan-500/30 text-cyan-400"
                              : "bg-zinc-800 border border-zinc-700 text-zinc-400";
                          return (
                            <tr
                              key={trip.id}
                              className="text-[13.5px] hover:bg-zinc-800/20 transition-colors duration-150 group"
                            >
                              <td className="py-3.5 px-4 font-bold text-zinc-300 group-hover:text-white transition-colors">
                                {trip.tripNumber}
                              </td>
                              <td className="py-3.5 px-4 text-zinc-300 font-medium">
                                {trip.vehicle}
                              </td>
                              <td className="py-3.5 px-4 text-zinc-400 group-hover:text-zinc-200 transition-colors">
                                {trip.driver}
                              </td>
                              <td className="py-3.5 px-4">
                                <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${statusBadge}`}>
                                  {trip.status}
                                </span>
                              </td>
                              <td className={`py-3.5 px-4 font-medium ${trip.eta.includes("Awaiting") ? "text-zinc-500 text-xs italic" : "text-zinc-300"}`}>
                                {trip.eta}
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td colSpan="5" className="py-12 text-center text-zinc-500 text-sm">
                            <AlertTriangle className="mx-auto text-zinc-600 mb-2" size={24} />
                            No matching trips found
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Vehicle Status Progress Bars Panel (Right 1 col) */}
              <div className="bg-[var(--bg-card)] rounded-2xl border border-[var(--border)] p-6 flex flex-col justify-between shadow-xl">
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
                      Vehicle Status
                    </span>
                    <Activity size={14} className="text-zinc-500 animate-pulse-slow" />
                  </div>

                  <div className="space-y-6">
                    {/* Progress Bar 1: Available */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-zinc-400 font-semibold">Available</span>
                        <span className="text-emerald-400 font-extrabold">{statusBars.available}%</span>
                      </div>
                      <div className="h-2.5 bg-zinc-900 rounded-full overflow-hidden border border-zinc-800/50">
                        <div
                          className="h-full bg-emerald-500 rounded-full transition-all duration-1000 shadow-[0_0_8px_#10b981]"
                          style={{ width: `${statusBars.available}%` }}
                        />
                      </div>
                    </div>

                    {/* Progress Bar 2: On Trip */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-zinc-400 font-semibold">On Trip</span>
                        <span className="text-blue-400 font-extrabold">{statusBars.onTrip}%</span>
                      </div>
                      <div className="h-2.5 bg-zinc-900 rounded-full overflow-hidden border border-zinc-800/50">
                        <div
                          className="h-full bg-blue-500 rounded-full transition-all duration-1000 shadow-[0_0_8px_#3b82f6]"
                          style={{ width: `${statusBars.onTrip}%` }}
                        />
                      </div>
                    </div>

                    {/* Progress Bar 3: In Shop */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-zinc-400 font-semibold">In Shop</span>
                        <span className="text-orange-400 font-extrabold">{statusBars.inShop}%</span>
                      </div>
                      <div className="h-2.5 bg-zinc-900 rounded-full overflow-hidden border border-zinc-800/50">
                        <div
                          className="h-full bg-orange-500 rounded-full transition-all duration-1000 shadow-[0_0_8px_#f97316]"
                          style={{ width: `${statusBars.inShop}%` }}
                        />
                      </div>
                    </div>

                    {/* Progress Bar 4: Retired */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-zinc-400 font-semibold">Retired</span>
                        <span className="text-rose-400 font-extrabold">{statusBars.retired}%</span>
                      </div>
                      <div className="h-2.5 bg-zinc-900 rounded-full overflow-hidden border border-zinc-800/50">
                        <div
                          className="h-full bg-rose-500 rounded-full transition-all duration-1000 shadow-[0_0_8px_#f43f5e]"
                          style={{ width: `${statusBars.retired}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Subtitle Info / Mini Footer */}
                <div className="mt-8 pt-4 border-t border-zinc-850 text-center">
                  <p className="text-[11px] text-zinc-500 leading-normal">
                    Operations Status update interval: Live
                  </p>
                </div>
              </div>

            </div>
          </div>
        ) : activeTab === "drivers" ? (
          <div className="flex-1 overflow-y-auto bg-[var(--bg-base)] text-[var(--text-primary)] p-6 md:p-8">
            <DriverManagement onError={(msg) => toast.error(msg)} onSuccess={(msg) => toast.success(msg)} />
          </div>
        ) : activeTab === "trips" ? (
          <div className="flex-1 overflow-y-auto bg-[var(--bg-base)] text-[var(--text-primary)] p-6 md:p-8">
            <TripDispatcherPage />
          </div>
        ) : activeTab === "analytics" ? (
          <div className="flex-1 overflow-y-auto bg-[var(--bg-base)] text-[var(--text-primary)] p-6 md:p-8">
            <AnalyticsDashboard onError={(msg) => toast.error(msg)} onSuccess={(msg) => toast.success(msg)} />
          </div>
        ) : activeTab === "safety" ? (
          <div className="flex-1 overflow-y-auto bg-[var(--bg-base)] text-[var(--text-primary)] p-6 md:p-8">
            <SafetyDashboard onError={(msg) => toast.error(msg)} onSuccess={(msg) => toast.success(msg)} />
          </div>
        ) : activeTab === "settings" ? (
          <div className="flex-1 overflow-y-auto bg-[var(--bg-base)] text-[var(--text-primary)] p-6 md:p-8">
            <SettingsPage />
          </div>
        ) : (
          /* ── Coming Soon tabs default layout ── */
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-[var(--bg-base)]">
            <div className="w-16 h-16 rounded-full bg-[var(--bg-input)] border border-[var(--border)] flex items-center justify-center text-amber-500 mb-4 animate-bounce">
              <Compass size={28} />
            </div>
            <h2 className="text-lg font-bold text-[var(--text-primary)] mb-2">
              {navItems.find((n) => n.id === activeTab)?.label || "Module"} View
            </h2>
            <p className="text-zinc-500 max-w-sm text-sm leading-relaxed mb-6">
              This module displays live fleet records and integrates with your MySQL backend services.
            </p>
            <button
              onClick={() => navigate("/dashboard")}
              className="h-9 px-4 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-semibold text-amber-400 transition-all cursor-pointer"
            >
              Return to Dashboard
            </button>
          </div>
        )}
      </main>

      {/* ── CREATE TRIP MODAL ── */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#121217] border border-zinc-800 rounded-2xl w-full max-w-[460px] shadow-2xl overflow-hidden animate-scale-in">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-zinc-800/60 flex items-center justify-between">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Create New Transit Trip
              </h3>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="p-1 rounded-lg text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50 transition-all"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleCreateTrip} className="p-6 space-y-4">
              {/* Trip Number */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-zinc-400 uppercase tracking-wide">
                  Trip Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. TR009"
                  required
                  value={newTrip.tripNumber}
                  onChange={(e) => setNewTrip({ ...newTrip, tripNumber: e.target.value })}
                  className="h-10 px-3 rounded-lg bg-zinc-900 border border-zinc-800 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500/60 focus:ring-1 focus:ring-amber-500/30"
                />
              </div>

              {/* Vehicle & Driver Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-zinc-400 uppercase tracking-wide">
                    Vehicle Reg
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. TRK-24"
                    value={newTrip.vehicle}
                    onChange={(e) => setNewTrip({ ...newTrip, vehicle: e.target.value })}
                    className="h-10 px-3 rounded-lg bg-zinc-900 border border-zinc-800 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500/60"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-zinc-400 uppercase tracking-wide">
                    Driver Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Marcus"
                    value={newTrip.driver}
                    onChange={(e) => setNewTrip({ ...newTrip, driver: e.target.value })}
                    className="h-10 px-3 rounded-lg bg-zinc-900 border border-zinc-800 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500/60"
                  />
                </div>
              </div>

              {/* Status & ETA */}
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-zinc-400 uppercase tracking-wide">
                    Status
                  </label>
                  <select
                    value={newTrip.status}
                    onChange={(e) => setNewTrip({ ...newTrip, status: e.target.value })}
                    className="h-10 px-3 rounded-lg bg-zinc-900 border border-zinc-800 text-sm text-zinc-300 focus:outline-none focus:border-amber-500/60 appearance-none cursor-pointer"
                  >
                    <option value="Draft">Draft</option>
                    <option value="Dispatched">Dispatched</option>
                    <option value="On Trip">On Trip</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-zinc-400 uppercase tracking-wide">
                    ETA (duration)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 1h 20m"
                    value={newTrip.eta}
                    onChange={(e) => setNewTrip({ ...newTrip, eta: e.target.value })}
                    className="h-10 px-3 rounded-lg bg-zinc-900 border border-zinc-800 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500/60"
                    disabled={newTrip.status === "Completed"}
                  />
                </div>
              </div>

              {/* Type & Region */}
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-zinc-400 uppercase tracking-wide">
                    Vehicle Type
                  </label>
                  <select
                    value={newTrip.type}
                    onChange={(e) => setNewTrip({ ...newTrip, type: e.target.value })}
                    className="h-10 px-3 rounded-lg bg-zinc-900 border border-zinc-800 text-sm text-zinc-300 focus:outline-none appearance-none cursor-pointer"
                  >
                    <option value="Truck">Truck</option>
                    <option value="Van">Van</option>
                    <option value="Mini">Mini</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-zinc-400 uppercase tracking-wide">
                    Region
                  </label>
                  <select
                    value={newTrip.region}
                    onChange={(e) => setNewTrip({ ...newTrip, region: e.target.value })}
                    className="h-10 px-3 rounded-lg bg-zinc-900 border border-zinc-800 text-sm text-zinc-300 focus:outline-none appearance-none cursor-pointer"
                  >
                    <option value="North">North</option>
                    <option value="South">South</option>
                    <option value="East">East</option>
                    <option value="West">West</option>
                  </select>
                </div>
              </div>

              {/* Actions */}
              <div className="pt-4 flex items-center justify-end gap-3 border-t border-zinc-800/60">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="h-10 px-4 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-semibold text-zinc-400 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-10 px-5 rounded-lg bg-amber-500 hover:bg-amber-600 text-black text-xs font-bold transition-all shadow-lg shadow-amber-500/10"
                >
                  Confirm & Dispatch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
