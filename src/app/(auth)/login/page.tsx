"use client";

import AuthShell from "../components/AuthShell";
// import GatewayView from "./components/GatewayView";
import LoginView from "../components/LoginView";
import RegisterView from "../components/RegisterView";
import { useAuth } from "../hooks/useAuth";

export default function VoltCraftAuthPage() {
  const { view, switchView } = useAuth();

  const title = view === "register" ? "สมัครใหม่" : view === "login" ? "เข้าสู่ระบบ" : "บัญชีของฉัน";

  return (
    <>
      <AuthShell title={title}>
      {view === "login" && (
        <LoginView
          switchView={() => switchView("register")}
        />
      )}

      {view === "register" && (
        <RegisterView
          switchView={() => switchView("login")}
        />
      )}
        {/* {(view === "gateway" || view === "portal") && (
          <GatewayView currentUser={currentUser} enterRole={enterRole} handleSignOut={handleSignOut} />
        )} */}
      </AuthShell>
    </>
  );
}
