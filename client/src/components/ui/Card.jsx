const Card = ({
  children,
  className = "",
  compact = false,
  elevated = false,
  bordered = false,
}) => {
  return (
    <div
      className={`card ${compact ? "card-compact" : ""} ${
        elevated ? "card-elevated" : ""
      } ${bordered ? "card-bordered" : ""} ${className}`}
    >
      {children}
    </div>
  );
};

export const CardHeader = ({ children, className = "" }) => {
  return <div className={`card-header ${className}`}>{children}</div>;
};

export const CardBody = ({ children, className = "" }) => {
  return <div className={`card-body ${className}`}>{children}</div>;
};

export const CardFooter = ({ children, className = "" }) => {
  return <div className={`card-footer ${className}`}>{children}</div>;
};

export default Card;
