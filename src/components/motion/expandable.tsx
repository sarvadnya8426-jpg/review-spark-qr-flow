import type { ReactNode } from "react";

/**
 * Opens and closes with a smooth height change. It is a CSS transition, so
 * clicking again halfway simply reverses from where it is.
 */
export function Expandable({
  open,
  children,
  as: Tag = "div",
  className = "",
}: {
  open: boolean;
  children: ReactNode;
  as?: "div" | "li";
  className?: string;
}) {
  return (
    <Tag className={`expandable ${className}`} data-open={open} inert={!open}>
      <div className="expandable-inner">{children}</div>
    </Tag>
  );
}
