import { useState } from "react";
import { AuthPageLayout } from "../components/common/AuthPageLayout";
import { resetAdminPassword } from "../services/api";

export function ResetPassword() {
  const email = sessionStorage.getItem("adminPasswordResetEmail") || "";
  const otp = sessionStorage.getItem("adminPasswordResetOtp") || "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    if (!email || !otp) {
      setError("Please verify your OTP first.");
      return;
    }
    if (!password) {
      setError("Password required to continue.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsLoading(true);
    try {
      await resetAdminPassword(email, otp, password);
      sessionStorage.removeItem("adminPasswordResetEmail");
      sessionStorage.removeItem("adminPasswordResetOtp");
      window.location.href = "/password-updated";
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to reset password. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <AuthPageLayout title="Reset Password" subtitle="Choose a new password to regain access.">
        <form
          noValidate
          onSubmit={handleSubmit}
          className="flex flex-col gap-3 md:gap-4"
        >
          <div className="flex flex-col gap-1 min-[520px]:gap-[3px]">
            <label
              className="text-base font-medium text-[#252327] min-[520px]:text-sm md:text-[20px]"
              htmlFor="reset-password"
            >
              Password
            </label>
            <input
              id="reset-password"
              aria-invalid={Boolean(error && !password)}
              className="box-border h-10 w-full rounded-xl border border-[#dedce0] bg-white px-3 text-xs outline-none transition focus:border-[#ff7514] focus:ring-2 focus:ring-[#ff7514]/15 md:h-10 md:px-3 md:text-xs"
              type="password"
              placeholder="Enter new password"
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            {error && !password && (
              <p className="m-0 text-[9px] text-red-500 min-[520px]:text-[6px]">
                ⓘ Password required to continue
              </p>
            )}
          </div>
          <div className="flex flex-col gap-1 min-[520px]:gap-[3px]">
            <label
              className="text-base font-medium text-[#252327] min-[520px]:text-sm md:text-[20px]"
              htmlFor="confirm-password"
            >
              Confirm Password
            </label>
            <input
              id="confirm-password"
              aria-invalid={Boolean(
                error && password && password !== confirmPassword,
              )}
              className="box-border h-10 w-full rounded-xl border border-[#dedce0] bg-white px-3 text-xs outline-none transition focus:border-[#ff7514] focus:ring-2 focus:ring-[#ff7514]/15 md:h-10 md:px-3 md:text-xs"
              type="password"
              placeholder="Re-enter new password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
            />
            {error && !confirmPassword && (
              <p className="m-0 text-[9px] text-red-500 min-[520px]:text-[6px]">
                ⓘ Passwords do not match
              </p>
            )}
          </div>
          {error &&
            error !== "Password required to continue" &&
            error !== "Passwords do not match" && (
              <p
                role="alert"
                className="m-0 text-[10px] text-red-500 min-[520px]:text-[9px]"
              >
                {error}
              </p>
            )}
          {message && (
            <p
              role="status"
              className="m-0 text-[10px] text-green-700 min-[520px]:text-[9px]"
            >
              {message}
            </p>
          )}
          <button
            className="mt-1 min-h-11 w-full rounded-full border-0 bg-[#ff7514] px-3 text-[13px] font-bold text-white shadow-sm transition hover:bg-[#ed6509] focus:outline-none focus:ring-2 focus:ring-[#ff7514]/40 focus:ring-offset-2 disabled:cursor-wait disabled:opacity-70"
            type="submit"
            disabled={isLoading}
          >
            {isLoading ? "Resetting..." : "Reset Password"}
          </button>
        </form>
    </AuthPageLayout>
  );
}
