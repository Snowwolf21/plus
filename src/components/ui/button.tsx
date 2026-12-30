import Link, { type LinkProps } from "next/link";
import type { ComponentPropsWithRef, ReactNode } from "react";

type ButtonProps = ComponentPropsWithRef<"button"> & {
  variant?: "primary" | "outline" | "quiet" | "ghost";
  size?: "default" | "small" | "large" | "icon" | "mobile-nav";
};

type ButtonLinkProps = Omit<ComponentPropsWithRef<"a">, "href"> & {
  href: LinkProps["href"];
  variant?: "primary" | "outline" | "quiet" | "ghost";
  size?: "default" | "small" | "large" | "icon";
  children: ReactNode;
};

const variants = {
  primary: "border border-transparent bg-accent text-white hover:bg-accent-strong active:bg-accent-strong",
  outline: "border border-line bg-surface text-foreground hover:border-accent hover:bg-accent-wash hover:text-accent-strong",
  quiet: "border border-transparent bg-transparent text-muted hover:bg-slate-100 active:bg-slate-200",
  ghost: "border border-transparent bg-transparent text-muted hover:bg-slate-100 active:bg-slate-200",
} satisfies Record<NonNullable<ButtonProps["variant"]>, string>;

const sizes = {
  default: "min-h-11 gap-2 px-4 text-sm",
  small: "min-h-11 gap-2 px-3 text-xs",
  large: "min-h-[52px] gap-2 px-5 text-[15px]",
  icon: "size-11 gap-0 p-0",
  "mobile-nav": "min-h-11 gap-1 px-1 text-xs",
} satisfies Record<NonNullable<ButtonProps["size"]>, string>;

function buttonClassName(
  variant: NonNullable<ButtonProps["variant"]>,
  size: NonNullable<ButtonProps["size"]>,
  className: string,
) {
  return `inline-flex cursor-pointer items-center justify-center rounded-md font-semibold leading-tight text-center transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:pointer-events-none disabled:opacity-50 ${variants[variant]} ${sizes[size]} ${className}`;
}

export function Button({
  className = "",
  size = "default",
  variant = "primary",
  ...props
}: ButtonProps) {
  return (
    <button
      className={buttonClassName(variant, size, className)}
      {...props}
    />
  );
}

export function ButtonLink({
  children,
  className = "",
  href,
  size = "default",
  variant = "primary",
  ...props
}: ButtonLinkProps) {
  return (
    <Link
      className={buttonClassName(variant, size, className)}
      href={href}
      {...props}
    >
      {children}
    </Link>
  );
}
