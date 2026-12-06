// src/features/auth/index.ts
"use client";

// Components
export { AuthShell } from "./components/AuthShell";
export { LoginForm } from "./components/LoginForm";
export { RegisterForm } from "./components/RegisterForm";
export { GoogleButton } from "./components/GoogleButton";

// Hooks
export { useCurrentUser } from "./hooks/useCurrentUser";
export { useLoginForm } from "./hooks/useLoginForm";
export { useRegisterForm } from "./hooks/useRegisterForm";
export { useLogout } from "./hooks/useLogout";

// Client API & Types
export { authApi } from "./api/auth.api";
export type { AuthUser, LoginPayload, RegisterPayload } from "./api/auth.api";