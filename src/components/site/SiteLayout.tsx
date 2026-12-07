import type { ReactNode } from "react";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { OpinionPoll } from "./OpinionPoll";
import { cn } from "@/lib/utils";

export function SiteLayout({
  children,
  showPoll = true,
  className,
}: {
  children: ReactNode;
  showPoll?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("min-h-screen bg-background text-foreground", className)}>
      <Navbar />
      <main id="main-content" tabIndex={-1} className="pt-[var(--site-header-height)] print:pt-0">
        {children}
      </main>
      {showPoll && (
        <section className="mx-auto max-w-7xl px-4 pb-3 pt-8 print:hidden lg:px-8">
          <div className="mx-auto max-w-5xl">
            <OpinionPoll />
          </div>
        </section>
      )}
      <Footer />
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  showDivider = true,
  compact = false,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  showDivider?: boolean;
  compact?: boolean;
}) {
  return (
    <section
      className={cn("relative overflow-hidden bg-warm", showDivider && "border-b-4 border-gold")}
    >
      <div className="pointer-events-none absolute inset-0 bg-dots opacity-70" />
      <div
        className={cn(
          "relative mx-auto max-w-7xl px-4 text-start lg:px-8",
          compact ? "py-9 lg:py-11" : "py-16 lg:py-20",
        )}
      >
        {eyebrow && (
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-gold bg-white px-3 py-1 text-xs font-semibold text-gold-ink">
            <span className="h-1.5 w-1.5 rounded-full bg-gold" />
            {eyebrow}
          </div>
        )}
        <h1 className="section-title !mb-0 !border-0 !p-0 text-balance text-3xl font-extrabold md:text-4xl">
          {title}
        </h1>
        {description && (
          <p className="mt-4 max-w-3xl text-base font-medium leading-8 text-section-sub md:text-lg">
            {description}
          </p>
        )}
      </div>
    </section>
  );
}
