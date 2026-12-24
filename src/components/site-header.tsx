"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { Brand } from "@/components/brand";
import { PreferencesControls } from "@/components/preferences-controls";
import { usePreferences } from "@/components/preferences-provider";
import type { MessageKey } from "@/lib/i18n/messages";

const links: { href: string; label: MessageKey }[] = [
  { href: "/", label: "navOverview" },
  { href: "/reports", label: "navReports" },
  { href: "/compare", label: "navCompare" },
  { href: "/methodology", label: "navMethodology" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { t } = usePreferences();
  return (
    <header className="site-header">
      <div className="shell header-inner">
        <Brand />
        <nav className="header-nav" aria-label={t("navLabel")}>
          {links.map((item) => (
            <Link key={item.href} href={item.href} aria-current={pathname === item.href ? "page" : undefined} className={`header-link${pathname === item.href ? " active" : ""}`}>
              {t(item.label)}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          <PreferencesControls className="header-preferences" />
          <Link href="/#analyze" className="btn-outline btn-sm header-cta">{t("newAnalysis")} <ArrowUpRight size={14} /></Link>
          <button className="mobile-menu-button" aria-label={t(open ? "closeMenu" : "openMenu")} aria-expanded={open} aria-controls="primary-mobile-menu" onClick={() => setOpen((value) => !value)}>
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>
      <nav id="primary-mobile-menu" className={`mobile-nav${open ? " open" : ""}`} aria-label={t("navLabel")}>
        <div className="shell">
          {links.map((item) => <Link key={item.href} href={item.href} aria-current={pathname === item.href ? "page" : undefined} onClick={() => setOpen(false)}>{t(item.label)}</Link>)}
          <Link href="/#analyze" onClick={() => setOpen(false)}>{t("newAnalysis")}</Link>
        </div>
      </nav>
    </header>
  );
}
