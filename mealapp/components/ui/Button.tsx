import Link from "next/link";
import type { ComponentProps } from "react";

type Variant = "primary" | "outline" | "ghost" | "dark";
type Size = "sm" | "md";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap " +
  "transition-all duration-200 ease-out active:scale-95 " +
  "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-umeboshi/30 " +
  "disabled:pointer-events-none disabled:opacity-50";

const variants: Record<Variant, string> = {
  primary:
    "bg-umeboshi text-white shadow-[0_3px_0_0_var(--color-umeboshi-dark)] hover:-translate-y-0.5 hover:shadow-[0_5px_0_0_var(--color-umeboshi-dark)] active:translate-y-0.5 active:shadow-none",
  dark:
    "bg-nori text-white hover:-translate-y-0.5 hover:bg-nori/90 hover:shadow-lg hover:shadow-nori/25",
  outline:
    "border-2 border-nori/15 text-nori hover:border-nori hover:bg-nori hover:text-white",
  ghost: "text-nori/70 hover:bg-nori/5 hover:text-nori",
};

const sizes: Record<Size, string> = {
  sm: "px-4 py-1.5 text-sm",
  md: "px-6 py-3 text-base",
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
