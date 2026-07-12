import { Loader2 } from "lucide-react";

const sizes = {
  sm: "w-4 h-4",
  md: "w-6 h-6",
  lg: "w-8 h-8",
};

const Spinner = ({ size = "md", className = "" }) => {
  return (
    <div className="inline-flex items-center justify-center" role="status" aria-label="Loading">
      <Loader2
        className={`animate-spin text-primary-500 ${sizes[size]} ${className}`}
      />
      <span className="sr-only">Loading...</span>
    </div>
  );
};

export const FullPageSpinner = () => {
  return (
    <div
      className="fixed inset-0 flex items-center justify-center bg-secondary-50/80 backdrop-blur-sm z-50 animate-fade-in"
      role="alert"
      aria-live="assertive"
    >
      <div className="flex flex-col items-center gap-4 animate-scale-in">
        <div className="relative">
          <Spinner size="lg" />
          <div className="absolute inset-0 rounded-full animate-spin-glow" />
        </div>
        <p className="text-sm text-secondary-600 font-medium animate-pulse-slow">
          Loading...
        </p>
      </div>
    </div>
  );
};

export default Spinner;
