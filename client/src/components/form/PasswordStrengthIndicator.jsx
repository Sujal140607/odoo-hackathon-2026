import { Check, X } from "lucide-react";

const PasswordStrengthIndicator = ({ password = "" }) => {
  const requirements = [
    { label: "At least 8 characters", test: (p) => p.length >= 8 },
    { label: "One uppercase letter", test: (p) => /[A-Z]/.test(p) },
    { label: "One lowercase letter", test: (p) => /[a-z]/.test(p) },
    { label: "One number", test: (p) => /[0-9]/.test(p) },
    { label: "One special character", test: (p) => /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(p) },
  ];

  const passedCount = requirements.filter((r) => r.test(password)).length;
  const strength = passedCount;

  const strengthConfig = {
    0: { label: "", color: "bg-secondary-200", width: "0%", textColor: "text-secondary-500" },
    1: { label: "Very Weak", color: "bg-danger", width: "20%", textColor: "text-danger" },
    2: { label: "Weak", color: "bg-danger", width: "40%", textColor: "text-danger" },
    3: { label: "Fair", color: "bg-warning", width: "60%", textColor: "text-yellow-600" },
    4: { label: "Good", color: "bg-info", width: "80%", textColor: "text-info" },
    5: { label: "Strong", color: "bg-success", width: "100%", textColor: "text-success" },
  };

  if (!password) return null;

  return (
    <div className="space-y-3 animate-fade-in">
      {/* Strength Bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-xs text-secondary-600">Password strength</span>
          <span
            className={`text-xs font-semibold transition-colors duration-300 ${strengthConfig[strength].textColor}`}
          >
            {strengthConfig[strength].label}
          </span>
        </div>
        <div className="h-1.5 bg-secondary-200 rounded-full overflow-hidden">
          <div
            className={`h-full ${strengthConfig[strength].color} rounded-full transition-all duration-500 ease-out`}
            style={{ width: strengthConfig[strength].width }}
          />
        </div>
      </div>

      {/* Requirements List */}
      <div className="space-y-1">
        {requirements.map((req, index) => {
          const passed = req.test(password);
          return (
            <div
              key={index}
              className={`flex items-center gap-2 transition-all duration-300 ${
                passed ? "animate-fade-in" : ""
              }`}
              style={{ animationDelay: `${index * 50}ms` }}
            >
              {passed ? (
                <span className="animate-icon-bounce">
                  <Check size={14} className="text-success" />
                </span>
              ) : (
                <X size={14} className="text-secondary-400" />
              )}
              <span
                className={`text-xs transition-colors duration-200 ${
                  passed ? "text-success font-medium" : "text-secondary-500"
                }`}
              >
                {req.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default PasswordStrengthIndicator;
