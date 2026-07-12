import { forwardRef, useState } from "react";
import { Check } from "lucide-react";

const Checkbox = forwardRef(
  (
    {
      label,
      error,
      disabled = false,
      className = "",
      id,
      animationDelay,
      ...props
    },
    ref
  ) => {
    const checkboxId = id || props.name;
    const [isHovered, setIsHovered] = useState(false);

    return (
      <div
        className={`flex flex-col gap-1.5 animate-fade-in-up stagger-item ${className}`}
        style={animationDelay ? { animationDelay: `${animationDelay}ms` } : undefined}
      >
        <label
          htmlFor={checkboxId}
          className={`flex items-center gap-3 cursor-pointer group ${
            disabled ? "opacity-60 cursor-not-allowed" : ""
          }`}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          <div className="relative">
            <input
              ref={ref}
              id={checkboxId}
              type="checkbox"
              className="sr-only peer"
              disabled={disabled}
              aria-invalid={error ? "true" : "false"}
              {...props}
            />
            <div
              className={`w-5 h-5 border-2 rounded-md transition-all duration-200 ${
                isHovered && !disabled ? "border-primary-400" : "border-secondary-300"
              } peer-checked:border-primary-500 peer-checked:bg-primary-500 peer-focus:ring-2 peer-focus:ring-primary-200`}
            />
            <Check
              size={12}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-white opacity-0 peer-checked:opacity-100 transition-all duration-200 pointer-events-none peer-checked:animate-scale-in"
            />
          </div>
          {label && (
            <span className="text-sm text-secondary-700 transition-colors duration-200 group-hover:text-secondary-900">
              {label}
            </span>
          )}
        </label>
        {error && (
          <p className="text-xs text-danger flex items-center gap-1 animate-fade-in" role="alert">
            <svg
              width="12"
              height="12"
              viewBox="0 0 12 12"
              fill="none"
              className="flex-shrink-0"
            >
              <circle cx="6" cy="6" r="5.5" stroke="currentColor" />
              <path d="M6 3.5v3M6 8h.005" stroke="currentColor" strokeLinecap="round" />
            </svg>
            {error}
          </p>
        )}
      </div>
    );
  }
);

Checkbox.displayName = "Checkbox";

export default Checkbox;
