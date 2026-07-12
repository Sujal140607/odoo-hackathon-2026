import { z } from "zod";

// ----------------------------------------
// Reusable Validators
// ----------------------------------------

export const emailValidator = z
  .string()
  .min(1, "Email is required")
  .email("Please enter a valid email address")
  .toLowerCase()
  .trim();

export const passwordValidator = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
  .regex(/[a-z]/, "Password must contain at least one lowercase letter")
  .regex(/[0-9]/, "Password must contain at least one number")
  .regex(
    /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/,
    "Password must contain at least one special character"
  );

export const nameValidator = z
  .string()
  .min(1, "Name is required")
  .min(3, "Name must be at least 3 characters")
  .max(100, "Name must be less than 100 characters")
  .trim();

export const roleValidator = z.enum(
  ["ADMIN", "FLEET_MANAGER", "DRIVER", "SAFETY_OFFICER", "FINANCIAL_ANALYST"],
  {
    errorMap: () => ({ message: "Please select a valid role" }),
  }
);

// ----------------------------------------
// Login Schema
// ----------------------------------------

export const loginSchema = z.object({
  email: emailValidator,
  password: z.string().min(1, "Password is required"),
});

// ----------------------------------------
// Register Schema
// ----------------------------------------

export const registerSchema = z
  .object({
    fullName: nameValidator,
    email: emailValidator,
    password: passwordValidator,
    confirmPassword: z.string().min(1, "Please confirm your password"),
    role: roleValidator,
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

// ----------------------------------------
// Type Exports (for TypeScript)
// ----------------------------------------

/**
 * @typedef {Object} LoginFormData
 * @property {string} email
 * @property {string} password
 */

/**
 * @typedef {Object} RegisterFormData
 * @property {string} fullName
 * @property {string} email
 * @property {string} password
 * @property {string} confirmPassword
 * @property {string} role
 */
