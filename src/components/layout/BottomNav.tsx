"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { BookOpen, Clock, ScanLine, User } from "lucide-react";
import { useStudioTheme } from "@/components/theme/ThemeContext";

const NAV_ITEMS = [
  { href: "/", label: "Tara", icon: ScanLine },
  { href: "/history", label: "Geçmiş", icon: Clock },
  { href: "/guide", label: "Rehber", icon: BookOpen },
  { href: "/profile", label: "Profil", icon: User },
] as const;

export function BottomNav() {
  const pathname = usePathname();
  const { theme } = useStudioTheme();

  return (
    <nav
      aria-label="Ana gezinme"
      style={{ backgroundColor: theme.chromeBg }}
      className="shrink-0 z-40 w-full border-t border-white/10 px-2.5 pt-2 pb-safe backdrop-blur-lg transition-colors duration-300"
    >
      <ul className="grid grid-cols-4 gap-1.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={`relative isolate flex flex-col items-center justify-center gap-1 rounded-2xl py-2 text-[11px] font-semibold transition-colors ${
                  isActive ? "text-white" : "text-cream/65 hover:text-cream"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="bottom-nav-active-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    style={{ backgroundColor: theme.activePillBg }}
                    className="absolute inset-0 -z-10 rounded-2xl shadow-sm"
                  />
                )}
                <Icon
                  className="h-5 w-5"
                  strokeWidth={isActive ? 2.4 : 1.9}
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
