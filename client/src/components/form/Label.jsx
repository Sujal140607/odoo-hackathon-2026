const Label = ({ children, required = false, htmlFor, className = "" }) => {
  return (
    <label
      htmlFor={htmlFor}
      className={`text-sm font-medium text-secondary-700 ${className}`}
    >
      {children}
      {required && <span className="text-danger ml-1">*</span>}
    </label>
  );
};

export default Label;
