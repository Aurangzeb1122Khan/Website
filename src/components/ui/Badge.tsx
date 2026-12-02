
import type { ReactNode } from "react";

type BadgeProps = {
  children: ReactNode;
  variant?: "success" | "warning" | "info" | "default";
};

export default function Badge({
  children,
  variant = "default",
}: BadgeProps) {
  return (
    <span className={`nexus-badge nexus-badge-${variant}`}>
      {children}
    </span>
  );
}
