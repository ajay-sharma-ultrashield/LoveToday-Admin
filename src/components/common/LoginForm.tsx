import { useState } from "react";
import { loginAdmin } from "../../services/api";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [loginError, setLoginError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    setEmailError(validEmail ? "" : "Invalid Email");
    setPasswordError(password ? "" : "Please enter your password.");

    if (!validEmail || !password) {
      return;
    }

    setLoginError("");
    setIsLoading(true);

    try {
      await loginAdmin(email.trim(), password);
      window.location.href = "/dashboard";
    } catch (error) {
      setLoginError(
        error instanceof Error
          ? error.message
          : "Unable to log in. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="flex flex-col gap-3 md:gap-4"
    >
      <div className="flex flex-col gap-1.5">
        <label className="text-[13px] text-[#252327]" htmlFor="login-email">
          Email ID
        </label>
        <input
          className={`box-border h-10 min-w-0 w-full rounded-xl border bg-white px-3 text-xs text-[#252327] outline-none focus:border-[#ff7514] ${emailError ? "border-red-400" : "border-[#e2e0e3]"}`}
          id="login-email"
          type="email"
          placeholder="Email ID"
          autoComplete="username"
          value={email}
          aria-invalid={Boolean(emailError)}
          aria-describedby={emailError ? "email-error" : undefined}
          onChange={(event) => {
            setEmail(event.target.value);
            if (emailError) setEmailError("");
          }}
        />
        {emailError && (
          <p
            id="email-error"
            className="m-0 flex items-center gap-1.5 text-[11px] text-red-500"
          >
            <span
              aria-hidden="true"
              className="grid h-3 w-3 place-items-center rounded-full border border-current text-[9px] font-bold"
            >
              !
            </span>
            {emailError}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-[13px] text-[#252327]" htmlFor="login-password">
          Password
        </label>
        <div className="relative">
          <input
            className={`box-border h-10 min-w-0 w-full rounded-xl border bg-white px-3 pr-11 text-xs text-[#252327] outline-none focus:border-[#ff7514] ${passwordError ? "border-red-400" : "border-[#e2e0e3]"}`}
            id="login-password"
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            autoComplete="current-password"
            value={password}
            aria-invalid={Boolean(passwordError)}
            aria-describedby={passwordError ? "password-error" : undefined}
            onChange={(event) => {
              setPassword(event.target.value);
              if (passwordError) setPasswordError("");
            }}
          />
          <button
            className="absolute right-[11px] top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center border-0 bg-transparent text-[#777]"
            type="button"
            aria-label={showPassword ? "Hide password" : "Show password"}
            onClick={() => setShowPassword(!showPassword)}
          >
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </button>
        </div>
        {passwordError && (
          <p
            id="password-error"
            className="m-0 flex items-center gap-1.5 text-[11px] text-red-500"
          >
            <span
              aria-hidden="true"
              className="grid h-3 w-3 place-items-center rounded-full border border-current text-[9px] font-bold"
            >
              !
            </span>
            {passwordError}
          </p>
        )}
      </div>

      <div className="-mt-0.5 flex justify-end">
        <button
          className="border-0 bg-transparent p-0 text-xs font-semibold text-[#f56c0b]"
          type="button"
          onClick={() => {
            window.location.href = "/forgot-password";
          }}
        >
          Forgot Password?
        </button>
      </div>

      {loginError && (
        <p role="alert" className="m-0 text-[11px] text-red-500">
          {loginError}
        </p>
      )}

      <button
        className="mt-0.5 min-h-11 rounded-full border-0 bg-[#ff7514] px-3 text-[13px] font-bold text-white hover:bg-[#ed6509] disabled:cursor-wait disabled:opacity-70"
        type="submit"
        disabled={isLoading}
      >
        {isLoading ? "Logging in..." : "Login"}
      </button>
    </form>
  );
}
