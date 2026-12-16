import type { MouseEvent } from "react";
import logo from "../../assets/images/dashboard-brand.png";
import { logoutAdmin } from "../../services/api";
import { navigationItems } from "../../data/sidebarData";
import { getCurrentPath, navigateTo } from "../../utils/helpers";
import { SidebarIcon } from "./SidebarIcon";

type SidebarProps = {
  collapsed: boolean;
  mobile: boolean;
  mobileOpen: boolean;
  onToggle: () => void;
  onNavigate: () => void;
};

export function Sidebar({
  collapsed,
  mobile,
  mobileOpen,
  onToggle,
  onNavigate,
}: SidebarProps) {
  const path = getCurrentPath();
  const narrow = collapsed && !mobile;
  const handleNavigation = (
    event: MouseEvent<HTMLAnchorElement>,
    destination: string,
  ) => {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    event.preventDefault();
    navigateTo(destination);
    onNavigate();
  };
  const handleLogout = async (event: MouseEvent<HTMLAnchorElement>) => {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) return;
    event.preventDefault();
    try {
      await logoutAdmin();
    } catch {
      // Clear the local session even if the server logout request fails.
    } finally {
      sessionStorage.removeItem("adminAccessToken");
      navigateTo("/login");
      onNavigate();
    }
  };

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-30 flex flex-col overflow-x-hidden overflow-y-auto border-r border-[#e9e5df] bg-white px-3 pb-4 pt-5 transition-[transform,width,padding] duration-300 ease-in-out max-[767px]:px-[10px] max-[767px]:pt-[18px] max-[767px]:overscroll-contain max-[767px]:hide-scrollbar ${mobile ? (mobileOpen ? "translate-x-0 w-[min(82vw,290px)]" : "-translate-x-full w-[min(82vw,290px)]") : narrow ? "w-[78px] px-[10px]" : "w-[220px] md:w-[260px]"}`}
    >
      <div className="relative mb-4 flex h-10 w-full shrink-0 items-center px-[5px] max-[767px]:mb-[10px] max-[767px]:h-14 max-[767px]:px-0">
        <a
          className={`flex h-9 items-center max-[767px]:h-14 max-[767px]:min-w-0 max-[767px]:overflow-hidden ${narrow ? "w-9 justify-center" : "w-full"}`}
          href="/dashboard"
          aria-label="Love Today dashboard"
          onClick={(event) => handleNavigation(event, "/dashboard")}
        >
          {!narrow && (
            <img
              className="-ml-[22px] block h-auto w-[280px] max-w-none object-contain max-[767px]:-ml-[15px] max-[767px]:w-[260px] max-[767px]:max-w-full"
              src={logo}
              alt="Love Today"
            />
          )}
        </a>
        {mobile && (
          <button
            className="absolute right-0 top-0 z-10 h-8 w-6 border-0 bg-transparent"
            type="button"
            aria-label="Close navigation menu"
            onClick={onNavigate}
          />
        )}
        {!mobile && narrow && (
          <button
            className="absolute left-1/2 top-0 grid h-8 w-8 -translate-x-1/2 place-items-center rounded-full border-0 bg-gradient-to-br from-[#ff8a24] to-[#f36d13] text-white"
            type="button"
            onClick={(event) => {
              event.preventDefault();
              onToggle();
            }}
            aria-label="Show sidebar"
            title="Show sidebar"
          >
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="m5 6 6 6-6 6M12 6l6 6-6 6"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        )}
        {!mobile && !narrow && (
          <button
            className="absolute right-0 top-0 z-10 h-9 w-[26px] border-0 bg-transparent"
            type="button"
            onClick={onToggle}
            aria-label="Hide sidebar"
            title="Hide sidebar"
          />
        )}
      </div>
      <nav className="grid gap-[3px]">
        {navigationItems.map((item) => {
          const active =
            path === item.path ||
            (item.path === "/users" && path.startsWith("/users/")) ||
            (item.path === "/rejected-profiles" &&
              path.startsWith("/rejected-profiles/"));
          return (
            <a
              key={item.path}
              onClick={(event) => handleNavigation(event, item.path)}
              aria-current={active ? "page" : undefined}
              style={active ? { color: "#fff" } : undefined}
              className={`relative flex min-h-11 items-center gap-[11px] rounded-[10px] px-3 text-sm transition-colors max-[767px]:min-h-[40px] max-[767px]:gap-[10px] max-[767px]:rounded-[8px] max-[767px]:px-3 max-[767px]:text-sm ${active ? "bg-[#F98B45] font-bold text-white hover:bg-[#F98B45] hover:text-white" : "font-semibold text-[#343139] hover:bg-[#fff0e5] hover:font-bold hover:text-[#f36d13]"} ${narrow ? "justify-center gap-0 px-0 text-[0px]" : ""}`}
              href={item.path}
            >
              <span
                className={`flex w-5 shrink-0 items-center justify-center max-[767px]:w-[14px] ${narrow ? "w-auto" : ""}`}
              >
                <SidebarIcon name={item.icon} />
              </span>
              <span
                className={`overflow-hidden whitespace-nowrap transition-[max-width,opacity,transform] duration-300 ease-in-out ${narrow ? "max-w-0 translate-x-2 opacity-0" : "max-w-[180px] translate-x-0 opacity-100"}`}
              >
                {item.label}
              </span>
              {item.label === "Announcements" && (
                <i
                  className={`ml-auto rounded-full bg-[#ffeadb] px-[7px] py-[3px] text-[10px] not-italic text-[#e86b12] ${narrow ? "absolute right-[5px] top-px min-w-[15px] p-0 text-center leading-[15px]" : ""}`}
                >
                  3
                </i>
              )}
            </a>
          );
        })}
      </nav>
      <div className="mt-auto pb-[5px] pt-2">
        <a
          onClick={handleLogout}
          className={`flex min-h-11 items-center gap-[11px] rounded-[10px] px-3 text-sm font-semibold text-[#343139] transition-colors hover:bg-[#fff0e5] hover:font-bold hover:text-[#f36d13] max-[767px]:min-h-[40px] max-[767px]:gap-[10px] max-[767px]:px-3 max-[767px]:text-sm ${narrow ? "justify-center gap-0 px-0 text-[0px]" : ""}`}
          href="/login"
        >
          <span
            className={`flex w-5 shrink-0 justify-center max-[767px]:w-[14px] ${narrow ? "w-auto" : ""}`}
          >
            <SidebarIcon name="logout" />
          </span>
          <span
            className={`overflow-hidden whitespace-nowrap transition-[max-width,opacity,transform] duration-300 ease-in-out ${narrow ? "max-w-0 translate-x-2 opacity-0" : "max-w-[100px] translate-x-0 opacity-100"}`}
          >
            Logout
          </span>
        </a>
      </div>
    </aside>
  );
}
