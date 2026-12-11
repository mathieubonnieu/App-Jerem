import Link from "next/link";
import type { ComponentProps } from "react";

type Variant = "primary" | "outline" | "ghost";
type Size = "sm" | "md";

const base =
  "inline-flex items-center justify-center gap-2 rounded-xl font-semibold " +
  "transition-all duration-200 ease-out active:scale-95 " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 focus-visible:ring-offset-2 " +
  "disabled:pointer-events-none disabled:opacity-60";

const variants: Record<Variant, string> = {
  primary:
    "bg-orange-600 text-white shadow-sm hover:-translate-y-0.5 hover:bg-orange-700 hover:shadow-lg hover:shadow-orange-600/30",
  outline:
    "border border-orange-600 text-orange-700 hover:-translate-y-0.5 hover:bg-orange-600 hover:text-white hover:shadow-md hover:shadow-orange-600/25",
  ghost: "text-neutral-600 hover:bg-orange-50 hover:text-orange-700",
};

const sizes: Record<Size, string> = {
  sm: "px-3 py-1.5 text-sm",
  md: "px-4 py-3 text-base",
};

function classes(variant: Variant, size: Size, className = "") {
  return `${base} ${variants[variant]} ${sizes[size]} ${className}`;
}

type Common = { variant?: Variant; size?: Size };

// <Button> : un vrai bouton (formulaires, actions)
export function Button({
  variant = "primary",
  size = "md",
  className,
  ...props
}: Common & ComponentProps<"button">) {
  return <button className={classes(variant, size, className)} {...props} />;
}

// <ButtonLink> : un lien qui a l'apparence d'un bouton (navigation)
export function ButtonLink({
  variant = "primary",
  size = "md",
  className,
  ...props
}: Common & ComponentProps<typeof Link>) {
  return <Link className={classes(variant, size, className)} {...props} />;
}