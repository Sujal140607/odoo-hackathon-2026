import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { LogIn, AlertCircle, Mail, Lock } from "lucide-react";
import AuthLayout from "../../components/layout/AuthLayout";
import { Input, PasswordInput, Checkbox } from "../../components/form";
import { loginSchema } from "../../validations/auth";
import { authAPI } from "../../api/endpoints/auth";
import useAuthStore from "../../stores/useAuthStore";

const LoginPage = () => {
  const navigate = useNavigate();
  const { setUser, setToken } = useAuthStore();
  const [shakeError, setShakeError] = useState(false);

  const savedEmail = localStorage.getItem("rememberedEmail") || "";

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: savedEmail,
      password: "",
      rememberMe: !!savedEmail,
    },
  });

  const loginMutation = useMutation({
    mutationFn: authAPI.login,
    onSuccess: (response) => {
      const { user, token } = response.data.data;
      setUser(user);
      setToken(token);
      toast.success("Welcome back!", { icon: "👋", duration: 2000 });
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
          error.response?.data?.message || "Login failed. Please try again.";
        toast.error(message);
      }
      setShakeError(true);
      setTimeout(() => setShakeError(false), 400);
    },
  });
  const onSubmit = (data) => {
    if (data.rememberMe) {
      localStorage.setItem("rememberedEmail", data.email);
    } else {
      localStorage.removeItem("rememberedEmail");
    }
    const loginData = { ...data };
    delete loginData.rememberMe;
    loginMutation.mutate(loginData);
  };
  const isLoading = loginMutation.isPending || isSubmitting;

  return (
    <AuthLayout
      heading="Transitops"
      description="Operations Hub Login"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        {/* Email */}
        <Input
          label="Email Address"
          type="email"
          placeholder="name@company.com"
          autoComplete="email"
          required
          disabled={isLoading}
          error={errors.email?.message}
          leftIcon={Mail}
          animationDelay={120}
          {...register("email")}
        />

        {/* Password */}
        <PasswordInput
          label="Password"
          placeholder="••••••••"
          autoComplete="current-password"
          required
          disabled={isLoading}
          error={errors.password?.message}
          leftIcon={Lock}
          animationDelay={180}
          {...register("password")}
        />

        {/* Remember Me & Forgot Password */}
        <div
          className="flex items-center justify-between stagger-item animate-fade-in-up"
          style={{ animationDelay: "240ms" }}
        >
          <Checkbox
            label="Stay logged in for 30 days"
            id="rememberMe"
            disabled={isLoading}
            {...register("rememberMe")}
          />
          <Link
            to="/forgot-password"
            className="text-[12px] text-teal-600 hover:text-teal-700 font-bold transition-colors duration-200 hover:underline"
          >
            Forgot Password?
          </Link>
        </div>

        {/* Error Message */}
        {loginMutation.isError && (
          <div
            className={`flex items-start gap-3 p-4 rounded-xl bg-danger-light/60 border border-danger/20 text-danger text-sm error-banner ${
              shakeError ? "animate-shake" : ""
            }`}
            role="alert"
            aria-live="assertive"
          >
            <AlertCircle size={18} className="flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-[13px]">Login failed</p>
              <p className="text-[12px] mt-0.5 opacity-80">
                {loginMutation.error.response?.data?.message ||
                  "Invalid email or password. Please try again."}
              </p>
            </div>
          </div>
        )}

        {/* Submit Button */}
        <div className="stagger-item animate-fade-in-up" style={{ animationDelay: "300ms" }}>
          <button
            type="submit"
            className="w-full h-11 bg-primary hover:bg-primary-light text-white font-bold rounded-lg flex items-center justify-center gap-2 shadow-sm transition-all active:scale-[0.98] cursor-pointer animate-fade-in"
            disabled={isLoading}
            aria-busy={isLoading}
          >
            {isLoading ? (
              <>
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span className="animate-pulse">Signing in...</span>
              </>
            ) : (
              <>
                Sign In
                <LogIn size={18} />
              </>
            )}
          </button>
        </div>
      </form>

      {/* Divider */}
      <div className="relative my-6 stagger-item animate-fade-in-up" style={{ animationDelay: "330ms" }}>
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-[var(--border)]"></div>
        </div>
        <div className="relative flex justify-center text-[10px] uppercase font-bold tracking-wider text-[var(--text-secondary)]">
          <span className="bg-[var(--bg-surface)] px-3">Enterprise SSO</span>
        </div>
      </div>

      {/* SSO Option */}
      <div className="stagger-item animate-fade-in-up" style={{ animationDelay: "360ms" }}>
        <button 
          type="button" 
          className="w-full h-11 border border-[var(--border)] bg-[var(--bg-input)] hover:bg-[var(--bg-card-hover)] text-[var(--text-primary)] font-bold text-xs rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer"
        >
          Continue with Microsoft Azure
        </button>
      </div>

      {/* Register Link */}
      <div className="mt-8 text-center stagger-item animate-fade-in-up" style={{ animationDelay: "390ms" }}>
        <p className="text-[14px] text-[var(--text-secondary)]">
          Don&apos;t have an account yet?{" "}
          <Link
            to="/register"
            className="text-teal-600 hover:text-teal-700 font-bold transition-colors duration-200 hover:underline"
          >
            Request Access
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
};

export default LoginPage;
