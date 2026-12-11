"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/vendeur", label: "Tableau de bord", exact: true },
  { href: "/vendeur/jours", label: "Jours & créneaux" },
  { href: "/vendeur/menu", label: "Menu" },
];

// Prévus dans les prochaines étapes
const soon = ["Commandes", "Scan", "Courses"];

export default function VendorNav() {
  const pathname = usePathname();

  return (
    <nav className="-mx-5 mt-3 flex gap-1 overflow-x-auto px-5 text-sm">
      {tabs.map((t) => {
        const active = t.exact ? pathname === t.href : pathname.startsWith(t.href);
        return (
          <Link
            key={t.href}
            href={t.href}
            className={`whitespace-nowrap rounded-t-lg px-4 py-2 font-medium transition-colors ${
              active ? "bg-neutral-50 text-neutral-900" : "text-neutral-300 hover:bg-neutral-800 hover:text-white"
            }`}
          >
            {t.label}
          </Link>
        );
      })}
      {soon.map((label) => (
        <span key={label} className="cursor-not-allowed whitespace-nowrap px-4 py-2 text-neutral-600" title="Bientôt">
          {label}
        </span>
      ))}
    </nav>
  );
}
