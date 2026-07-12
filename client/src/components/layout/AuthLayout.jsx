import { Truck, MapPin, Clock, Shield, BarChart3, Zap } from "lucide-react";

const features = [
  {
    icon: Truck,
    title: "Fleet Management",
    desc: "Track and manage your entire fleet",
  },
  {
    icon: MapPin,
    title: "Route Optimization",
    desc: "AI-powered route planning",
  },
  {
    icon: Clock,
    title: "Real-time Tracking",
    desc: "Live GPS monitoring",
  },
  {
    icon: Shield,
    title: "Safety Monitoring",
    desc: "Driver safety analytics",
  },
];

/* Inline SVG – abstract transport illustration */
const TransportIllustration = () => (
  <svg
    className="absolute bottom-0 right-0 w-[380px] h-[320px] opacity-[0.07] pointer-events-none"
    viewBox="0 0 380 320"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* Road / route curve */}
    <path
      d="M40 280 C120 280, 160 200, 220 180 S320 140, 360 80"
      stroke="white"
      strokeWidth="3"
      strokeLinecap="round"
      strokeDasharray="8 6"
    />
    <path
      d="M20 300 C100 300, 180 220, 240 200 S340 160, 380 100"
      stroke="white"
      strokeWidth="2"
      strokeLinecap="round"
      opacity="0.5"
    />
    {/* Truck silhouette */}
    <rect x="180" y="155" width="56" height="30" rx="4" fill="white" opacity="0.6" />
    <rect x="236" y="163" width="28" height="22" rx="3" fill="white" opacity="0.5" />
    <circle cx="196" cy="190" r="7" fill="white" opacity="0.4" />
    <circle cx="250" cy="190" r="7" fill="white" opacity="0.4" />
    {/* Location pins */}
    <circle cx="80" cy="120" r="12" fill="white" opacity="0.35" />
    <circle cx="80" cy="117" r="5" fill="white" opacity="0.2" />
    <circle cx="300" cy="60" r="16" fill="white" opacity="0.3" />
    <circle cx="300" cy="56" r="7" fill="white" opacity="0.18" />
    {/* Grid dots */}
    {[0, 1, 2, 3, 4, 5].map((row) =>
      [0, 1, 2, 3, 4, 5, 6].map((col) => (
        <circle
          key={`${row}-${col}`}
          cx={60 + col * 44}
          cy={40 + row * 52}
          r="1.5"
          fill="white"
          opacity="0.15"
        />
      ))
    )}
  </svg>
);

