import { useEffect, useState } from "react";
import { AdminLayout } from "../components/layout/AdminLayout";
import { Login } from "../pages/Login";
import { ForgotPassword } from "../pages/ForgotPassword";
import { VerifyOtp } from "../pages/VerifyOtp";
import { ResetPassword } from "../pages/ResetPassword";
import { PasswordUpdated } from "../pages/PasswordUpdated";
// import { PlaceholderPage } from "../pages/PlaceholderPage";
import { UserManagement } from "../pages/UserManagement";
import { Dashboard } from "../pages/Dashboard";
import { Notifications } from "../pages/Notifications";
import { RejectedProfile } from "../pages/RejectedProfile";
import { Settings } from "../pages/Settings";
import { UserProfile } from "../pages/UserProfile";
import { RejectedUserProfile } from "../pages/RejectedUserProfile";
import { Interest } from "../pages/Interest";
import { EntryPlanManagement } from "../pages/EntryPlanManagement";
import { Subscription } from "../pages/Subscription";

export function AppRoutes() {
  const [currentPath, setCurrentPath] = useState(() => window.location.pathname);

  useEffect(() => {
    const handleNavigation = () => setCurrentPath(window.location.pathname);
    window.addEventListener("popstate", handleNavigation);
    return () => window.removeEventListener("popstate", handleNavigation);
  }, []);

  if (currentPath === "/" || currentPath === "/login") {
    return <Login />;
  }

  if (currentPath === "/forgot-password") {
    return <ForgotPassword />;
  }

  if (currentPath === "/verify-otp") {
    return <VerifyOtp />;
  }

  if (currentPath === "/reset-password") {
    return <ResetPassword />;
  }

  if (currentPath === "/password-updated") {
    return <PasswordUpdated />;
  }

  let page;

  if (currentPath === "/dashboard") {
    page = <Dashboard />;
  } else if (currentPath === "/users") {
    page = <UserManagement />;
  } else if (/^\/users\/[^/]+$/.test(currentPath)) {
    page = <UserProfile userId={decodeURIComponent(currentPath.split("/")[2])} />;
  } else if (/^\/rejected-profiles\/[^/]+$/.test(currentPath)) {
    page = <RejectedUserProfile userId={decodeURIComponent(currentPath.split("/")[2])} />;
  } else if (currentPath === "/notifications" || currentPath === "/announcements") {
    page = <Notifications />;
  } else if (currentPath === "/rejected-profiles") {
    page = <RejectedProfile />;
  } else if (currentPath === "/interests") {
    page = <Interest />;
  } else if (currentPath === "/referrals") {
    page = <Subscription />;
  } 
  else if (currentPath === "/entry-plans") {
    page = <EntryPlanManagement />;
  }
  else if (currentPath === "/settings") {
    page = <Settings />;
  } else {
    page = <Subscription />;
  }

  return <AdminLayout>{page}</AdminLayout>;
}
