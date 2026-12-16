import { createContext, useContext } from "react";

type DashboardFilters = {
  city: string;
  setCity: (city: string) => void;
};

export const DashboardFiltersContext = createContext<DashboardFilters | null>(null);

export function useDashboardFilters() {
  const context = useContext(DashboardFiltersContext);
  if (!context) throw new Error("useDashboardFilters must be used within AdminLayout");
  return context;
}
