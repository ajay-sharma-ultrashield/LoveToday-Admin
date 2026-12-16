import { useRef, useState } from "react";
import { AuthPageLayout } from "../components/common/AuthPageLayout";
import { verifyAdminPasswordResetOtp } from "../services/api";

const OTP_LENGTH = 6;

export function VerifyOtp() {
  const email = sessionStorage.getItem("adminPasswordResetEmail") || "";
  const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(""));
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  function updateOtp(index: number, value: string) {
    const digit = value.replace(/\D/g, "").slice(-1);
    setOtp((current) =>
      current.map((item, itemIndex) => (itemIndex === index ? digit : item)),
    );
    setError("");
    if (digit && index < OTP_LENGTH - 1) inputRefs.current[index + 1]?.focus();
  }

  function handleKeyDown(
    index: number,
    event: React.KeyboardEvent<HTMLInputElement>,
  ) {
    if (event.key === "Backspace" && !otp[index] && index > 0)
      inputRefs.current[index - 1]?.focus();
    if (event.key === "ArrowLeft" && index > 0)
      inputRefs.current[index - 1]?.focus();
    if (event.key === "ArrowRight" && index < OTP_LENGTH - 1)
      inputRefs.current[index + 1]?.focus();
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const code = otp.join("");
    if (!email) {
      setError("Please request an OTP using your email address first.");
      return;
    }
    if (code.length !== OTP_LENGTH) {
      setError("Enter the 6-digit OTP.");
      return;
    }
    setError("");
    setMessage("");
    setIsLoading(true);
    try {
      const result = await verifyAdminPasswordResetOtp(email, code);
      sessionStorage.setItem("adminPasswordResetOtp", code);
      setMessage(result.message || "OTP verified successfully.");
      window.location.href = "/reset-password";
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to verify OTP. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <AuthPageLayout title="Verify OTP" subtitle="Enter the OTP sent to your email address.">
        <form noValidate onSubmit={handleSubmit} className="flex flex-col">
          <label
            className="mb-1 text-[13px] font-medium text-[#252327]"
            htmlFor="otp-0"
          >
            Enter OTP
          </label>
          <div className="flex w-full items-center justify-center gap-2 sm:gap-3">
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={(element) => {
                  inputRefs.current[index] = element;
                }}
                className={`box-border h-10 w-10 shrink-0 rounded-lg border bg-white p-0 text-center text-sm text-[#252327] outline-none transition focus:border-[#ff7514] focus:ring-2 focus:ring-[#ff7514]/15 placeholder:text-[#85828d] sm:h-11 sm:w-11 ${error ? "border-[#ff7514]" : "border-[#e2e0e3]"}`}
                id={`otp-${index}`}
                type="text"
                inputMode="numeric"
                autoComplete={index === 0 ? "one-time-code" : "off"}
                maxLength={1}
                value={digit}
                placeholder="0"
                aria-label={`OTP digit ${index + 1}`}
                aria-invalid={Boolean(error)}
                onChange={(event) => updateOtp(index, event.target.value)}
                onKeyDown={(event) => handleKeyDown(index, event)}
                onPaste={(event) => {
                  const pasted = event.clipboardData
                    .getData("text")
                    .replace(/\D/g, "")
                    .slice(0, OTP_LENGTH)
                    .split("");
                  if (!pasted.length) return;
                  event.preventDefault();
                  setOtp(
                    Array.from(
                      { length: OTP_LENGTH },
                      (_, itemIndex) => pasted[itemIndex] || "",
                    ),
                  );
                  inputRefs.current[
                    Math.min(pasted.length, OTP_LENGTH) - 1
                  ]?.focus();
                }}
              />
            ))}
          </div>
          {error && (
            <p role="alert" className="mb-0 mt-1 text-[10px] text-red-500">
              ⓘ {error}
            </p>
          )}
          {message && (
            <p role="status" className="mb-0 mt-1 text-[10px] text-green-700">
              {message}
            </p>
          )}
          <button
            className="mt-4 min-h-11 w-full rounded-full border-0 bg-[#ff7514] px-3 text-[13px] font-bold text-white transition hover:bg-[#ed6509] focus:outline-none focus:ring-2 focus:ring-[#ff7514]/40 focus:ring-offset-2 disabled:cursor-wait disabled:opacity-70"
            type="submit"
            disabled={isLoading}
          >
            {isLoading ? "Verifying..." : "Verify OTP"}
          </button>
        </form>
    </AuthPageLayout>
  );
}
