import { AlertCircle } from "lucide-react";

const ErrorMessage = ({ children, id, className = "" }) => {
  if (!children) return null;

  return (
    <p
      id={id}
      className={`flex items-center gap-1.5 text-xs text-danger ${className}`}
      role="alert"
    >
      <AlertCircle size={14} />
      {children}
    </p>
  );
};

export default ErrorMessage;
