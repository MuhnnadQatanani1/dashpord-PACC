import { Link } from "@tanstack/react-router";
import { Menu, X, ChevronDown, ShieldAlert, Languages, Search } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";

import { useLocale } from "@/i18n";
import type { Dict } from "@/i18n/ar";

type NavLeaf = { to: string; label: keyof Dict };
type NavGroup = { label: keyof Dict; children: NavLeaf[] };
type NavItem = NavLeaf | NavGroup;

const NAV: NavItem[] = [
  { to: "/", label: "nav.home" },
  {
    label: "nav.about",
    children: [
      { to: "/about", label: "nav.observatory" },
      { to: "/concepts", label: "nav.concepts" },
    ],
  },
  {
    label: "nav.indicators",
    children: [
      { to: "/main-indicators", label: "nav.enforcement" },
      { to: "/main-indicators-efforts", label: "nav.efforts" },
    ],
  },
  {
    label: "nav.data",
    children: [
      { to: "/dashboard", label: "nav.dashboard" },
      { to: "/indicators", label: "nav.spotlight" },
      { to: "/stories", label: "nav.stories" },
    ],
  },
  {
    label: "nav.reports",
    children: [
      { to: "/reports/annual", label: "nav.annual" },
      { to: "/reports/specialized", label: "nav.specialized" },
      { to: "/reports/surveys", label: "nav.surveys" },
      { to: "/reports/international", label: "nav.international" },
    ],
  },
];

function isGroup(item: NavItem): item is NavGroup {
  return "children" in item;
}

const SEARCH_ITEMS: Array<NavLeaf & { keywords: string }> = [
  { to: "/", label: "nav.home", keywords: "الرئيسية home المرصد الوطني مؤشرات الفساد" },
  {
    to: "/about",
    label: "nav.observatory",
    keywords: "من نحن عن المرصد هيئة مكافحة الفساد observatory pacc about us رؤية رسالة منهجية",
  },
  {
    to: "/concepts",
    label: "nav.concepts",
    keywords: "المفاهيم المصطلحات concepts terms نزاهة حوكمة فساد",
  },
  {
    to: "/main-indicators",
    label: "nav.enforcement",
    keywords: "مؤشرات إنفاذ القانون law enforcement شكاوى تحقيق محاكم نيابة المؤشرات الرئيسية",
  },
  {
    to: "/main-indicators-efforts",
    label: "nav.efforts",
    keywords: "جهود مكافحة الفساد anti corruption efforts توعية وقاية تعاون المؤشرات الرئيسية",
  },
  {
    to: "/dashboard",
    label: "nav.dashboard",
    keywords: "لوحة البيانات التفاعلية dashboard charts filters مؤشرات",
  },
  {
    to: "/indicators",
    label: "nav.spotlight",
    keywords: "أرقام تحت الضوء figures focus statistics مؤشرات",
  },
  { to: "/stories", label: "nav.stories", keywords: "قصص البيانات data stories trends اتجاهات" },
  { to: "/reports/annual", label: "nav.annual", keywords: "تقارير سنوية دورية annual reports" },
  {
    to: "/reports/specialized",
    label: "nav.specialized",
    keywords: "تقارير متخصصة specialized reports دراسات",
  },
  { to: "/reports/surveys", label: "nav.surveys", keywords: "استطلاعات رأي surveys opinion polls" },
  {
    to: "/reports/international",
    label: "nav.international",
    keywords: "إضاءات دولية international uncac مؤشرات عالمية",
  },
];

function normalizeSearch(value: string) {
  return value
    .toLowerCase()
    .replace(/[إأآا]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .trim();
}

function SiteSearch({ id, onNavigate }: { id: string; onNavigate?: () => void }) {
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const { t } = useLocale();

  const results = useMemo(() => {
    const q = normalizeSearch(query);
    if (q.length < 2) return [];
    return SEARCH_ITEMS.filter((item) =>
      normalizeSearch(`${t(item.label)} ${item.keywords}`).includes(q),
    ).slice(0, 6);
  }, [query, t]);

  const goToFirst = () => {
    const first = results[0];
    if (!first) return;
    window.location.href = first.to;
    onNavigate?.();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      goToFirst();
    }
    if (event.key === "Escape") {
      setFocused(false);
      setQuery("");
    }
  };

  return (
    <div className="relative w-full xl:w-40 2xl:w-60">
      <label className="sr-only" htmlFor={id}>
        {t("search.label")}
      </label>
      <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <input
        id={id}
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => window.setTimeout(() => setFocused(false), 140)}
        onKeyDown={onKeyDown}
        placeholder={t("search.placeholder")}
        autoComplete="off"
        className="focus-ring h-10 w-full rounded-lg border border-border bg-card pe-3 ps-9 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground hover:bg-secondary/60"
      />
      {focused && query.trim().length >= 2 && (
        <div className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-border bg-popover shadow-elevated">
          {results.length > 0 ? (
            results.map((item) => (
              <a
                key={item.to}
                href={item.to}
                onClick={onNavigate}
                className="block px-3 py-2 text-sm font-medium text-foreground/85 hover:bg-secondary hover:text-primary"
              >
                {t(item.label)}
              </a>
            ))
          ) : (
            <div className="px-3 py-2 text-sm text-muted-foreground">{t("search.noResults")}</div>
          )}
        </div>
      )}
    </div>
  );
}

