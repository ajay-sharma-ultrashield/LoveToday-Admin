import { RowsPerPageSelect } from "../RowsPerPageSelect";

type PaginationProps = {
  page: number;
  pages: number;
  total: number;
  pageSize: number;
  onChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  loading?: boolean;
  itemLabel?: string;
};

function getPageNumbers(page: number, pages: number): (number | "ellipsis-start" | "ellipsis-end")[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, index) => index + 1);

  const visible = new Set([1, pages, page, page - 1, page + 1]);
  if (page <= 3) [2, 3, 4].forEach((number) => visible.add(number));
  if (page >= pages - 2) [pages - 3, pages - 2, pages - 1].forEach((number) => visible.add(number));
  const ordered = [...visible].filter((number) => number > 0 && number <= pages).sort((a, b) => a - b);
  const result: (number | "ellipsis-start" | "ellipsis-end")[] = [];
  ordered.forEach((number, index) => {
    if (index > 0 && number - ordered[index - 1] > 1) result.push(index === 1 ? "ellipsis-start" : "ellipsis-end");
    result.push(number);
  });
  return result;
}

export function Pagination({
  page,
  pages,
  total,
  pageSize,
  onChange,
  onPageSizeChange,
  loading = false,
  itemLabel = "items",
}: PaginationProps) {
  const safePages = Math.max(1, pages);
  const first = total ? (page - 1) * pageSize + 1 : 0;
  const last = Math.min(page * pageSize, total);
  const numbers = getPageNumbers(page, safePages);

  return (
    <nav className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-3 border-t border-[#eeeae5] px-3 py-4 max-[767px]:grid-cols-1" aria-label="Pagination">
      <div className="flex items-center gap-3 justify-self-start max-[767px]:flex-wrap">
        <button
          className="h-[38px] rounded-[10px] border border-[#e1e4e9] bg-white px-4 text-[13px] text-[#343139] hover:bg-[#faf7f2] disabled:cursor-not-allowed disabled:opacity-50"
          type="button"
          disabled={loading || page <= 1}
          onClick={() => onChange(page - 1)}
        >
          Previous
        </button>
        <RowsPerPageSelect value={pageSize} onChange={onPageSizeChange} />
        <span className="whitespace-nowrap text-[13px] text-[#343139]">
          {first} – {last} of {total}{total === 0 ? ` ${itemLabel}` : ""}
        </span>
      </div>

      <div className="flex items-center justify-center gap-2 max-[767px]:order-3" aria-label="Page numbers">
        {numbers.map((number, index) => number === "ellipsis-start" || number === "ellipsis-end" ? (
          <span className="px-0.5 text-sm text-[#77737e]" key={`${number}-${index}`}>…</span>
        ) : (
          <button
            className={`h-[38px] min-w-[38px] rounded-[11px] border px-2 text-[13px] transition-colors ${page === number ? "border-[#ff7417] bg-[#ff7417] font-semibold text-white" : "border-[#e1e4e9] bg-white text-[#343139] hover:bg-[#fff4ed]"}`}
            type="button"
            key={number}
            aria-current={page === number ? "page" : undefined}
            disabled={loading || page === number}
            onClick={() => onChange(number)}
          >
            {number}
          </button>
        ))}
      </div>

      <button
        className="inline-flex h-[38px] items-center justify-center gap-2 justify-self-end rounded-[10px] border border-[#ff7417] bg-[#ff7417] px-4 text-[13px] font-semibold text-white hover:bg-[#ef690f] disabled:border-[#ffbd91] disabled:bg-[#ffbd91] disabled:text-white max-[767px]:justify-self-start"
        type="button"
        disabled={loading || page >= safePages}
        onClick={() => onChange(page + 1)}
      >
        Next <span aria-hidden="true">→</span>
      </button>
    </nav>
  );
}
