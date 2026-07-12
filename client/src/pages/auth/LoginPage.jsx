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
      heading="Welcome back"
      description="Sign in to your account to continue"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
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
          animationDelay={120}
          {...register("email")}
        />

        {/* Password */}
        <PasswordInput
          label="Password"
          placeholder="Enter your password"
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
          className="flex items-center justify-center gap-8  stagger-item animate-fade-in-up"
          style={{ animationDelay: "240ms" }}
        >
          <Checkbox
            label="Remember me"
            id="rememberMe"
            disabled={isLoading}
            {...register("rememberMe")}
          />
          <Link
            to="/forgot-password"
            className="text-[13px] text-primary-500 hover:text-primary-600 font-semibold transition-colors duration-200 hover:underline underline-offset-2"
          >
            Forgot password?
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
                <span className="animate-pulse-slow">Signing in...</span>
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

      {/* Register Link */}
      <div className="mt-8 text-center stagger-item animate-fade-in-up" style={{ animationDelay: "360ms" }}>
        <p className="text-[14px] text-secondary-500">
          Don&apos;t have an account?{" "}
          <Link
            to="/register"
            className="text-primary-500 hover:text-primary-600 font-semibold transition-colors duration-200 hover:underline underline-offset-2"
          >
            Create account
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
};

export default LoginPage;
