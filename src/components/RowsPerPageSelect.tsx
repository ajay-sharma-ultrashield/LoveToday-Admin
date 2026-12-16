import { useEffect, useRef, useState } from "react";

const PAGE_SIZES = [10, 20, 50, 100];

export function RowsPerPageSelect({
  value,
  onChange,
}: {
  value: number;
  onChange: (value: number) => void;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  return (
    <div className="relative" ref={rootRef}>
      <span className="sr-only" id="rows-per-page-label">
        Rows per page
      </span>
      <button
        className="flex h-[38px] min-w-[68px] items-center justify-between gap-2 rounded-full border border-[#3b82f6] bg-white px-3 text-[13px] text-[#252327] hover:bg-[#faf7f2]"
        type="button"
        aria-labelledby="rows-per-page-label"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        {value}
        <svg
          className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`}
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <path d="m5 7 5 5 5-5" />
        </svg>
      </button>
      {open && (
        <div
          className="absolute bottom-[calc(100%+6px)] left-0 z-40 min-w-full overflow-hidden rounded-[10px] border border-[#e8e5e0] bg-white py-1 shadow-[0_8px_18px_#17132226]"
          role="listbox"
          aria-labelledby="rows-per-page-label"
        >
          {PAGE_SIZES.map((size) => (
            <button
              className={`block h-9 w-full px-3 text-left text-[13px] ${value === size ? "bg-[#fff0e5] font-semibold text-[#f36d13]" : "bg-white text-[#343139] hover:bg-[#faf7f2]"}`}
              key={size}
              type="button"
              role="option"
              aria-selected={value === size}
              onClick={() => {
                onChange(size);
                setOpen(false);
              }}
            >
              {size}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
