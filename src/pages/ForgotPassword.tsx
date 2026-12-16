import { useState } from "react";
import { AuthPageLayout } from "../components/common/AuthPageLayout";
import { sendAdminPasswordResetOtp } from "../services/api";

export function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError("Enter a valid email address.");
      setMessage("");
      return;
    }

    setError("");
    setMessage("");
    setIsLoading(true);
    try {
      const result = await sendAdminPasswordResetOtp(normalizedEmail);
      sessionStorage.setItem("adminPasswordResetEmail", normalizedEmail);
      setMessage(
        result.message || "OTP sent. Check your email for the reset code.",
      );
      window.location.href = "/verify-otp";
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to send OTP. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <AuthPageLayout
      title="Forgot Password"
      subtitle="Enter your email address to reset your password."
    >
      <form
        noValidate
        onSubmit={handleSubmit}
        className="flex flex-col gap-3 md:gap-4"
      >
        <div className="flex flex-col gap-[6px]">
          <label className="text-[13px] text-[#252327]" htmlFor="forgot-email">
            Email ID
          </label>
          <input
            className={`box-border h-10 min-w-0 w-full rounded-xl border bg-white px-3 text-xs text-[#252327] outline-none transition focus:border-[#ff7514] focus:ring-2 focus:ring-[#ff7514]/15 md:h-11 md:px-3 ${error ? "border-red-400" : "border-[#e2e0e3]"}`}
            id="forgot-email"
            type="email"
            placeholder="Email ID"
            autoComplete="email"
            value={email}
            aria-invalid={Boolean(error)}
            aria-describedby={
              error ? "forgot-error" : message ? "forgot-message" : undefined
            }
            onChange={(event) => {
              setEmail(event.target.value);
              setError("");
              setMessage("");
            }}
          />
        </div>
        {error && (
          <p
            id="forgot-error"
            role="alert"
            className="m-0 text-[11px] text-red-500"
          >
            {error}
          </p>
        )}
        {message && (
          <p
            id="forgot-message"
            role="status"
            className="m-0 text-[11px] text-green-700"
          >
            {message}
          </p>
        )}
        <button
          className="mt-1 min-h-11 w-full rounded-full border-0 bg-[#ff7514] px-3 text-[13px] font-bold text-white transition hover:bg-[#ed6509] focus:outline-none focus:ring-2 focus:ring-[#ff7514]/40 focus:ring-offset-2 disabled:cursor-wait disabled:opacity-70"
          type="submit"
          disabled={isLoading}
        >
          {isLoading ? "Sending..." : "Send OTP"}
        </button>
      </form>
    </AuthPageLayout>
  );
}
