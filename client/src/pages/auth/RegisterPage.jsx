import { useState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { UserPlus, AlertCircle, Mail, Lock, User, ChevronDown, Check, Compass, Shield, BarChart3, Truck } from "lucide-react";
import AuthLayout from "../../components/layout/AuthLayout";
import { Input, PasswordInput } from "../../components/form";
import PasswordStrengthIndicator from "../../components/form/PasswordStrengthIndicator";
import { registerSchema } from "../../validations/auth";
import { authAPI } from "../../api/endpoints/auth";
import useAuthStore from "../../stores/useAuthStore";

const roles = [
  { value: "ADMIN", label: "Admin", icon: User, desc: "System settings & user roles" },
  { value: "FLEET_MANAGER", label: "Fleet Manager", icon: Truck, desc: "Manage vehicles & drivers" },
  { value: "DRIVER", label: "Driver", icon: Compass, desc: "Log trips & route tasks" },
  { value: "SAFETY_OFFICER", label: "Safety Officer", icon: Shield, desc: "Safety monitoring & reports" },
  { value: "FINANCIAL_ANALYST", label: "Financial Analyst", icon: BarChart3, desc: "Review costs & fuel logs" },
];

const RegisterPage = () => {
  const navigate = useNavigate();
  const { setUser, setToken } = useAuthStore();
  const [shakeError, setShakeError] = useState(false);
  const [isRoleOpen, setIsRoleOpen] = useState(false);
  const dropdownRef = useRef(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
      role: "DRIVER",
    },
  });

  const password = watch("password");
  const selectedRole = watch("role");

  // Handle click outside custom dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsRoleOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const registerMutation = useMutation({
    mutationFn: authAPI.register,
    onSuccess: (response) => {
      const { user, token } = response.data.data;
      setUser(user);
      setToken(token);
      toast.success("Account created!", { icon: "🎉", duration: 2000 });
      setTimeout(() => navigate("/dashboard"), 600);
    },
    onError: (error) => {
      const serverErrors = error.response?.data?.errors;
      if (serverErrors && Array.isArray(serverErrors)) {
        serverErrors.forEach((err) => {
          setError(err.field, { type: "server", message: err.message });
        });
      } else {
        const message =
          error.response?.data?.message || "Registration failed. Please try again.";
        toast.error(message);
      }
      setShakeError(true);
      setTimeout(() => setShakeError(false), 400);
    },
  });

  const onSubmit = (data) => {
    const registerData = { ...data };
    delete registerData.confirmPassword;
    registerMutation.mutate(registerData);
  };

  const isLoading = registerMutation.isPending || isSubmitting;

  return (
    <AuthLayout
      heading="Create an account"
      description="Get started with TransitOps in seconds"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        {/* Full Name */}
        <Input
          label="Full Name"
          type="text"
          placeholder="John Doe"
          autoComplete="name"
          required
          disabled={isLoading}
          error={errors.fullName?.message}
          leftIcon={User}
          animationDelay={120}
          {...register("fullName")}
        />

        {/* Email */}
        <Input
          label="Email"
          type="email"
          placeholder="name@company.com"
          autoComplete="email"
          required
          disabled={isLoading}
          error={errors.email?.message}
          leftIcon={Mail}
          animationDelay={180}
          {...register("email")}
        />

        {/* Password */}
        <div
          className="stagger-item animate-fade-in-up"
          style={{ animationDelay: "240ms" }}
        >
          <PasswordInput
            label="Password"
            placeholder="Create a strong password"
            autoComplete="new-password"
            required
            disabled={isLoading}
            error={errors.password?.message}
            leftIcon={Lock}
            {...register("password")}
          />
          <div className="mt-2.5">
            <PasswordStrengthIndicator password={password} />
          </div>
        </div>

        {/* Confirm Password */}
        <PasswordInput
          label="Confirm Password"
          placeholder="Confirm your password"
          autoComplete="new-password"
          required
          disabled={isLoading}
          error={errors.confirmPassword?.message}
          leftIcon={Lock}
          animationDelay={300}
          {...register("confirmPassword")}
        />

        {/* Role Selector */}
        <div
          ref={dropdownRef}
          className="flex flex-col gap-1.5 stagger-item animate-fade-in-up"
          style={{ animationDelay: "360ms" }}
        >
          <label className="text-[13px] font-semibold text-secondary-800 tracking-wide uppercase">
            Role
          </label>
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsRoleOpen(!isRoleOpen)}
              disabled={isLoading}
              className={`input-auth w-full text-left flex items-center justify-between cursor-pointer focus:outline-none ${
                errors.role ? "input-error" : isRoleOpen ? "input-focus" : ""
              }`}
            >
              <div className="flex items-center gap-3">
                {(() => {
                  const CurrentIcon = roles.find((r) => r.value === selectedRole)?.icon || User;
                  return <CurrentIcon size={18} className="text-primary-500" />;
                })()}
                <span className="text-secondary-800 font-medium">
                  {roles.find((r) => r.value === selectedRole)?.label || "Select Role"}
                </span>
              </div>
              <ChevronDown
                size={18}
                className={`text-secondary-400 transition-transform duration-200 ${
                  isRoleOpen ? "rotate-180 text-primary-500" : ""
                }`}
              />
            </button>

            {/* Hidden Input for React Hook Form integration */}
            <input type="hidden" {...register("role")} />

            {isRoleOpen && (
              <div className="absolute z-50 mt-1.5 w-full bg-white border border-secondary-200 rounded-xl shadow-xl overflow-hidden animate-scale-in py-1">
                {roles.map((role) => {
                  const RoleIcon = role.icon;
                  const isSelected = selectedRole === role.value;
                  return (
                    <button
                      key={role.value}
                      type="button"
                      onClick={() => {
                        setValue("role", role.value, { shouldValidate: true });
                        setIsRoleOpen(false);
                      }}
                      className={`w-full text-left px-4 py-2.5 flex items-center justify-between transition-colors duration-150 hover:bg-secondary-50 ${
                        isSelected ? "bg-primary-50/50" : ""
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`p-1.5 rounded-lg ${isSelected ? "bg-primary-100 text-primary-600" : "bg-secondary-100 text-secondary-500"}`}>
                          <RoleIcon size={16} />
                        </div>
                        <div className="flex flex-col">
                          <span className={`text-[13.5px] font-semibold ${isSelected ? "text-primary-700" : "text-secondary-800"}`}>
                            {role.label}
                          </span>
                          <span className="text-[11px] text-secondary-500 font-normal leading-none mt-0.5">
                            {role.desc}
                          </span>
                        </div>
                      </div>
                      {isSelected && <Check size={16} className="text-primary-500 flex-shrink-0" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
          {errors.role && (
            <p className="text-xs text-danger flex items-center gap-1.5 animate-fade-in" role="alert">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="flex-shrink-0">
                <circle cx="7" cy="7" r="6" stroke="currentColor" strokeWidth="1.5" />
                <path d="M7 4v3.5M7 9.5h.01" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5" />
              </svg>
              {errors.role.message}
            </p>
          )}
        </div>

        {/* Error Message */}
        {registerMutation.isError && (
          <div
            className={`flex items-start gap-3 p-4 rounded-xl bg-danger-light/60 border border-danger/20 text-danger text-sm error-banner ${
              shakeError ? "animate-shake" : ""
            }`}
            role="alert"
            aria-live="assertive"
          >
            <AlertCircle size={18} className="flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-[13px]">Registration failed</p>
              <p className="text-[12px] mt-0.5 opacity-80">
                {registerMutation.error.response?.data?.message ||
                  "Could not create your account. Please try again."}
              </p>
            </div>
          </div>
        )}

        {/* Submit Button */}
        <div className="stagger-item animate-fade-in-up" style={{ animationDelay: "420ms" }}>
          <button
            type="submit"
            className="btn-auth"
            disabled={isLoading}
            aria-busy={isLoading}
          >
            {isLoading ? (
              <>
                <svg className="animate-spin" width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span className="animate-pulse-slow">Creating account...</span>
              </>
            ) : (
              <>
                Create Account
                <UserPlus size={18} />
              </>
            )}
          </button>
        </div>
      </form>

      {/* Login Link */}
      <div className="mt-8 text-center stagger-item animate-fade-in-up" style={{ animationDelay: "480ms" }}>
        <p className="text-[14px] text-secondary-500">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-primary-500 hover:text-primary-600 font-semibold transition-colors duration-200 hover:underline underline-offset-2"
          >
            Sign in
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
};

export default RegisterPage;
