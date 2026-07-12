import React, { useState } from 'react';
import { 
  TrendingUp, 
  Users, 
  ShieldAlert, 
  Car, 
  Route, 
  Wrench, 
  Bell, 
  AlertCircle, 
  CheckCircle,
  Menu,
  X,
  Plus
} from 'lucide-react';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import DriverManagement from './components/DriverManagement';
import SafetyDashboard from './components/SafetyDashboard';

const App = () => {
  const [activeTab, setActiveTab] = useState('analytics');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notification, setNotification] = useState(null);

  const triggerNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 4500);
  };

  const renderActiveComponent = () => {
    switch (activeTab) {
      case 'analytics':
        return (
          <AnalyticsDashboard 
            onError={(msg) => triggerNotification(msg, 'error')}
            onSuccess={(msg) => triggerNotification(msg, 'success')}
          />
        );
      case 'drivers':
        return (
          <DriverManagement 
            onError={(msg) => triggerNotification(msg, 'error')}
            onSuccess={(msg) => triggerNotification(msg, 'success')}
          />
        );
      case 'safety':
        return (
          <SafetyDashboard 
            onError={(msg) => triggerNotification(msg, 'error')}
            onSuccess={(msg) => triggerNotification(msg, 'success')}
          />
        );
      case 'vehicles':
      case 'trips':
      case 'maintenance':
        return (
          <div className="bg-white border border-zinc-200 rounded-2xl p-8 text-center max-w-lg mx-auto mt-12 shadow-sm">
            <Car className="mx-auto text-primary/60 mb-4 animate-pulse" size={48} />
            <h3 className="text-lg font-bold text-zinc-900 mb-2">Module Managed by Integration Team</h3>
            <p className="text-zinc-500 text-sm">
              This module (Vehicles, Trips, or Maintenance) is actively being integrated by your teammate. 
              The MySQL backend and Prisma tables are fully provisioned and ready for their commit push.
            </p>
          </div>
        );
      default:
        return <div className="text-zinc-800 text-center py-20">View not found.</div>;
    }
  };

  const navItems = [
    { id: 'analytics', label: 'Analytics & ROI', icon: TrendingUp, section: 'reporting' },
    { id: 'drivers', label: 'Drivers Directory', icon: Users, section: 'operations' },
    { id: 'safety', label: 'Safety & Compliance', icon: ShieldAlert, section: 'operations' },
    { id: 'vehicles', label: 'Vehicles Registry', icon: Car, section: 'operations' },
    { id: 'trips', label: 'Trip Operations', icon: Route, section: 'operations' },
    { id: 'maintenance', label: 'Maintenance Logs', icon: Wrench, section: 'operations' },
  ];

  return (
    <div className="min-h-screen bg-background-custom text-zinc-800 flex flex-col font-sans antialiased selection:bg-primary-light selection:text-white">
      {/* Toast Notifications */}
      {notification && (
        <div className="fixed top-4 right-4 z-50 animate-fade-in flex items-center gap-3 px-4 py-3 rounded-xl border shadow-xl bg-white text-sm max-w-sm border-zinc-200">
          {notification.type === 'success' ? (
            <CheckCircle className="text-emerald-500 flex-shrink-0" size={18} />
          ) : (
            <AlertCircle className="text-rose-500 flex-shrink-0" size={18} />
          )}
          <span className="text-zinc-700 font-medium">{notification.message}</span>
        </div>
      )}

      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-zinc-200 h-16 flex items-center justify-between px-6 shadow-sm">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-1.5 hover:bg-zinc-100 rounded-lg text-zinc-600 hover:text-zinc-900"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center font-bold text-white shadow-md shadow-primary/20">
              <span className="text-sm tracking-tighter">TO</span>
            </div>
            <span className="font-bold text-lg tracking-tight text-zinc-900">TransitOps</span>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-emerald-50 border border-emerald-200 rounded-full text-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
            <span className="text-emerald-700 font-semibold">MySQL Connected</span>
          </div>
          <button className="p-2 text-zinc-500 hover:text-zinc-800 hover:bg-zinc-100 rounded-lg transition-colors">
            <Bell size={18} />
          </button>
          <div className="h-8 w-[1px] bg-zinc-200"></div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-zinc-500 hidden sm:inline">Fleet Administrator</span>
            <div className="w-8 h-8 rounded-full bg-primary-light flex items-center justify-center font-bold text-xs text-white shadow-sm">
              AD
            </div>
          </div>
        </div>
      </header>

      <div className="flex flex-1 relative">
        {/* Left Sidebar (Desktop Odoo Style) */}
        <aside className="hidden md:flex flex-col w-64 bg-primary flex-shrink-0 py-6 px-3 text-white shadow-md space-y-6">
          <div className="space-y-1">
            <div className="px-3 text-[10px] font-bold text-white/50 uppercase tracking-wider mb-2">Operations</div>
            {navItems.filter(item => item.section === 'operations').map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                    isActive 
                      ? 'bg-white/15 text-white shadow-sm border-l-4 border-accent-teal pl-3.5' 
                      : 'text-white/70 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Icon size={18} className={isActive ? 'text-white' : 'text-white/60'} />
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="space-y-1 border-t border-white/10 pt-4">
            <div className="px-3 text-[10px] font-bold text-white/50 uppercase tracking-wider mb-2">Reports & Analytics</div>
            {navItems.filter(item => item.section === 'reporting').map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                    isActive 
                      ? 'bg-white/15 text-white shadow-sm border-l-4 border-accent-teal pl-3.5' 
                      : 'text-white/70 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Icon size={18} className={isActive ? 'text-white' : 'text-white/60'} />
                  {item.label}
                </button>
              );
            })}
          </div>
          
          <div className="mt-auto px-2">
            <div className="bg-white/10 rounded-xl p-3 border border-white/10">
              <span className="text-[10px] text-white/60 uppercase font-bold tracking-wider block mb-1">System Health</span>
              <div className="flex items-center gap-1.5 text-xs text-white">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                All Modules Active
              </div>
            </div>
          </div>
        </aside>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-30 md:hidden bg-primary p-6 pt-20 text-white flex flex-col">
            <div className="space-y-6">
              <div className="space-y-1">
                <div className="text-[10px] font-bold text-white/50 uppercase tracking-wider mb-2">Operations</div>
                {navItems.filter(item => item.section === 'operations').map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 py-3 border-b border-white/10 text-base font-semibold ${
                        activeTab === item.id ? 'text-white' : 'text-white/70'
                      }`}
                    >
                      <Icon size={20} />
                      {item.label}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-1">
                <div className="text-[10px] font-bold text-white/50 uppercase tracking-wider mb-2">Reports</div>
                {navItems.filter(item => item.section === 'reporting').map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 py-3 border-b border-white/10 text-base font-semibold ${
                        activeTab === item.id ? 'text-white' : 'text-white/70'
                      }`}
                    >
                      <Icon size={20} />
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Main Content Pane */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto max-w-7xl mx-auto w-full">
          {renderActiveComponent()}
        </main>
      </div>
    </div>
  );
};

export default App;
