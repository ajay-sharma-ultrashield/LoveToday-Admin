import { useEffect, useState, type FormEvent } from "react";
import {
  getAdminEntryPlan,
  updateAdminEntryPlan,
  type AdminEntryPlan,
} from "../services/api";
import { useCachedApi } from "../hooks/useCachedApi";
import { useAppDispatch } from "../store/hooks";
import { setApiCacheEntry } from "../store/apiCache";

export function EntryPlanManagement() {
  const [plan, setPlan] = useState<AdminEntryPlan | null>(null);
  const [amount, setAmount] = useState("");
  const [amountDirty, setAmountDirty] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const dispatch = useAppDispatch();
  const { data: planResponse, isLoading: loading, error: requestError } = useCachedApi(
    "admin-entry-plan",
    getAdminEntryPlan,
  );
  const error = requestError?.message ?? null;

  useEffect(() => {
    if (!message) return;
    const timeout = window.setTimeout(() => setMessage(""), 3500);
    return () => window.clearTimeout(timeout);
  }, [message]);

  useEffect(() => {
    if (!planResponse?.success) return;
    setPlan(planResponse.data);
    if (!amountDirty) setAmount(String(planResponse.data.amountInRupees ?? planResponse.data.amount / 100));
  }, [planResponse, amountDirty]);

  async function updateEntryPlan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setSaveError(null);
    try {
      const response = await updateAdminEntryPlan(
        Math.round(Number(amount) * 100),
      );
      if (!response.success)
        throw new Error(
          response.message ?? "Entry plan amount could not be updated",
        );
      setPlan(response.data);
      setAmount(
        String(response.data.amountInRupees ?? response.data.amount / 100),
      );
      setAmountDirty(false);
      dispatch(setApiCacheEntry({ key: "admin-entry-plan", data: response }));
      setMessage(response.message ?? "Entry plan amount updated successfully.");
    } catch (reason) {
      setSaveError(
        reason instanceof Error
          ? reason.message
          : "Entry plan amount could not be updated",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-w-0">
      {message && (
        <div
          className="fixed left-1/2 top-4 z-[100] flex w-[calc(100vw-24px)] max-w-[calc(100vw-24px)] -translate-x-1/2 items-center gap-2 rounded-[10px] border border-[#9be5d2] bg-white px-3 py-3 text-xs font-medium text-[#008f70] shadow-[0_8px_24px_#17132220] sm:w-auto sm:max-w-none sm:px-5 sm:text-sm"
          role="status"
          aria-live="polite"
        >
          <svg
            className="h-5 w-5 shrink-0"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <circle cx="10" cy="10" r="8" />
            <path d="m6 10 2.5 2.5L14 7" />
          </svg>
          Entry plan amount updated successfully.
        </div>
      )}
      <section className="w-full max-w-[740px] rounded-[12px] border border-[#e2e5e9] bg-white p-5 sm:p-6">
        <p className="mb-6 mt-0 text-sm text-[#514e57]">
          Update the entry plan amount. Changes will be applied after saving.
        </p>
        {loading && (
          <p className="py-5 text-center text-sm text-[#77737e]">
            Loading entry plan…
          </p>
        )}
        {error && (
          <p className="mb-4 rounded-lg bg-[#fff4f2] p-3 text-sm text-[#a33b36]">
            {error}
          </p>
        )}
        {!loading && !error && plan && (
          <form onSubmit={updateEntryPlan}>
            <label
              className="block text-sm font-semibold text-[#252327]"
              htmlFor="entry-plan-amount"
            >
              Entry Plan Amount
            </label>
            <input
              id="entry-plan-amount"
              className="entry-plan-amount-input mt-2 h-12 w-full rounded-[10px] border border-transparent bg-[#f5f0e9] px-5 text-sm text-[#343139] outline-none transition-colors hover:border-[#ff7417] focus:border-[#ff7417]"
              type="text"
              inputMode="numeric"
              maxLength={4}
              value={amount}
              onChange={(event) => {
                if (/^\d*$/.test(event.target.value)) {
                  setAmount(event.target.value);
                  setAmountDirty(true);
                  setMessage("");
                  setSaveError(null);
                }
              }}
              aria-describedby="entry-plan-amount-count"
            />
            <p
              id="entry-plan-amount-count"
              className="mb-6 mt-1 text-right text-xs text-[#514e57]"
            >
              {amount.length}/4
            </p>
            {saveError && (
              <p className="mb-3 text-sm text-[#a33b36]" role="alert">
                {saveError}
              </p>
            )}
            <button
              className="h-[50px] w-full rounded-full border-0 bg-[#ff7417] text-sm font-semibold text-white transition-colors hover:bg-[#ef690f] disabled:cursor-not-allowed disabled:opacity-50"
              type="submit"
              disabled={saving || !amount || Number(amount) <= 0}
            >
              {saving ? "Updating…" : "Update"}
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
