import { Truck, LayoutGrid, Activity } from "lucide-react";

const AuthLayout = ({ children, heading, description }) => {
  return (
    <div className="min-h-screen grid lg:grid-cols-[45fr_55fr] bg-[var(--bg-base)] text-[var(--text-primary)] font-sans">
      {/* ── Left Panel (Desktop Branding) ── */}
      <div 
        className="hidden lg:flex flex-col justify-between p-12 relative overflow-hidden"
        style={{
          backgroundColor: "#57344f",
          backgroundImage: "radial-gradient(at 0% 0%, #714b67 0px, transparent 50%), radial-gradient(at 100% 100%, #017e84 0px, transparent 50%)"
        }}
      >
        {/* Logo / Brand Header */}
        <div className="flex items-center gap-3 relative z-10 animate-fade-in">
          <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-lg">
            <Truck className="w-6 h-6 text-[#57344f]" strokeWidth={2.5} />
          </div>
          <span className="text-2xl font-black text-white tracking-tight">TransitOps</span>
        </div>

        {/* Hero Copy */}
        <div className="my-auto max-w-[480px] relative z-10">
          <h1 className="text-5xl font-black text-white tracking-tight leading-[1.1] mb-6">
            Master your fleet logistics.
          </h1>
          <p className="text-lg text-white/80 leading-relaxed">
            Join the global standard for transit operations. Scalable, efficient, and built for modern infrastructure managers.
          </p>

          {/* Features list */}
          <div className="space-y-6 mt-12">
            <div className="flex items-start gap-4">
              <div className="bg-white/10 p-2.5 rounded-lg border border-white/15 text-white">
                <LayoutGrid size={20} />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Modular Workflow</h3>
                <p className="text-sm text-white/70 mt-0.5">Customizable modules for every operational need.</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="bg-white/10 p-2.5 rounded-lg border border-white/15 text-white">
                <Activity size={20} />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Live Analytics</h3>
                <p className="text-sm text-white/70 mt-0.5">Real-time data streaming for instant decision making.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10 text-xs text-white/50 border-t border-white/10 pt-4">
          &copy; 2026 TransitOps Systems Inc. All rights reserved.
        </div>
      </div>

      {/* ── Right Panel (Form panel) ── */}
      <div className="w-full flex items-center justify-center p-6 sm:p-10 lg:p-16 bg-[var(--bg-base)] relative">
        {/* Ambient atmospheric background glows */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20">
          <div className="absolute -top-[10%] -left-[5%] w-[40%] h-[40%] bg-purple-500/30 rounded-full blur-[120px]" />
          <div className="absolute -bottom-[10%] -right-[5%] w-[40%] h-[40%] bg-teal-500/30 rounded-full blur-[120px]" />
        </div>

        <div className="w-full max-w-[460px] relative z-10">
          {/* Mobile brand logo (visible only on mobile) */}
          <div className="flex items-center gap-3 mb-8 lg:hidden">
            <div className="w-10 h-10 bg-primary-500 rounded-xl flex items-center justify-center shadow-lg">
              <Truck className="w-5 h-5 text-white" strokeWidth={2.2} />
            </div>
            <span className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
              TransitOps
            </span>
          </div>

          {/* Form Content container card */}
          <div className="bg-[var(--bg-surface)] border border-[var(--border)] p-8 sm:p-10 rounded-2xl shadow-xl">
            {/* Header */}
            <div className="mb-6">
              <h2 className="text-2xl font-black tracking-tight text-[var(--text-primary)] mb-1.5">
                {heading}
              </h2>
              <p className="text-sm text-[var(--text-secondary)] font-medium">
                {description}
              </p>
            </div>

            {children}
          </div>

          {/* Policy footer */}
          <footer className="mt-8 flex justify-center gap-4 text-xs text-[var(--text-secondary)]">
            <a href="#" className="hover:text-[var(--text-primary)] transition-colors">Privacy Policy</a>
            <span className="text-zinc-300 dark:text-zinc-700">|</span>
            <a href="#" className="hover:text-[var(--text-primary)] transition-colors">Terms of Service</a>
            <span className="text-zinc-300 dark:text-zinc-700">|</span>
            <a href="#" className="hover:text-[var(--text-primary)] transition-colors">Support</a>
          </footer>
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
