import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn, isExternal } from "@/lib/utils";
import { Arrow } from "./Arrow";

type Variant = "primary" | "outline" | "ghost";
type Size = "sm" | "md";

const base =
  "group/btn inline-flex items-center justify-center gap-3 font-medium tracking-[-0.01em] transition-[background-color,color,border-color,transform] duration-200 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none select-none";
const variants: Record<Variant, string> = {
  primary: "bg-acid text-acid-ink hover:bg-fg rounded-xs",
  outline: "border border-line-2 text-fg hover:border-fg rounded-xs",
  ghost: "text-fg hover:text-acid",
};
const sizes: Record<Size, string> = {
  sm: "min-h-10 px-4 text-sm",
  md: "min-h-12 px-6 text-[0.9375rem]",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", className = "") {
  return cn(base, variants[variant], variant === "ghost" ? "min-h-11 px-0" : sizes[size], className);
}

function Inner({ children, arrow }: { children: ReactNode; arrow?: "right" | "up-right" | false }) {
  return (
    <>
      <span>{children}</span>
      {arrow && (
        <Arrow
          dir={arrow}
          className="transition-transform duration-300 ease-out group-hover/btn:translate-x-0.5"
        />
      )}
    </>
  );
}

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  arrow = "right",
  className,
  children,
  ...rest
}: { href: string; variant?: Variant; size?: Size; arrow?: "right" | "up-right" | false; children: ReactNode } & Omit<
  ComponentProps<"a">,
  "href"
>) {
  const cls = buttonClass(variant, size, className);
  if (isExternal(href) || href.startsWith("mailto:")) {
    return (
      <a href={href} className={cls} target={isExternal(href) ? "_blank" : undefined} rel="noopener noreferrer" {...rest}>
        <Inner arrow={arrow === "right" && isExternal(href) ? "up-right" : arrow}>{children}</Inner>
      </a>
    );
  }
  return (
    <Link href={href} className={cls} {...rest}>
      <Inner arrow={arrow}>{children}</Inner>
    </Link>
  );
}

export function Button({
  variant = "primary",
  size = "md",
  arrow = false,
  className,
  children,
  ...rest
}: { variant?: Variant; size?: Size; arrow?: "right" | "up-right" | false; children: ReactNode } & ComponentProps<"button">) {
  return (
    <button className={buttonClass(variant, size, className)} {...rest}>
      <Inner arrow={arrow}>{children}</Inner>
    </button>
  );
}
