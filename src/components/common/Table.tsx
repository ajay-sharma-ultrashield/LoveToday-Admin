import type { ReactNode } from "react";

interface TableProps {
  children: ReactNode;
}

export function Table({ children }: TableProps) {
  return (
    <div className="table-scroll">
      <table>{children}</table>
    </div>
  );
}
