import * as z from "zod"; 

const nameField = z
  .string()
  .trim()
  .min(2, "The full name must contain at least 2 characters.")
  .max(100, "The full name must not exceed 100 characters.");

const emailField = z
  .email("Invalid email format")
  .trim()
  .toLowerCase();

const newPasswordField = z
  .string()
  .min(8, "The password must be at least 8 characters long.")
  .max(128, "Password is too long");

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Please enter your password."),
});

export const registerApiSchema = z.object({
  name: nameField,
  email: emailField,
  password: newPasswordField,
});

export const registerSchema = registerApiSchema
  .extend({
    confirmPassword: z.string().min(1, "Please confirm your password."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "The password and the password confirmation do not match.",
    path: ["confirmPassword"],
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type LoginApiInput = LoginInput;
export type RegisterApiInput = z.infer<typeof registerApiSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;