function DropdownGroup({ item }: { item: NavGroup }) {
  const [open, setOpen] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);
  const { t } = useLocale();
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [pos, setPos] = useState<{ top: number; right: number }>({ top: 0, right: 0 });
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const cancelClose = useCallback(() => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  }, []);

  const scheduleClose = useCallback(() => {
    cancelClose();
    closeTimer.current = setTimeout(() => setOpen(false), 100);
  }, [cancelClose]);

  useEffect(() => () => cancelClose(), [cancelClose]);

  const show = useCallback(() => {
    cancelClose();
    if (btnRef.current) {
      const rect = btnRef.current.getBoundingClientRect();
      setPos({ top: rect.bottom + 4, right: window.innerWidth - rect.right });
    }
    setOpen(true);
  }, [cancelClose]);

  return (
    <div className="relative pb-2" onMouseEnter={show} onMouseLeave={scheduleClose}>
      <button
        ref={btnRef}
        className="focus-ring inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2.5 py-2.5 text-base font-semibold text-white/90 transition-colors hover:bg-white/15 hover:text-white"
      >
        {t(item.label)} <ChevronDown className="h-3.5 w-3.5" />
      </button>
      {mounted &&
        createPortal(
          <div
            onMouseEnter={cancelClose}
            onMouseLeave={scheduleClose}
            className={`fixed z-[10000] min-w-[220px] rounded-xl border border-border bg-popover p-1 shadow-elevated ${
              open ? "visible opacity-100" : "invisible opacity-0"
            }`}
            style={{ top: pos.top, right: pos.right }}
          >
            {item.children.map((c) => (
              <Link
                key={c.to}
                to={c.to}
                activeProps={{ className: "bg-accent-soft text-heading" }}
                className="block rounded-md px-3.5 py-2.5 text-[15px] font-medium text-foreground/90 hover:bg-accent-soft hover:text-heading"
                onClick={() => setOpen(false)}
              >
                {t(c.label)}
              </Link>
            ))}
          </div>,
          document.body,
        )}
    </div>
  );
}

export function Navbar() {
  const [open, setOpen] = useState(false);
  const { t, toggle } = useLocale();
  return (
    <header className="top fixed inset-x-0 top-0 z-[9999] bg-navy print:hidden">
      <div className="mx-auto flex min-h-24 max-w-[92rem] items-center justify-between gap-3 px-4 sm:px-6 lg:min-h-28 lg:gap-5 lg:px-8">
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <Link
            to="/"
            onClick={() => setOpen(false)}
            aria-label={t("common.logoAlt")}
            className="focus-ring flex h-14 w-12 items-center justify-center rounded-lg p-1 sm:h-16 sm:w-14"
          >
            <img src="/observatory-logo.png" alt="" className="h-full w-full object-contain" />
          </Link>
          <a
            href="https://www.pacc.ps/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t("footer.officialSite")}
            className="focus-ring flex items-center rounded-md"
          >
            <img
              src="/pacc-logo.png"
              alt="PACC"
              className="h-12 w-10 shrink-0 object-contain sm:h-14 sm:w-14"
            />
          </a>
        </div>

        <nav className="hidden xl:flex items-center gap-1">
          {NAV.map((n) =>
            isGroup(n) ? (
              <DropdownGroup key={String(n.label)} item={n} />
            ) : (
              <Link
                key={n.to}
                to={n.to}
                activeProps={{ className: "bg-gold text-navy hover:bg-gold-light" }}
                inactiveProps={{ className: "text-white/95 hover:bg-white/15 hover:text-white" }}
                activeOptions={{ exact: true }}
                className="focus-ring rounded-md px-4 py-2.5 text-base font-semibold tracking-wide transition-colors"
              >
                {t(n.label)}
              </Link>
            ),
          )}
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden lg:block">
            <SiteSearch id="site-search-desktop" />
          </div>
          <button
            onClick={toggle}
            aria-label={t("nav.switchLang")}
            className="focus-ring inline-flex h-10 items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-3 text-sm font-semibold text-white transition-colors hover:bg-white/20"
          >
            <Languages className="h-4 w-4" />
            {t("nav.langLabel")}
          </button>
          <a
            href="https://www.pacc.ps/complaints/create"
            target="_blank"
            rel="noopener noreferrer"
            className="focus-ring hidden shrink-0 whitespace-nowrap lg:inline-flex items-center gap-2 rounded-lg bg-gold px-4 py-2 text-sm font-semibold text-navy shadow-soft transition-colors hover:bg-gold-light"
          >
            <ShieldAlert className="h-4 w-4" /> {t("nav.report")}
          </a>
          <button
            className="focus-ring xl:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/25 bg-white/10 text-white"
            onClick={() => setOpen((v) => !v)}
            aria-label={t("common.menu")}
            aria-expanded={open}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="max-h-[calc(100dvh-var(--site-header-height))] overflow-y-auto border-t border-gold/40 bg-navy xl:hidden">
          <nav className="mx-auto grid max-w-7xl gap-1 px-4 py-3">
            <div className="mb-2 lg:hidden">
              <SiteSearch id="site-search-mobile" onNavigate={() => setOpen(false)} />
            </div>
            {NAV.flatMap((n) => (isGroup(n) ? n.children : [n])).map((c) => (
              <Link
                key={c.to}
                to={c.to}
                onClick={() => setOpen(false)}
                activeProps={{ className: "bg-gold text-navy hover:bg-gold-light" }}
                inactiveProps={{ className: "text-white/95 hover:bg-white/15 hover:text-white" }}
                activeOptions={{ exact: true }}
                className="rounded-md px-3.5 py-2.5 text-[15px] font-semibold transition-colors"
              >
                {t(c.label)}
              </Link>
            ))}
            <a
              href="https://www.pacc.ps/complaints/create"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-gold px-4 py-2.5 text-sm font-semibold text-navy"
            >
              <ShieldAlert className="h-4 w-4" /> {t("nav.report")}
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
