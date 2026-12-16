import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  createAdminInterest,
  deleteAdminInterest,
  getAdminInterests,
  updateAdminInterest,
} from "../services/api";
import { useCachedApi } from "../hooks/useCachedApi";
import { RowsPerPageSelect } from "../components/RowsPerPageSelect";

type InterestItem = {
  id: string;
  name: string;
  categories: string[];
  categoryIds: Record<string, string>;
  active: boolean;
};
type InterestFilter = "All" | "Active" | "Inactive";

export function Interest() {
  const [items, setItems] = useState<InterestItem[]>([]);
  const [filter, setFilter] = useState<InterestFilter>("All");
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<InterestItem | null>(null);
  const [menuId, setMenuId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [categories, setCategories] = useState("");
  const [formActive, setFormActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const {
    data: response,
    isLoading: loading,
    error: requestError,
    refresh,
  } = useCachedApi(`admin-interests:${page}:${limit}`, () =>
    getAdminInterests({ page, limit }),
  );
  const error = requestError?.message ?? null;

  useEffect(() => {
    if (!response) return;
    setTotalPages(Math.max(1, response.pagination.totalPages));
    setTotal(response.pagination.total);
    setItems(
      response.data
        .filter((item) => !item.isDeleted)
        .map((item) => ({
          id: item._id,
          name: item.title,
          categories: item.categories?.map((category) => category.name) ?? [],
          categoryIds: Object.fromEntries(
            (item.categories ?? []).map((category) => [
              category.name,
              category._id,
            ]),
          ),
          active: item.isActive,
        })),
    );
  }, [response]);

  const pageNumbers =
    totalPages <= 7
      ? Array.from({ length: totalPages }, (_, index) => index + 1)
      : page <= 4
        ? [1, 2, 3, 4, 5, totalPages]
        : page >= totalPages - 3
          ? [
              1,
              totalPages - 4,
              totalPages - 3,
              totalPages - 2,
              totalPages - 1,
              totalPages,
            ]
          : [1, page - 1, page, page + 1, totalPages];
  const firstItem = total ? (page - 1) * limit + 1 : 0;
  const lastItem = Math.min(page * limit, total);

  const visibleItems = useMemo(
    () =>
      items.filter((item) => {
        const matchesStatus =
          filter === "All" ||
          (filter === "Active" ? item.active : !item.active);
        const query = search.trim().toLowerCase();
        return (
          matchesStatus &&
          (!query ||
            item.name.toLowerCase().includes(query) ||
            item.categories.some((category) =>
              category.toLowerCase().includes(query),
            ))
        );
      }),
    [items, filter, search],
  );

  function openCreate() {
    setEditing(null);
    setName("");
    setCategories("");
    setFormActive(true);
    setSaveError(null);
    setModalOpen(true);
  }

  function openEdit(item: InterestItem) {
    setEditing(item);
    setName(item.name);
    setCategories(item.categories.join(", "));
    setFormActive(item.active);
    setSaveError(null);
    setMenuId(null);
    setModalOpen(true);
  }

  async function removeInterest(item: InterestItem) {
    setDeleteError(null);
    setDeletingId(item.id);
    try {
      await deleteAdminInterest(item.id);
      setMenuId(null);
      refresh();
    } catch (reason) {
      setMenuId(null);
      setDeleteError(
        reason instanceof Error
          ? reason.message
          : "Interest could not be deleted",
      );
    } finally {
      setDeletingId(null);
    }
  }

  async function saveInterest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaveError(null);
    const parsedCategories = categories
      .split(/[\n,]/)
      .map((category) => category.trim())
      .filter(Boolean);

    setSaving(true);
    try {
      if (editing) {
        const result = await updateAdminInterest(editing.id, {
          title: name.trim(),
          isActive: formActive,
          categories: parsedCategories.map((categoryName, index) => ({
            _id:
              editing.categoryIds[categoryName] ||
              editing.categoryIds[editing.categories[index]] ||
              undefined,
            name: categoryName,
          })),
        });
        if (!result.success) {
          throw new Error(result.message || "Interest could not be updated");
        }
      } else {
        const result = await createAdminInterest({
          title: name.trim(),
          isActive: formActive,
          categories: parsedCategories,
        });
        if (!result.success) {
          throw new Error(result.message || "Interest could not be created");
        }
      }
      setModalOpen(false);
      refresh();
    } catch (reason) {
      setSaveError(
        reason instanceof Error
          ? reason.message
          : `Interest could not be ${editing ? "updated" : "created"}`,
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="min-w-0 rounded-[13px] border border-[#e8e5e0] bg-white px-4 pb-5 pt-4 sm:px-5 max-[767px]:rounded-[10px] max-[767px]:px-[10px] max-[767px]:pb-3 max-[767px]:pt-[10px]">
      <div className="flex flex-wrap items-center justify-between gap-3 max-[767px]:items-start max-[767px]:gap-2">
        <h1 className="m-0 font-serif text-lg text-[#252327] max-[767px]:text-lg">
          Interest Manage
        </h1>
        <button
          className="h-9 rounded-[10px] border-0 bg-[#ff7417] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#ef690f] max-[767px]:h-11 max-[767px]:w-full max-[767px]:rounded-[8px] max-[767px]:px-3 max-[767px]:text-sm"
          type="button"
          onClick={openCreate}
        >
          Create New Interest
        </button>
      </div>

      <div className="mb-4 mt-5 flex flex-wrap items-center justify-between gap-3 max-[767px]:mb-2 max-[767px]:mt-3 max-[767px]:gap-2">
        <div
          className="flex items-center gap-5 max-[767px]:gap-3"
          role="tablist"
          aria-label="Interest status"
        >
          {(["All", "Active", "Inactive"] as InterestFilter[]).map((option) => (
            <button
              key={option}
              type="button"
              role="tab"
              aria-selected={filter === option}
              onClick={() => {
                setFilter(option);
                setPage(1);
              }}
              className={`relative border-0 bg-transparent px-1.5 pb-2 pt-1 text-sm max-[767px]:px-1 max-[767px]:pb-1.5 max-[767px]:text-[10px] ${filter === option ? "font-semibold text-[#ff7417] after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-full after:bg-[#ff7417]" : "text-[#77737e] hover:text-[#343139]"}`}
            >
              {option}
            </button>
          ))}
        </div>
        <label className="flex h-10 w-full items-center gap-2 rounded-[10px] bg-[#f5f0e9] px-3 text-[#77737e] sm:w-[220px] max-[767px]:h-11 max-[767px]:rounded-[9px] max-[767px]:px-3">
          <svg
            className="h-4 w-4 shrink-0 max-[767px]:h-4 max-[767px]:w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m16 16 4 4" />
          </svg>
          <input
            className="interest-search-input min-w-0 flex-1 border-0 bg-transparent text-sm text-[#343139] outline-none placeholder:text-[#85818a] max-[767px]:text-sm"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search..."
            aria-label="Search interests"
          />
        </label>
      </div>

      <div className="overflow-hidden max-[767px]:hidden">
        <table className="user-management-table interest-management-table w-full min-w-0 table-fixed border-separate border-spacing-0 text-left text-xs">
          <thead>
            <tr className="text-white">
              <th className="h-[46px] rounded-tl-lg bg-[#ff7417] px-4">
                Interest Name
              </th>
              <th className="h-[46px] bg-[#ff7417] px-4">Subcategories</th>
              <th className="h-[46px] bg-[#ff7417] px-4">Status</th>
              <th className="h-[46px] w-[100px] rounded-tr-lg bg-[#ff7417] px-4 text-center">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td
                  className="py-12 text-center text-sm text-[#77737e]"
                  colSpan={4}
                >
                  Loading interests…
                </td>
              </tr>
            )}
            {visibleItems.map((item, index) => (
              <tr
                key={item.id}
                className={index % 2 ? "bg-[#f5f0e9]" : "bg-white"}
              >
                <td className="h-[62px] px-4  text-black">{item.name}</td>
                <td className="max-w-[340px] px-4 py-3 text-[#514e57]">
                  {item.categories.length ? item.categories.join(", ") : "—"}
                </td>
                <td className="px-4">
                  <span
                    className={`inline-flex rounded-full border px-3 py-1 font-semibold ${item.active ? "border-[#79dfca] bg-[#e7faf5] text-[#00a986]" : "border-[#e1e4e9] bg-[#f2f2f2] text-[#77737e]"}`}
                  >
                    {item.active ? "Active" : "Inactive"}
                  </span>
                </td>
                <td className="relative px-4 text-center">
                  <button
                    className="rounded-md border-0 bg-transparent px-2 py-1 text-[22px] font-black leading-none text-[#343139] hover:bg-black/5"
                    type="button"
                    aria-label={`Actions for ${item.name}`}
                    aria-expanded={menuId === item.id}
                    onClick={() =>
                      setMenuId((current) =>
                        current === item.id ? null : item.id,
                      )
                    }
                  >
                    ⋮
                  </button>
                  {menuId === item.id && (
                    <div className="absolute right-3 top-[calc(100%+4px)] z-20 min-w-[112px] rounded-[10px] border border-[#e8e5e0] bg-white py-1.5 text-left shadow-[0_8px_18px_#1713221f]">
                      <button
                        className="flex h-10 w-full items-center gap-3 border-0 bg-white px-3 text-left text-sm text-[#514e57] hover:bg-[#faf7f2]"
                        type="button"
                        onClick={() => openEdit(item)}
                      >
                        <svg
                          className="h-4 w-4 shrink-0"
                          viewBox="0 0 20 20"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.7"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="m12.8 3.2 4 4M3 17l3.7-.8L16 6.9a1.7 1.7 0 0 0-2.4-2.4l-9.3 9.3L3 17Z" />
                        </svg>
                        Edit
                      </button>
                      <button
                        className="flex h-10 w-full items-center gap-3 border-0 bg-white px-3 text-left text-sm text-[#ef4444] hover:bg-[#fff4f4] disabled:opacity-50"
                        type="button"
                        disabled={deletingId === item.id}
                        onClick={() => void removeInterest(item)}
                      >
                        <svg
                          className="h-4 w-4 shrink-0"
                          viewBox="0 0 20 20"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M3.5 5.5h13M8 5.5V3.7h4v1.8m-6.8 0 .7 10.8h7.2l.7-10.8M8.3 8.5v5m3.4-5v5" />
                        </svg>
                        {deletingId === item.id ? "Deleting..." : "Delete"}
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
            {!loading && !error && !visibleItems.length && (
              <tr>
                <td
                  className="py-12 text-center text-sm text-[#77737e]"
                  colSpan={4}
                >
                  {search
                    ? "No interests match your search."
                    : "No interests to show."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="hidden gap-2 max-[767px]:grid" aria-label="Interests">
        {loading && (
          <p className="py-5 text-center text-xs text-[#77737e]">
            Loading interests…
          </p>
        )}
        {!loading &&
          visibleItems.map((item) => (
            <article
              className="flex min-h-[124px] min-w-0 items-start gap-3 rounded-[12px] bg-[#f5f0e9] px-5 py-6"
              key={`mobile-${item.id}`}
            >
              <div className="min-w-0 flex-1">
                <h2 className="m-0 text-[15px] font-semibold leading-[1.4] text-[#252327]">
                  {item.name}
                </h2>
                <p className="mb-0 mt-1.5 line-clamp-4 break-words text-[13px] leading-[1.45] text-[#77737e]">
                  {item.categories.length ? item.categories.join(", ") : "—"}
                </p>
              </div>
              <span
                className={`mt-0.5 shrink-0 rounded-full border px-2.5 py-1 text-[9px] font-semibold ${item.active ? "border-[#79dfca] bg-[#e7faf5] text-[#00a986]" : "border-[#e1e4e9] bg-white text-[#77737e]"}`}
              >
                {item.active ? "Active" : "Inactive"}
              </span>
              <div className="relative -mr-1 -mt-1 shrink-0">
                <button
                  className="grid h-6 w-5 place-items-center border-0 bg-transparent text-sm font-bold leading-none text-[#343139]"
                  type="button"
                  aria-label={`Actions for ${item.name}`}
                  aria-expanded={menuId === item.id}
                  onClick={() =>
                    setMenuId((current) =>
                      current === item.id ? null : item.id,
                    )
                  }
                >
                  ⋮
                </button>
                {menuId === item.id && (
                  <div className="absolute right-0 top-full z-30 min-w-[112px] rounded-[9px] border border-[#e8e5e0] bg-white py-1 text-left shadow-[0_8px_18px_#1713221f]">
                    <button
                      className="flex h-9 w-full items-center gap-2 border-0 bg-white px-3 text-left text-xs text-[#514e57] hover:bg-[#faf7f2]"
                      type="button"
                      onClick={() => openEdit(item)}
                    >
                      <svg
                        className="h-3.5 w-3.5"
                        viewBox="0 0 20 20"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="m12.8 3.2 4 4M3 17l3.7-.8L16 6.9a1.7 1.7 0 0 0-2.4-2.4l-9.3 9.3L3 17Z" />
                      </svg>
                      Edit
                    </button>
                    <button
                      className="flex h-9 w-full items-center gap-2 border-0 bg-white px-3 text-left text-xs text-[#ef4444] hover:bg-[#fff4f4] disabled:opacity-50"
                      type="button"
                      disabled={deletingId === item.id}
                      onClick={() => void removeInterest(item)}
                    >
                      <svg
                        className="h-3.5 w-3.5"
                        viewBox="0 0 20 20"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M3.5 5.5h13M8 5.5V3.7h4v1.8m-6.8 0 .7 10.8h7.2l.7-10.8M8.3 8.5v5m3.4-5v5" />
                      </svg>
                      {deletingId === item.id ? "Deleting…" : "Delete"}
                    </button>
                  </div>
                )}
              </div>
            </article>
          ))}
        {!loading && !error && visibleItems.length === 0 && (
          <p className="py-5 text-center text-xs text-[#77737e]">
            {search
              ? "No interests match your search."
              : "No interests to show."}
          </p>
        )}
      </div>
      <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-3 border-t border-[#eeeae5] py-4 max-[767px]:grid-cols-1">
        <div className="flex items-center gap-3 justify-self-start max-[767px]:flex-wrap">
          <button
            className="h-[38px] rounded-[9px] border border-[#e1e4e9] bg-white px-4 text-[13px] text-[#343139] disabled:cursor-not-allowed disabled:opacity-45"
            type="button"
            disabled={loading || page <= 1}
            onClick={() => setPage((current) => current - 1)}
          >
            Previous
          </button>
          <RowsPerPageSelect
            value={limit}
            onChange={(value) => {
              setLimit(value);
              setPage(1);
            }}
          />
          <span className="whitespace-nowrap text-[13px] text-[#343139]">
            {firstItem} – {lastItem} of {total}
          </span>
        </div>
        <nav
          className="flex items-center justify-center gap-2 max-[767px]:order-3"
          aria-label="Interest pages"
        >
          {pageNumbers.map((pageNumber, index) => (
            <span
              className="flex items-center gap-2"
              key={`${pageNumber}-${index}`}
            >
              {index === 1 && pageNumber - pageNumbers[0] > 1 && (
                <span className="px-0.5 text-sm text-[#77737e]">…</span>
              )}
              {index === pageNumbers.length - 1 &&
                pageNumber - pageNumbers[index - 1] > 1 && (
                  <span className="px-0.5 text-sm text-[#77737e]">…</span>
                )}
              <button
                className={`h-[37px] min-w-[37px] rounded-[9px] border px-2 text-[13px] ${page === pageNumber ? "border-[#ff7417] bg-[#ff7417] font-semibold text-white" : "border-[#e1e4e9] bg-white text-[#343139] hover:bg-[#faf7f2]"}`}
                type="button"
                disabled={loading}
                aria-current={page === pageNumber ? "page" : undefined}
                onClick={() => setPage(pageNumber)}
              >
                {pageNumber}
              </button>
            </span>
          ))}
        </nav>
        <button
          className="inline-flex h-[38px] items-center justify-center gap-2 justify-self-end rounded-[9px] border border-[#ff7417] bg-[#ff7417] px-5 text-[13px] font-semibold text-white hover:bg-[#ef690f] disabled:cursor-not-allowed disabled:opacity-45 max-[767px]:justify-self-start"
          type="button"
          disabled={loading || page >= totalPages}
          onClick={() => setPage((current) => current + 1)}
        >
          Next <span aria-hidden="true">→</span>
        </button>
      </div>
      <div className="hidden mt-4 flex-wrap items-center justify-between gap-3 border-t border-[#eeeae5] pt-3 text-xs text-[#77737e]">
        <span>
          {total
            ? `${(page - 1) * 20 + 1}–${Math.min(page * 20, total)} of ${total}`
            : "0 interests"}
        </span>
        <div className="flex items-center gap-2">
          <button
            className="h-9 rounded-[9px] border border-[#e1e4e9] bg-white px-4 text-xs text-[#343139] disabled:opacity-45"
            type="button"
            disabled={loading || page <= 1}
            onClick={() => setPage((current) => current - 1)}
          >
            Previous
          </button>
          <span>
            Page {page} of {totalPages}
          </span>
          <button
            className="h-9 rounded-[9px] border border-[#ff7417] bg-[#ff7417] px-4 text-xs font-semibold text-white disabled:opacity-45"
            type="button"
            disabled={loading || page >= totalPages}
            onClick={() => setPage((current) => current + 1)}
          >
            Next
          </button>
        </div>
      </div>
      {deleteError && (
        <p className="mt-3 text-sm text-[#a33b36]" role="alert">
          {deleteError}
        </p>
      )}
      {error && (
        <p className="mt-3 text-sm text-[#a33b36]">
          Interests could not be loaded. {error}
        </p>
      )}

      {modalOpen && (
        <div
          className="fixed inset-0 z-[60] grid place-items-center bg-black/45 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setModalOpen(false);
          }}
        >
          <form
            className="w-full max-w-[520px] rounded-2xl bg-white p-6 shadow-xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="interest-form-title"
            onSubmit={saveInterest}
          >
            <div className="mb-5 flex items-center justify-between">
              <h2
                id="interest-form-title"
                className="m-0 font-serif text-lg text-[#252327]"
              >
                {editing ? "Edit Interest" : "Create New Interest"}
              </h2>
              <button
                className="grid h-8 w-8 place-items-center rounded-full border-0 bg-transparent text-xl text-[#77737e] hover:bg-[#f5f0e9]"
                type="button"
                aria-label="Close"
                onClick={() => setModalOpen(false)}
              >
                ×
              </button>
            </div>
            <label className="mb-4 block text-sm font-medium text-[#252327]">
              Interest Categories Name
              <input
                className="interest-form-input mt-2 h-12 w-full rounded-[10px] border border-[#e1e4e9] bg-[#f5f0e9] px-4 text-sm outline-none transition-colors hover:border-[#ff7417] focus:border-[#ff7417]"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Interest Categories Name"
                required
                autoFocus
              />
            </label>
            <label className="block text-sm font-medium text-[#252327]">
              Subcategories
              <textarea
                className="interest-form-input mt-2 min-h-[120px] w-full resize-y rounded-[10px] border border-[#e1e4e9] bg-[#f5f0e9] p-4 text-sm outline-none transition-colors hover:border-[#ff7417] focus:border-[#ff7417]"
                value={categories}
                onChange={(event) => setCategories(event.target.value)}
                placeholder="Write here..."
              />
            </label>
            {saveError && (
              <p className="mt-3 text-sm text-[#a33b36]" role="alert">
                {saveError}
              </p>
            )}
            <div className="mt-4 flex items-center justify-between">
              <span className="text-sm font-medium text-[#252327]">Active</span>
              <button
                className={`relative h-8 w-[52px] rounded-full border-0 transition-colors ${formActive ? "bg-[#ffd1b4]" : "bg-[#d8d6d3]"}`}
                type="button"
                role="switch"
                aria-checked={formActive}
                aria-label="Active"
                onClick={() => setFormActive((current) => !current)}
              >
                <span
                  className={`absolute top-1 h-6 w-6 rounded-full bg-[#ff7417] shadow-sm transition-[left] ${formActive ? "left-[24px]" : "left-1"}`}
                />
              </button>
            </div>
            <div className="mt-7 grid grid-cols-2 gap-3">
              <button
                className="h-12 rounded-[10px] border border-[#ff7417] bg-white px-4 text-sm font-semibold text-[#f36d13] hover:bg-[#fff7f2]"
                type="button"
                disabled={saving}
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </button>
              <button
                className="h-12 rounded-[10px] border border-[#ff7417] bg-[#ff7417] px-5 text-sm font-semibold text-white hover:bg-[#ef690f]"
                type="submit"
                disabled={saving}
              >
                {saving
                  ? "Creating..."
                  : editing
                    ? "Save Changes"
                    : "Create Now"}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
