"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/vendor", label: "Tableau de bord", exact: true },
  { href: "/vendor/orders", label: "Commandes" },
  { href: "/vendor/scan", label: "Scan" },
  { href: "/vendor/days", label: "Jours & créneaux" },
  { href: "/vendor/menu", label: "Menu" },
  { href: "/vendor/options", label: "Options" },
];

// Prévus dans les prochaines étapes
const soon = ["Courses"];

export default function VendorNav() {
  const pathname = usePathname();

  return (
    <nav className="-mx-5 mt-5 flex gap-1 overflow-x-auto px-5 text-sm">
      {tabs.map((t) => {
        const active = t.exact ? pathname === t.href : pathname.startsWith(t.href);
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={active ? "page" : undefined}
            className={`whitespace-nowrap rounded-t-2xl px-4 py-2.5 font-semibold transition-colors ${
              active ? "bg-mist text-nori" : "text-white/70 hover:bg-white/10 hover:text-white"
            }`}
          >
            {t.label}
          </Link>
        );
      })}
      {soon.map((label) => (
        <span key={label} className="cursor-not-allowed whitespace-nowrap px-4 py-2.5 text-white/30" title="Bientôt disponible">
          {label}
        </span>
      ))}
    </nav>
  );
}
