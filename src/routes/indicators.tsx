import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { YEARS } from "@/components/site/EnforcementCharts";
import { getSpotlight, nf, type YearFilter } from "@/lib/enforcement-kpis";
import { getLocale, useLocale, dictionaries } from "@/i18n";
import { Filter } from "lucide-react";

export const Route = createFileRoute("/indicators")({
  component: Indicators,
  head: () => {
    const dict = dictionaries[getLocale()];
    return {
      meta: [
        { title: dict["meta.indicatorsTitle"] },
        { name: "description", content: dict["meta.indicatorsDesc"] },
      ],
    };
  },
});

const ALL = new Set<number>(YEARS) as YearFilter;

function YearFilterBar({
  selected,
  setSelected,
}: {
  selected: YearFilter;
  setSelected: (s: YearFilter) => void;
}) {
  const toggle = (y: number) => {
    const next = new Set(selected);
    if (next.has(y)) next.delete(y);
    else next.add(y);
    setSelected(next.size === 0 ? ALL : next);
  };
  const isAll = selected.size === YEARS.length;
  const { t } = useLocale();
  return (
    <div
      role="group"
      aria-label={t("ind.yearLabel")}
      className="mx-auto mt-6 flex max-w-7xl flex-wrap items-center gap-2 rounded-xl border border-border bg-card p-3 shadow-soft px-4 lg:px-8"
    >
      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground">
        <Filter className="h-4 w-4" /> {t("ind.yearLabel")}
      </span>
      <button
        type="button"
        aria-pressed={isAll}
        onClick={() => setSelected(ALL)}
        className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors ${
          isAll
            ? "bg-primary text-primary-foreground"
            : "bg-secondary text-foreground/80 hover:bg-secondary/70"
        }`}
      >
        {t("ind.allYears")}
      </button>
      {YEARS.map((y) => (
        <button
          key={y}
          type="button"
          aria-pressed={selected.has(y)}
          onClick={() => toggle(y)}
          className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors ${
            selected.has(y)
              ? "bg-primary text-primary-foreground"
              : "bg-secondary text-foreground/80 hover:bg-secondary/70"
          }`}
        >
          {y}
        </button>
      ))}
    </div>
  );
}

function Indicators() {
  const [selected, setSelected] = useState<YearFilter>(ALL);
  const kpis = getSpotlight(selected);
  const { t, locale, dir } = useLocale();

  return (
    <SiteLayout>
      <PageHeader title={t("ind.title")} description={t("ind.desc")} />

      <YearFilterBar selected={selected} setSelected={setSelected} />
      <p
        aria-live="polite"
        className="mx-auto mt-4 max-w-7xl px-4 text-sm text-muted-foreground lg:px-8"
      >
        {t("ind.filterNote", { years: [...selected].sort().join(locale === "ar" ? "، " : ", ") })}
      </p>

      <section className="mx-auto max-w-7xl px-4 py-10 lg:px-8">
        <div className="mb-6 flex justify-end">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-semibold text-foreground/80 transition-colors hover:bg-secondary hover:text-primary"
          >
            {t("ind.backToDashboard")}
          </Link>
        </div>
        <div className="spotlight-cards grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {kpis.map((k) => {
            const hint = locale === "ar" ? k.hint : k.hintEn;
            return (
              <article
                key={k.id}
                dir={dir}
                className="glow-card flex flex-col rounded-xl border border-border bg-card p-6 shadow-soft transition-shadow hover:shadow-elevated"
              >
                <p className="text-5xl font-extrabold tabular-nums tracking-tight text-gold-ink">
                  <bdi>
                    {k.value}
                    {k.isPercent && k.value !== "—" ? "%" : ""}
                  </bdi>
                </p>
                <h2 className="mt-4 text-base font-bold leading-7 text-heading">
                  {locale === "ar" ? k.label : k.labelEn}
                </h2>
                {hint && <p className="mt-2 text-sm leading-6 text-muted-foreground">{hint}</p>}
                {k.basis && (
                  <details className="mt-auto pt-4 text-sm leading-6 text-muted-foreground">
                    <summary className="focus-ring cursor-pointer rounded text-primary">
                      {t("ind.calculation")}
                    </summary>
                    <p className="mt-1">
                      {t("ind.calculationBasis", {
                        part: nf(k.basis.part),
                        total: nf(k.basis.total),
                      })}
                    </p>
                  </details>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </SiteLayout>
  );
}
