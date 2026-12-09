import type { ReactNode, ButtonHTMLAttributes } from "react";
import { m, type HTMLMotionProps } from "motion/react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary";
  children: ReactNode;
};

export default function Button({
  variant = "primary",
  children,
  className = "",
  ...props
}: ButtonProps) {
  const { onDrag, onDragStart, onDragEnd, ...rest } = props;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const _ = [onDrag, onDragStart, onDragEnd];

  return (
    <m.button
      className={`nexus-btn nexus-btn-${variant} ${className}`}
      whileTap={{ scale: 0.96 }}
      transition={{ type: "spring", stiffness: 400, damping: 30 }}
      {...(rest as unknown as HTMLMotionProps<"button">)}
    >
      {children}
    </m.button>
  );
}