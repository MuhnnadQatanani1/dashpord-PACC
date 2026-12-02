import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { YEARS } from "@/lib/enforcement-kpis";
import { OBSERVATORY_DATA } from "@/data/generated/observatory-data";
import { formatCount, formatShare } from "@/lib/publication-format";
import { TERMS } from "@/i18n/terms";
import { getLocale, useLocale, dictionaries } from "@/i18n";
import { Filter, Lightbulb } from "lucide-react";

type YearFilter = Set<number>;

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
  const { t, dir } = useLocale();
  const toggle = (y: number) => {
    const next = new Set(selected);
    if (next.has(y)) next.delete(y);
    else next.add(y);
    setSelected(next.size === 0 ? ALL : next);
  };
  const isAll = selected.size === YEARS.length;

  return (
    <div className="ybar" dir={dir}>
      <Filter className="h-4 w-4 text-muted-foreground" />
      <span className="ybar-label">{t("ind.yearLabel")}</span>
      <button
        type="button"
        onClick={() => setSelected(ALL)}
        className={`ybar-btn ${isAll ? "is-active" : ""}`}
      >
        {t("ind.allYears")}
      </button>
      {YEARS.map((y) => (
        <button
          key={y}
          type="button"
          onClick={() => toggle(y)}
          className={`ybar-btn ${!isAll && selected.has(y) ? "is-active" : ""}`}
        >
          {y}
        </button>
      ))}
    </div>
  );
}

function Indicators() {
  const { t, dir, locale } = useLocale();
  const isAr = locale === "ar";
  const [selected, setSelected] = useState<YearFilter>(ALL);

  const inYears = <T extends { year: string }>(rows: readonly T[]) =>
    rows.filter((r) => selected.has(Number(r.year)));

  const complaints = inYears(OBSERVATORY_DATA.complaintsBySource);
  const totalComplaints = complaints.reduce((s, r) => s + r.total, 0);
  const anonymousComplaints = complaints.reduce((s, r) => s + r.anonymous, 0);
  const anonymousShare = totalComplaints > 0 ? (anonymousComplaints / totalComplaints) * 100 : 0;

  const methods = inYears(OBSERVATORY_DATA.complaintsByMethod);
  const electronicComplaints = methods.reduce((s, r) => s + r.electronic, 0);
  const electronicShare = totalComplaints > 0 ? (electronicComplaints / totalComplaints) * 100 : 0;

  const completed = inYears(OBSERVATORY_DATA.completedComplaints);
  const totalCompleted = completed.reduce((s, r) => s + r.total, 0);

  const investigations = inYears(OBSERVATORY_DATA.investigationByCrime);
  const totalInvestigations = investigations.reduce((s, r) => s + r.total, 0);

  const prosecution = inYears(OBSERVATORY_DATA.prosecutionReceived);
  const totalProsecution = prosecution.reduce((s, r) => s + r.totalReceived, 0);

  const court = inYears(OBSERVATORY_DATA.prosecutionAndCourt);
  const totalReferredToCourt = court.reduce((s, r) => s + r.casesReferredToCourt, 0);

  const verdicts = inYears(OBSERVATORY_DATA.courtVerdicts);
  const totalVerdicts = verdicts.reduce((s, r) => s + r.total, 0);
  const totalConvictions = verdicts.reduce((s, r) => s + r.convictions, 0);
  const totalConvictedPersons = verdicts.reduce((s, r) => s + r.convictedPersons, 0);
  const convictionRate = totalVerdicts > 0 ? (totalConvictions / totalVerdicts) * 100 : 0;

  const cards = [
    {
      id: "total-complaints",
      labelAr: `إجمالي ${TERMS.concepts.complaintsAndReports.ar}`,
      labelEn: `Total ${TERMS.concepts.complaintsAndReports.en}`,
      value: formatCount(totalComplaints, locale),
    },
    {
      id: "electronic-share",
      labelAr: `نسبة ${TERMS.concepts.complaintsAndReports.ar} عبر الوسائل الإلكترونية`,
      labelEn: `Share of ${TERMS.concepts.complaintsAndReports.en} via electronic means`,
      value: formatShare(electronicShare, locale, electronicComplaints),
    },
    {
      id: "anonymous-share",
      labelAr: `نسبة ${TERMS.concepts.complaintsAndReports.ar} المجهولة / غير المعروفة`,
      labelEn: `Share of anonymous / unknown ${TERMS.concepts.complaintsAndReports.en}`,
      value: formatShare(anonymousShare, locale, anonymousComplaints),
    },
    {
      id: "completed-complaints",
      labelAr: TERMS.dashboardCards.completedComplaints.ar,
      labelEn: TERMS.dashboardCards.completedComplaints.en,
      value: formatCount(totalCompleted, locale),
    },
    {
      id: "investigation-files",
      labelAr: TERMS.dashboardCards.investigationByCrime.ar,
      labelEn: TERMS.dashboardCards.investigationByCrime.en,
      value: formatCount(totalInvestigations, locale),
    },
    {
      id: "prosecution-received",
      labelAr: TERMS.dashboardCards.filesReferredToProsecution.ar,
      labelEn: TERMS.dashboardCards.filesReferredToProsecution.en,
      value: formatCount(totalProsecution, locale),
    },
    {
      id: "referred-to-court",
      labelAr: TERMS.dashboardCards.casesReferredToCourt.ar,
      labelEn: TERMS.dashboardCards.casesReferredToCourt.en,
      value: formatCount(totalReferredToCourt, locale),
    },
    {
      id: "conviction-rate",
      labelAr: "نسبة الإدانة من القضايا المفصولة بحكم",
      labelEn: "Conviction rate among adjudicated cases",
      value: `${formatShare(convictionRate, locale, totalConvictions)} (${formatCount(totalConvictedPersons, locale)} ${TERMS.concepts.convictedPersons[locale]})`,
    },
  ];

  return (
    <SiteLayout>
      <PageHeader
        eyebrow={TERMS.pages.keyFigures[locale]}
        title={TERMS.pages.keyFigures[locale]}
        description={t("ind.desc")}
      />

      <div className="mx-auto max-w-7xl px-4 py-10 lg:px-8" dir={dir}>
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <YearFilterBar selected={selected} setSelected={setSelected} />
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-semibold text-navy hover:bg-muted transition-colors"
          >
            <Lightbulb className="h-4 w-4 text-gold" />
            <span>{t("ind.backToDashboard")}</span>
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((c) => (
            <div
              key={c.id}
              className="rounded-xl border border-border bg-[#fbf8f1] p-6 shadow-sm"
            >
              <div className="mb-3 h-1 w-12 rounded bg-[#c5a06c]" />
              <div className="text-2xl font-bold text-[#8a6a35]">{c.value}</div>
              <div className="mt-2 text-sm font-medium text-foreground">
                {isAr ? c.labelAr : c.labelEn}
              </div>
            </div>
          ))}
        </div>
      </div>
    </SiteLayout>
  );
}
