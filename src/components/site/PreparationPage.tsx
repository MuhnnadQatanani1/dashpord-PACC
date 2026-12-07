import { SiteLayout } from "./SiteLayout";
import { useLocale } from "@/i18n";

export function PreparationPage({ title }: { title: string }) {
  const { t } = useLocale();

  return (
    <SiteLayout showPoll={false}>
      <section className="relative flex min-h-[min(36rem,calc(100svh-var(--site-header-height)))] items-center justify-center overflow-hidden border-b border-gold/35 bg-warm px-6 py-16 text-center sm:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-dots opacity-40"
        />
        <div className="relative w-full max-w-2xl">
          <div
            aria-hidden="true"
            className="mx-auto mb-9 flex w-fit items-center gap-5 rounded-2xl border border-gold/40 bg-card px-7 py-6 shadow-soft"
          >
            <div className="flex h-16 items-end gap-1.5 border-b border-gold/30 pb-1">
              <span className="preparation-bar h-5 w-2.5 rounded-t-sm bg-navy/40" />
              <span className="preparation-bar h-8 w-2.5 rounded-t-sm bg-navy/65" />
              <span className="preparation-bar h-12 w-2.5 rounded-t-sm bg-navy" />
              <span className="preparation-bar h-10 w-2.5 rounded-t-sm bg-gold" />
            </div>
            <div className="relative flex h-16 w-16 items-center justify-center rounded-full border-4 border-gold/20">
              <span className="preparation-ring absolute -inset-1 rounded-full border-4 border-transparent border-e-gold border-t-navy" />
              <span className="h-2.5 w-2.5 rounded-full bg-gold" />
            </div>
          </div>
          <h1 className="text-balance text-2xl font-bold leading-snug text-primary sm:text-4xl">
            {title}
          </h1>
          <p className="mt-5 text-base font-medium text-gold-ink sm:text-lg">
            {t("efforts.inProgress")}
          </p>
        </div>
      </section>
    </SiteLayout>
  );
}
