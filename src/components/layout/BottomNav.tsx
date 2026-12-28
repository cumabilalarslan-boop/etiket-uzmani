"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { BookOpen, Clock, ScanLine, User } from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "Tara", icon: ScanLine },
  { href: "/history", label: "Geçmiş", icon: Clock },
  { href: "/guide", label: "Rehber", icon: BookOpen },
  { href: "/profile", label: "Profil", icon: User },
] as const;

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Ana gezinme"
      className="sticky bottom-0 z-40 mt-auto w-full border-t border-border-soft bg-surface/95 px-2 pt-2 pb-safe backdrop-blur-lg"
    >
      <ul className="grid grid-cols-4 gap-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={`relative flex flex-col items-center justify-center gap-1 rounded-2xl py-2 text-[11px] font-semibold transition-colors ${
                  isActive ? "text-sage" : "text-ink-subtle hover:text-ink"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="bottom-nav-active-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    className="absolute inset-x-2 inset-y-0.5 -z-10 rounded-2xl bg-sage-soft"
                  />
                )}
                <Icon
                  className="h-5 w-5"
                  strokeWidth={isActive ? 2.3 : 1.9}
                />
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