const AuthLayout = ({ children, heading, description }) => {
  return (
    <div className="min-h-screen grid lg:grid-cols-[45fr_55fr]">
      {/* ── Left Panel ── */}
      <div className="hidden lg:flex flex-col bg-gradient-to-br from-primary-600 via-primary-500 to-primary-700 relative overflow-hidden">
        {/* Dot pattern */}
        <div className="absolute inset-0 dot-pattern" />

        {/* Floating shapes */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-24 -right-24 w-[380px] h-[380px] rounded-full bg-white/[0.04] animate-float" />
          <div className="absolute bottom-20 -left-20 w-[280px] h-[280px] rounded-full bg-white/[0.05] animate-float-slow" />
          <div
            className="absolute top-[38%] right-[18%] w-[140px] h-[140px] rounded-full bg-white/[0.03]"
            style={{ animation: "float 6s ease-in-out 1s infinite" }}
          />
          {/* Grid accent */}
          <div
            className="absolute top-0 right-0 w-1/2 h-full opacity-[0.035]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,0.5) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.5) 1px,transparent 1px)",
              backgroundSize: "48px 48px",
            }}
          />
          {/* Transport illustration */}
          <TransportIllustration />
        </div>

        {/* ── Content ── */}
        <div className="relative z-10 flex flex-col justify-between flex-1 px-12 xl:px-14 py-12">
          {/* Logo — top-left with generous padding */}
          <div
            className="flex items-center gap-3 stagger-item animate-fade-in-left"
            style={{ animationDelay: "0ms" }}
          >
            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-lg shadow-black/10">
              <Truck className="w-6 h-6 text-primary-600" strokeWidth={2.2} />
            </div>
            <span className="text-[22px] font-bold tracking-tight">TransitOps</span>
          </div>

          {/* Hero — constrained to 480px */}
          <div className="mt-auto mb-auto max-w-[480px]">
            {/* Heading */}
            <div
              className="mb-10 stagger-item animate-fade-in-left"
              style={{ animationDelay: "80ms" }}
            >
              <h1
                className="font-bold tracking-tight leading-[1.08] mb-5"
                style={{ fontSize: "clamp(40px, 4.5vw, 60px)" }}
              >
                Smart Transport
                <br />
                <span className="text-white/65">Operations Platform</span>
              </h1>
              <p className="text-[16px] text-white/55 leading-relaxed max-w-[400px]">
                Streamline your fleet, optimize routes, and monitor operations
                in real-time with enterprise-grade tools.
              </p>
            </div>

            {/* Feature cards */}
            <div className="space-y-2.5">
              {features.map((feature, i) => (
                <div
                  key={feature.title}
                  className="feature-card stagger-item animate-fade-in-up"
                  style={{ animationDelay: `${180 + i * 70}ms` }}
                >
                  <div className="feature-card-icon">
                    <feature.icon size={20} className="text-white" />
                  </div>
                  <div>
                    <div className="feature-card-text">{feature.title}</div>
                    <div className="feature-card-desc">{feature.desc}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Stats */}
            <div
              className="flex items-center gap-7 mt-7 stagger-item animate-fade-in-up"
              style={{ animationDelay: "500ms" }}
            >
              <div className="flex items-center gap-2">
                <BarChart3 size={15} className="text-white/45" />
                <span className="text-[13px] text-white/55 font-medium">12K+ Fleets</span>
              </div>
              <div className="w-px h-3.5 bg-white/20" />
              <div className="flex items-center gap-2">
                <Zap size={15} className="text-white/45" />
                <span className="text-[13px] text-white/55 font-medium">99.9% Uptime</span>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div
            className="text-[12px] text-white/30 stagger-item animate-fade-in"
            style={{ animationDelay: "600ms" }}
          >
            &copy; 2026 TransitOps. All rights reserved.
          </div>
        </div>
      </div>

      {/* ── Right Panel ── */}
      <div className="w-full flex items-center justify-center p-6 sm:p-8 lg:px-14 lg:py-12 bg-secondary-50 relative">
        {/* Ambient decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-32 -right-32 w-[460px] h-[460px] rounded-full bg-primary-50/[0.25]" />
          <div className="absolute -bottom-24 -left-24 w-[340px] h-[340px] rounded-full bg-primary-50/[0.18]" />
        </div>

        <div className="w-full max-w-[460px] relative z-10">
          {/* Mobile logo */}
          <div className="flex items-center gap-3 mb-10 lg:hidden stagger-item animate-fade-in-up">
            <div className="w-11 h-11 bg-primary-500 rounded-xl flex items-center justify-center shadow-lg shadow-primary-500/20">
              <Truck className="w-6 h-6 text-white" strokeWidth={2.2} />
            </div>
            <span className="text-xl font-bold text-secondary-900 tracking-tight">
              TransitOps
            </span>
          </div>

          {/* Auth card */}
          <div className="glass-card p-8 sm:p-10 animate-slide-up">
            {/* Header */}
            <div
              className="mb-8 stagger-item animate-fade-in-up"
              style={{ animationDelay: "60ms" }}
            >
              <h2 className="text-[26px] font-bold text-secondary-900 tracking-tight leading-tight mb-2">
                {heading}
              </h2>
              <p className="text-[15px] text-secondary-500 leading-relaxed">
                {description}
              </p>
            </div>

            {/* Form */}
            <div>{children}</div>
          </div>

          {/* Footer */}
          <div
            className="mt-8 text-center stagger-item animate-fade-in-up"
            style={{ animationDelay: "400ms" }}
          >
            <p className="text-[13px] text-secondary-400">
              By continuing, you agree to our{" "}
              <a
                href="#"
                className="text-primary-500 hover:text-primary-600 font-medium transition-colors duration-200 underline-offset-2 hover:underline"
              >
                Terms
              </a>{" "}
              and{" "}
              <a
                href="#"
                className="text-primary-500 hover:text-primary-600 font-medium transition-colors duration-200 underline-offset-2 hover:underline"
              >
                Privacy Policy
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
