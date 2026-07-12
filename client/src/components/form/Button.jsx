import { forwardRef, useState } from "react";
import { Loader2 } from "lucide-react";

const variants = {
  primary: "btn-primary",
  secondary: "btn-secondary",
  outline: "btn-outline",
  ghost: "btn-ghost",
  danger: "btn-danger",
  success: "btn-success",
};

const sizes = {
  sm: "btn-sm",
  md: "",
  lg: "btn-lg",
};

const Button = forwardRef(
  (
    {
      children,
      variant = "primary",
      size = "md",
      isLoading = false,
      disabled = false,
      fullWidth = false,
      icon: Icon,
      iconPosition = "left",
      className = "",
      animationDelay,
      ...props
    },
    ref
  ) => {
    const [isPressed, setIsPressed] = useState(false);

    return (
      <button
        ref={ref}
        className={`btn ${variants[variant]} ${sizes[size]} ${
          fullWidth ? "w-full" : ""
        } ${isLoading ? "relative overflow-hidden" : ""} ${
          isPressed ? "scale-[0.98]" : ""
        } animate-fade-in-up stagger-item ${className}`}
        style={{
          ...(animationDelay ? { animationDelay: `${animationDelay}ms` } : {}),
          transition: "all 0.2s cubic-bezier(0.16, 1, 0.3, 1)",
        }}
        disabled={disabled || isLoading}
        aria-busy={isLoading}
        aria-disabled={disabled || isLoading}
        onMouseDown={() => setIsPressed(true)}
        onMouseUp={() => setIsPressed(false)}
        onMouseLeave={() => setIsPressed(false)}
        {...props}
      >
        {isLoading ? (
          <span className="flex items-center gap-2">
            <Loader2 className="animate-spin" size={16} />
            <span className="animate-pulse-slow">{children}</span>
          </span>
        ) : (
          <>
            {Icon && iconPosition === "left" && <Icon size={16} />}
            {children}
            {Icon && iconPosition === "right" && <Icon size={16} />}
          </>
        )}
      </button>
    );
  }
);

Button.displayName = "Button";

export default Button;
