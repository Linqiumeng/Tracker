"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Receipt, Scale, Target } from "lucide-react";

const TABS = [
  { href: "/",        label: "Overview", Icon: Home    },
  { href: "/expenses",label: "Expenses", Icon: Receipt },
  { href: "/weight",  label: "Weight",   Icon: Scale   },
  { href: "/goals",   label: "Goals",    Icon: Target  },
] as const;

export function Nav() {
  const pathname = usePathname();

  if (pathname === "/login" || pathname.startsWith("/auth")) return null;

  function isActive(href: string) {
    return href === "/" ? pathname === "/" : pathname.startsWith(href);
  }

  return (
    <>
      {/* ── Desktop: top bar ── */}
      <header className="hidden sm:flex fixed top-0 inset-x-0 z-40 h-12 items-center border-b border-neutral-100 bg-white/90 backdrop-blur-sm px-6 gap-6">
        <span className="text-sm font-medium text-neutral-900 mr-2">Tracker</span>
        <nav className="flex gap-1">
          {TABS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={`rounded-lg px-3 py-1.5 text-sm transition-colors ${
                isActive(href)
                  ? "bg-neutral-100 text-neutral-900 font-medium"
                  : "text-neutral-500 hover:text-neutral-900 hover:bg-neutral-50"
              }`}
            >
              {label}
            </Link>
          ))}
        </nav>
      </header>

      {/* ── Mobile: bottom tab bar ── */}
      <nav
        className="sm:hidden fixed bottom-0 inset-x-0 z-40 bg-white/90 backdrop-blur-sm border-t border-neutral-100 flex"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        {TABS.map(({ href, label, Icon }) => (
          <Link
            key={href}
            href={href}
            className={`flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[10px] transition-colors ${
              isActive(href)
                ? "text-neutral-900"
                : "text-neutral-400"
            }`}
          >
            <Icon
              className={`h-5 w-5 ${isActive(href) ? "stroke-[2]" : "stroke-[1.5]"}`}
            />
            {label}
          </Link>
        ))}
      </nav>
    </>
  );
}
