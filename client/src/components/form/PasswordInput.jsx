import { forwardRef, useState, useCallback } from "react";
import { Eye, EyeOff } from "lucide-react";

const PasswordInput = forwardRef(
  (
    {
      label,
      error,
      helperText,
      required = false,
      disabled = false,
      className = "",
      id,
      leftIcon: LeftIcon,
      animationDelay,
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = useState(false);
    const [isFocused, setIsFocused] = useState(false);
    const inputId = id || props.name || "password";

    const togglePassword = useCallback(() => {
      setShowPassword((prev) => !prev);
    }, []);

    return (
      <div
        className={`flex flex-col gap-1.5 animate-fade-in-up stagger-item ${className}`}
        style={animationDelay ? { animationDelay: `${animationDelay}ms` } : undefined}
      >
        {label && (
          <label
            htmlFor={inputId}
            className="text-[13px] font-semibold text-secondary-800 tracking-wide uppercase"
          >
            {label}
            {required && <span className="text-danger ml-0.5">*</span>}
          </label>
        )}
        <div className="relative">
          {(LeftIcon) && (
            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
              <LeftIcon
                size={18}
                className={`transition-colors duration-200 ${
                  isFocused ? "text-primary-500" : "text-secondary-400"
                }`}
              />
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            type={showPassword ? "text" : "password"}
            disabled={disabled}
            aria-invalid={error ? "true" : "false"}
            aria-describedby={
              error ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined
            }
            aria-required={required}
            {...props}
            onFocus={(e) => {
              setIsFocused(true);
              props.onFocus?.(e);
            }}
            onBlur={(e) => {
              setIsFocused(false);
              props.onBlur?.(e);
            }}
            className={`input-auth ${(LeftIcon) ? "pl-11" : ""} pr-12 ${
              error
                ? "input-error"
                : isFocused
                ? "input-focus"
                : ""
            }`}
          />
          <button
            type="button"
            onClick={togglePassword}
            className={`absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg transition-all duration-200 ${
              showPassword
                ? "text-primary-500 bg-primary-50"
                : "text-secondary-400 hover:text-secondary-600 hover:bg-secondary-100"
            } focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-300`}
            tabIndex={-1}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
          >
            <span className="animate-scale-in" key={showPassword ? "eye-off" : "eye"}>
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </span>
          </button>
        </div>
        {error && (
          <p
            id={`${inputId}-error`}
            className="text-xs text-danger flex items-center gap-1.5 animate-fade-in"
            role="alert"
            aria-live="assertive"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="flex-shrink-0">
              <circle cx="7" cy="7" r="6" stroke="currentColor" strokeWidth="1.5" />
              <path d="M7 4v3.5M7 9.5h.01" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5" />
            </svg>
            {error}
          </p>
        )}
        {!error && helperText && (
          <p
            id={`${inputId}-helper`}
            className="text-xs text-secondary-500 animate-fade-in"
          >
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

PasswordInput.displayName = "PasswordInput";

export default PasswordInput;
