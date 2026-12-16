import { useState } from "react";

export type DateRange = { from: string; to: string };

function parseDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function formatISO(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDisplay(value: string) {
  return parseDate(value).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function getDefaultDateRange(): DateRange {
  const end = new Date();
  const start = new Date(end);
  start.setDate(start.getDate() - 7);
  return { from: formatISO(start), to: formatISO(end) };
}

export function CustomDateRangeModal({
  initialRange,
  onCancel,
  onApply,
}: {
  initialRange: DateRange;
  onCancel: () => void;
  onApply: (range: DateRange) => void;
}) {
  const [range, setRange] = useState(initialRange);
  const [activeField, setActiveField] = useState<"from" | "to">("from");
  const [visibleMonth, setVisibleMonth] = useState(() => {
    const date = parseDate(initialRange.to);
    return new Date(date.getFullYear(), date.getMonth(), 1);
  });

  const firstWeekday = new Date(
    visibleMonth.getFullYear(),
    visibleMonth.getMonth(),
    1,
  ).getDay();
  const daysInMonth = new Date(
    visibleMonth.getFullYear(),
    visibleMonth.getMonth() + 1,
    0,
  ).getDate();
  const calendarCells: Array<number | null> = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];
  while (calendarCells.length % 7 !== 0) calendarCells.push(null);

  function selectDay(day: number) {
    const selected = formatISO(
      new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), day),
    );
    if (activeField === "from") {
      setRange((current) => ({
        from: selected,
        to: current.to < selected ? selected : current.to,
      }));
      setActiveField("to");
      return;
    }
    setRange((current) => ({
      from: current.from > selected ? selected : current.from,
      to: selected,
    }));
  }

  function shiftMonth(amount: number) {
    setVisibleMonth(
      (current) =>
        new Date(current.getFullYear(), current.getMonth() + amount, 1),
    );
  }

  return (
    <div
      className="fixed inset-0 z-[60] grid place-items-center bg-black/45 p-3"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <section
        className="w-full max-w-[400px] rounded-[16px] bg-white p-4 shadow-[0_18px_60px_#0003] sm:p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="custom-range-title"
      >
        <header className="mb-4 flex items-center justify-between">
          <h2
            id="custom-range-title"
            className="m-0 text-[15px] font-semibold text-[#27252a]"
          >
            Select Custom Date Range
          </h2>
          <button
            className="grid h-7 w-7 place-items-center rounded-full border-0 bg-transparent text-[22px] leading-none text-[#39363d] hover:bg-[#f4f1ed]"
            type="button"
            aria-label="Close date range picker"
            onClick={onCancel}
          >
            ×
          </button>
        </header>

        <div className="mb-3 grid grid-cols-2 gap-2.5">
          {(["from", "to"] as const).map((field) => (
            <button
              key={field}
              type="button"
              onClick={() => setActiveField(field)}
              className={`grid h-[56px] content-center gap-1 rounded-[11px] border px-3 text-left ${activeField === field ? "border-[#ff7417] bg-[#fff4ed]" : "border-[#eeeae5] bg-[#f5f1ec]"}`}
            >
              <span className="text-[10px] capitalize text-[#85818a]">
                {field === "from" ? "From" : "To"}
              </span>
              <span
                className={`text-[12px] ${activeField === field ? "font-semibold text-[#f36d13]" : "text-[#29272b]"}`}
              >
                {formatDisplay(range[field])}
              </span>
            </button>
          ))}
        </div>

        <div className="rounded-[13px] border border-[#e8e8eb] px-3 pb-3 pt-2.5">
          <div className="mb-2 flex h-6 items-center justify-center gap-3 text-[10px] text-[#99969d]">
            <span>
              {visibleMonth.toLocaleDateString("en-US", {
                month: "long",
                year: "numeric",
              })}
            </span>
            <div className="ml-auto flex gap-1">
              <button
                className="grid h-6 w-6 place-items-center rounded text-base text-[#77737e] hover:bg-[#f7f4f1]"
                type="button"
                aria-label="Previous month"
                onClick={() => shiftMonth(-1)}
              >
                ‹
              </button>
              <button
                className="grid h-6 w-6 place-items-center rounded text-base text-[#77737e] hover:bg-[#f7f4f1]"
                type="button"
                aria-label="Next month"
                onClick={() => shiftMonth(1)}
              >
                ›
              </button>
            </div>
          </div>
          <div className="grid grid-cols-7 text-center text-[9px] text-[#77737e]">
            {["S", "M", "T", "W", "T", "F", "S"].map((day, index) => (
              <span
                className="grid h-6 place-items-center"
                key={`${day}-${index}`}
              >
                {day}
              </span>
            ))}
            {calendarCells.map((day, index) => {
              if (day === null)
                return <span className="h-8" key={`empty-${index}`} />;
              const dateValue = formatISO(
                new Date(
                  visibleMonth.getFullYear(),
                  visibleMonth.getMonth(),
                  day,
                ),
              );
              const isEndpoint =
                dateValue === range.from || dateValue === range.to;
              const isInRange = dateValue > range.from && dateValue < range.to;
              return (
                <button
                  className={`mx-auto grid h-7 w-7 place-items-center rounded-full text-[10px] ${isEndpoint ? "bg-[#ff7417] text-white" : isInRange ? "bg-[#fff0e5] text-[#e96a11]" : "text-[#68656d] hover:bg-[#f5f1ec]"}`}
                  key={dateValue}
                  type="button"
                  aria-pressed={isEndpoint}
                  onClick={() => selectDay(day)}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>

        <footer className="mt-4 grid grid-cols-2 gap-2.5">
          <button
            className="h-11 rounded-[11px] border border-[#ff7417] bg-white text-[12px] font-semibold text-[#f36d13] hover:bg-[#fff7f2]"
            type="button"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            className="h-11 rounded-[11px] border border-[#ff7417] bg-[#ff7417] text-[12px] font-semibold text-white hover:bg-[#ef690f]"
            type="button"
            onClick={() => onApply(range)}
          >
            Apply
          </button>
        </footer>
      </section>
    </div>
  );
}
