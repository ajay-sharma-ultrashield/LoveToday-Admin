import type { PropsWithChildren } from "react";
import { useEffect, useState } from "react";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";
import { DashboardFiltersContext } from "../../context/DashboardFiltersContext";

export function AdminLayout({ children }: PropsWithChildren) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [city, setCity] = useState("Bengaluru");
  const [isMobile, setIsMobile] = useState(() => window.matchMedia("(max-width: 767px)").matches);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)");
    const handleChange = (event: MediaQueryListEvent) => {
      setIsMobile(event.matches);
      setIsMobileMenuOpen(false);
    };
    media.addEventListener("change", handleChange);
    return () => media.removeEventListener("change", handleChange);
  }, []);
  return (
    <DashboardFiltersContext.Provider value={{ city, setCity }}>
    <div className="min-h-screen w-full overflow-x-hidden bg-[#faf7f2]">
      {isMobileMenuOpen && <button className="fixed inset-0 z-20 bg-black/35 md:hidden" aria-label="Close navigation menu" onClick={() => setIsMobileMenuOpen(false)} />}
      <Sidebar collapsed={!isMobile && isSidebarCollapsed} mobile={isMobile} mobileOpen={isMobileMenuOpen} onToggle={() => setIsSidebarCollapsed((collapsed) => !collapsed)} onNavigate={() => setIsMobileMenuOpen(false)} />
      <div className={`min-h-screen min-w-0 transition-[margin] duration-300 ease-in-out ${isMobile ? "ml-0" : isSidebarCollapsed ? "ml-[78px]" : "ml-[220px] md:ml-[260px]"}`}>
        <Header city={city} onCityChange={setCity} leftOffset={isMobile ? 0 : isSidebarCollapsed ? 78 : 260} onMobileMenuToggle={() => setIsMobileMenuOpen((open) => !open)} />
        <main className={`mx-auto w-full max-w-[1500px] min-w-0 px-3 pb-7 md:px-5 md:pb-[34px] md:pt-[98px] lg:pt-[110px] ${window.location.pathname === "/dashboard" ? "pt-[108px]" : "pt-[64px]"}`}>{children}</main>
      </div>
    </div>
    </DashboardFiltersContext.Provider>
  );
}
