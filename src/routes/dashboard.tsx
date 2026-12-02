import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { getDashboardSummary, YEARS } from "@/lib/enforcement-kpis";
import { IndicatorSource } from "@/components/site/IndicatorSource";
import { OBSERVATORY_DATA } from "@/data/generated/observatory-data";
import { DASHBOARD_CARD_POLICY, type DashboardCardId } from "@/data/publication-policy";
import { formatCount, formatShare, isSuppressedCount } from "@/lib/publication-format";
import { TERMS } from "@/i18n/terms";
import { getLocale, dictionaries, useLocale } from "@/i18n";
import { Filter, Info, Lightbulb, Table2 } from "lucide-react";

export const Route = createFileRoute("/dashboard")({
  component: Dashboard,
  head: () => {
    const dict = dictionaries[getLocale()];
    return {
      meta: [
        { title: dict["meta.dashboardTitle"] },
        { name: "description", content: dict["meta.dashboardDesc"] },
      ],
    };
  },
});

type YearFilter = Set<number>;
const ALL_YEARS = new Set<number>(YEARS) as YearFilter;

interface SeriesDef {
  key: string;
  labelAr: string;
  labelEn: string;
  color: string;
}

interface CardConfig {
  id: DashboardCardId;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  dataKey: string;
  supportsShareToggle?: boolean;
  carryOverNoteAr?: string;
  carryOverNoteEn?: string;
  series: SeriesDef[];
  getRows: (years: YearFilter) => Array<{ year: string; total?: number; [k: string]: number | string | undefined }>;
}

const NAVY = "#1b365d";
const GOLD = "#c5a06c";
const SLATE = "#64748b";
const TEAL = "#0f766e";
const AMBER = "#b45309";

function filterYears<T extends { year: string }>(rows: readonly T[], years: YearFilter): T[] {
  return rows.filter((r) => years.has(Number(r.year)));
}

const CARDS: CardConfig[] = [
  {
    id: "legislation",
    titleAr: TERMS.dashboardCards.legislation.ar,
    titleEn: TERMS.dashboardCards.legislation.en,
    subtitleAr: "توزيع التشريعات المقرة أو المعدلة حسب النوع",
    subtitleEn: "Distribution of enacted or amended legislation by type",
    dataKey: "legislations",
    series: [
      { key: "decreeLaw", labelAr: "قرار بقانون", labelEn: "Decree-Law", color: NAVY },
      { key: "presidentialDecree", labelAr: "مرسوم أو قرار رئاسي", labelEn: "Presidential Decree", color: GOLD },
      { key: "councilRegulation", labelAr: "نظام أو لائحة", labelEn: "Regulation / Bylaw", color: TEAL },
      { key: "instructions", labelAr: "تعليمات تنظيمية", labelEn: "Instructions", color: SLATE },
    ],
    getRows: (years) => filterYears(OBSERVATORY_DATA.legislation, years),
  },
  {
    id: "complaints_by_source",
    titleAr: TERMS.dashboardCards.complaintsBySource.ar,
    titleEn: TERMS.dashboardCards.complaintsBySource.en,
    subtitleAr: "التوزيع السنوي حسب مصدر التقديم (أفراد، مؤسسات، مجهول/غير معروف)",
    subtitleEn: "Annual distribution by submission source (individuals, institutions, anonymous/unknown)",
    dataKey: "complaintsBySource",
    supportsShareToggle: true,
    series: [
      { key: "individuals", labelAr: "أفراد", labelEn: "Individuals", color: NAVY },
      { key: "institutions", labelAr: "مؤسسات", labelEn: "Institutions", color: GOLD },
      { key: "anonymous", labelAr: "مجهول / غير معروف", labelEn: "Anonymous / Unknown", color: SLATE },
    ],
    getRows: (years) => filterYears(OBSERVATORY_DATA.complaintsBySource, years),
  },
  {
    id: "complaints_by_method",
    titleAr: TERMS.dashboardCards.complaintsByMethod.ar,
    titleEn: TERMS.dashboardCards.complaintsByMethod.en,
    subtitleAr: "التوزيع السنوي حسب طريقة الاستلام",
    subtitleEn: "Annual distribution by receipt method",
    dataKey: "complaintsByReceiptMethod",
    supportsShareToggle: true,
    series: [
      { key: "electronic", labelAr: "الوسائل الإلكترونية", labelEn: "Electronic means", color: NAVY },
      { key: "inPerson", labelAr: "الحضور الشخصي", labelEn: "In-person", color: GOLD },
      { key: "officialBodies", labelAr: "جهات رسمية", labelEn: "Official bodies", color: TEAL },
      { key: "monitoring", labelAr: "الرصد", labelEn: "Monitoring", color: AMBER },
    ],
    getRows: (years) => filterYears(OBSERVATORY_DATA.complaintsByMethod, years),
  },
  {
    id: "completed_complaints",
    titleAr: TERMS.dashboardCards.completedComplaints.ar,
    titleEn: TERMS.dashboardCards.completedComplaints.en,
    subtitleAr: "الإجمالي (قبل وبعد التحقيق) حسب النتيجة",
    subtitleEn: "Total completed (before and after investigation) by outcome",
    dataKey: "completedComplaints",
    carryOverNoteAr: "قد تشمل الشكاوى والبلاغات المدورة من سنوات سابقة",
    carryOverNoteEn: "May include complaints and reports carried over from previous years",
    series: [
      { key: "dismissal", labelAr: "حفظ", labelEn: "Dismissal", color: SLATE },
      { key: "lackOfJurisdiction", labelAr: "عدم اختصاص", labelEn: "Lack of jurisdiction", color: GOLD },
      { key: "referralToAttorneyGeneral", labelAr: "إحالة إلى النائب العام", labelEn: "Referral to Attorney General", color: NAVY },
    ],
    getRows: (years) => filterYears(OBSERVATORY_DATA.completedComplaints, years),
  },
  {
    id: "investigation_by_crime",
    titleAr: TERMS.dashboardCards.investigationByCrime.ar,
    titleEn: TERMS.dashboardCards.investigationByCrime.en,
    subtitleAr: "الملفات التحقيقية المنجزة لدى الهيئة مصنفة حسب الفئة العامة للجريمة",
    subtitleEn: "Investigation files completed by the Commission grouped by general crime category",
    dataKey: "investigationFilesByQualification",
    carryOverNoteAr: "قد تشمل ملفات تحقيقية مدورة من سنوات سابقة",
    carryOverNoteEn: "May include investigation files carried over from previous years",
    series: [
      { key: "abuse_of_office", labelAr: TERMS.crimeCategories.abuse_of_office.ar, labelEn: TERMS.crimeCategories.abuse_of_office.en, color: NAVY },
      { key: "financial_corruption", labelAr: TERMS.crimeCategories.financial_corruption.ar, labelEn: TERMS.crimeCategories.financial_corruption.en, color: GOLD },
      { key: "forgery", labelAr: TERMS.crimeCategories.forgery.ar, labelEn: TERMS.crimeCategories.forgery.en, color: TEAL },
      { key: "favoritism", labelAr: TERMS.crimeCategories.favoritism.ar, labelEn: TERMS.crimeCategories.favoritism.en, color: AMBER },
      { key: "other", labelAr: TERMS.crimeCategories.other.ar, labelEn: TERMS.crimeCategories.other.en, color: SLATE },
    ],
    getRows: (years) => filterYears(OBSERVATORY_DATA.investigationByCrime, years),
  },
  {
    id: "files_referred_to_prosecution",
    titleAr: TERMS.dashboardCards.filesReferredToProsecution.ar,
    titleEn: TERMS.dashboardCards.filesReferredToProsecution.en,
    subtitleAr: "إجمالي ملفات التحقيق الجزائي الواردة إلى نيابة مكافحة الفساد",
    subtitleEn: "Total criminal investigation files received by the Anti-Corruption Prosecution",
    dataKey: "filesReferredToProsecutionBySource",
    carryOverNoteAr: "قد تشمل ملفات تحقيقية مدورة من سنوات سابقة",
    carryOverNoteEn: "May include investigation files carried over from previous years",
    series: [
      { key: "totalReceived", labelAr: "إجمالي القضايا الواردة", labelEn: "Total cases received", color: NAVY },
    ],
    getRows: (years) => filterYears(OBSERVATORY_DATA.prosecutionReceived, years),
  },
  {
    id: "cases_referred_to_court",
    titleAr: TERMS.dashboardCards.casesReferredToCourt.ar,
    titleEn: TERMS.dashboardCards.casesReferredToCourt.en,
    subtitleAr: "القضايا المحالة من نيابة مكافحة الفساد إلى محكمة مكافحة الفساد",
    subtitleEn: "Cases referred from the Anti-Corruption Prosecution to the Anti-Corruption Court",
    dataKey: "prosecutionFilesCompletedByProcedure",
    carryOverNoteAr: "قد تشمل ملفات تحقيقية مدورة من سنوات سابقة",
    carryOverNoteEn: "May include investigation files carried over from previous years",
    series: [
      { key: "casesReferredToCourt", labelAr: "إحالة لمحكمة مكافحة الفساد", labelEn: "Referred to Court", color: NAVY },
    ],
    getRows: (years) => filterYears(OBSERVATORY_DATA.prosecutionAndCourt, years),
  },
  {
    id: "cases_adjudicated",
    titleAr: TERMS.dashboardCards.casesAdjudicated.ar,
    titleEn: TERMS.dashboardCards.casesAdjudicated.en,
    subtitleAr: "توزيع القضايا المفصولة بحكم بين الإدانة والنتائج الأخرى",
    subtitleEn: "Cases adjudicated by verdict: convictions vs other outcomes",
    dataKey: "courtVerdictResults",
    carryOverNoteAr: "قد تشمل قضايا مدورة من سنوات سابقة",
    carryOverNoteEn: "May include cases carried over from previous years",
    series: [
      { key: "convictions", labelAr: "إدانة", labelEn: "Convictions", color: NAVY },
      { key: "otherOutcomes", labelAr: "نتائج أخرى", labelEn: "Other outcomes", color: GOLD },
    ],
    getRows: (years) => filterYears(OBSERVATORY_DATA.courtVerdicts, years),
  },
  {
    id: "convicted_in_court",
    titleAr: TERMS.dashboardCards.convictedInCourt.ar,
    titleEn: TERMS.dashboardCards.convictedInCourt.en,
    subtitleAr: "العدد السنوي للمدانين في محكمة مكافحة الفساد",
    subtitleEn: "Annual number of convicted persons in the Anti-Corruption Court",
    dataKey: "courtVerdictResults-convicted",
    carryOverNoteAr: "قد تشمل قضايا مدورة من سنوات سابقة",
    carryOverNoteEn: "May include cases carried over from previous years",
    series: [
      { key: "convictedPersons", labelAr: TERMS.concepts.convictedPersons.ar, labelEn: TERMS.concepts.convictedPersons.en, color: GOLD },
    ],
    getRows: (years) => filterYears(OBSERVATORY_DATA.courtVerdicts, years),
  },
];

function YearFilterBar({
  selected,
  setSelected,
}: {
  selected: YearFilter;
  setSelected: (y: YearFilter) => void;
}) {
  const { t, dir } = useLocale();
  const toggle = (y: number) => {
    const next = new Set(selected);
    if (next.has(y)) next.delete(y);
    else next.add(y);
    setSelected(next.size === 0 ? ALL_YEARS : next);
  };
  const isAll = selected.size === YEARS.length;

  return (
    <div className="ybar" dir={dir}>
      <Filter className="h-4 w-4 text-muted-foreground" />
      <span className="ybar-label">{t("dash2.yearFilter")}</span>
      <button
        type="button"
        onClick={() => setSelected(ALL_YEARS)}
        className={`ybar-btn ${isAll ? "is-active" : ""}`}
      >
        {t("dash2.allYears")}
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

function DashboardCard({ card, years }: { card: CardConfig; years: YearFilter }) {
  const { locale, dir, t } = useLocale();
  const isAr = locale === "ar";
  const [showTable, setShowTable] = useState(false);
  const [mode, setMode] = useState<"count" | "share">("count");

  const rawRows = card.getRows(years);
  const chartRows = rawRows.map((r) => {
    const out: Record<string, string | number | null> = { year: r.year };
    const rowTotal =
      typeof r.total === "number"
        ? r.total
        : card.series.reduce((s, ser) => s + (Number(r[ser.key]) || 0), 0);

    for (const ser of card.series) {
      const val = Number(r[ser.key]) || 0;
      if (isSuppressedCount(val)) {
        // Do not plot suppressed small values (1-4) as exact numbers on charts
        out[ser.key] = null;
      } else if (mode === "share" && card.supportsShareToggle) {
        out[ser.key] = rowTotal > 0 ? Number(((val / rowTotal) * 100).toFixed(1)) : 0;
      } else {
        out[ser.key] = val;
      }
    }
    return out;
  });

  const periodTotal = rawRows.reduce((acc, r) => {
    const rowTotal =
      typeof r.total === "number"
        ? r.total
        : card.series.reduce((s, ser) => s + (Number(r[ser.key]) || 0), 0);
    return acc + rowTotal;
  }, 0);

  return (
    <article className="rounded-xl border border-border bg-card p-6 shadow-sm" dir={dir}>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-foreground">
            {isAr ? card.titleAr : card.titleEn}
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {isAr ? card.subtitleAr : card.subtitleEn}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-navy/10 px-3 py-1 text-xs font-semibold text-navy">
            {isAr ? `الإجمالي: ${formatCount(periodTotal, "ar")}` : `Total: ${formatCount(periodTotal, "en")}`}
          </span>
          {card.supportsShareToggle && (
            <div className="inline-flex rounded-md border border-border bg-muted/40 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setMode("count")}
                className={`rounded px-2.5 py-1 font-medium transition-colors ${
                  mode === "count" ? "bg-navy text-white" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {isAr ? "العدد" : "Count"}
              </button>
              <button
                type="button"
                onClick={() => setMode("share")}
                className={`rounded px-2.5 py-1 font-medium transition-colors ${
                  mode === "share" ? "bg-navy text-white" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {isAr ? "النسبة %" : "Share %"}
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={() => setShowTable((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1 text-xs font-medium text-foreground hover:bg-muted transition-colors"
            aria-label={t("dash2.toggleDataAria")}
          >
            <Table2 className="h-3.5 w-3.5" />
            <span>{showTable ? (isAr ? "إخفاء الجدول" : "Hide table") : (isAr ? "عرض الجدول" : "Show table")}</span>
          </button>
        </div>
      </div>

      <div className="h-72 w-full" dir="ltr">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartRows} margin={{ top: 10, right: 16, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="year" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} unit={mode === "share" && card.supportsShareToggle ? "%" : ""} />
            <Tooltip
              formatter={(value: unknown, name: unknown) => {
                if (value === null || value === undefined) return [TERMS.smallNumber[locale], String(name)];
                if (mode === "share" && card.supportsShareToggle) return [`${value}%`, String(name)];
                return [formatCount(Number(value), locale), String(name)];
              }}
            />
            <Legend />
            {card.series.map((ser) => (
              <Bar
                key={ser.key}
                dataKey={ser.key}
                name={isAr ? ser.labelAr : ser.labelEn}
                fill={ser.color}
                radius={[4, 4, 0, 0]}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>

      {showTable && (
        <div className="mt-4 overflow-x-auto rounded-lg border border-border">
          <table className="w-full text-sm">
            <thead className="bg-muted/60 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-3 py-2 text-start">{t("dash2.colYear")}</th>
                {card.series.map((ser) => (
                  <th key={ser.key} className="px-3 py-2 text-start">
                    {isAr ? ser.labelAr : ser.labelEn}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rawRows.map((r) => {
                const rowTotal =
                  typeof r.total === "number"
                    ? r.total
                    : card.series.reduce((s, ser) => s + (Number(r[ser.key]) || 0), 0);
                return (
                  <tr key={r.year} className="hover:bg-muted/30">
                    <td className="px-3 py-2 font-semibold">{r.year}</td>
                    {card.series.map((ser) => {
                      const val = Number(r[ser.key]) || 0;
                      const share = rowTotal > 0 ? (val / rowTotal) * 100 : 0;
                      return (
                        <td key={ser.key} className="px-3 py-2">
                          {mode === "share" && card.supportsShareToggle
                            ? formatShare(share, locale, val)
                            : formatCount(val, locale)}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {(card.carryOverNoteAr || card.carryOverNoteEn) && (
        <div className="note mt-3">
          <Info className="note-icon" />
          <p className="note-line">{isAr ? card.carryOverNoteAr : card.carryOverNoteEn}</p>
        </div>
      )}

      <div className="mt-3">
        <IndicatorSource dataKey={card.dataKey} years={years} />
      </div>
    </article>
  );
}

function Dashboard() {
  const { t, dir, locale } = useLocale();
  const [selected, setSelected] = useState<YearFilter>(ALL_YEARS);
  const summaryKpis = getDashboardSummary(selected);
  const visibleCards = CARDS.filter((c) => DASHBOARD_CARD_POLICY[c.id]);

  return (
    <SiteLayout>
      <PageHeader
        eyebrow={t("dash2.eyebrow")}
        title={t("dash2.title")}
        description={t("dash2.desc")}
      />

      <div className="mx-auto max-w-7xl px-4 py-10 lg:px-8" dir={dir}>
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <YearFilterBar selected={selected} setSelected={setSelected} />
          <Link
            to="/indicators"
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-semibold text-navy hover:bg-muted transition-colors"
          >
            <Lightbulb className="h-4 w-4 text-gold" />
            <span>{TERMS.pages.keyFigures[locale]}</span>
          </Link>
        </div>

        <div className="kpi-row mb-10">
          {summaryKpis.map((k) => (
            <div key={k.id} dir={dir} className="kpi">
              <div className="lbl">{locale === "ar" ? k.label : k.labelEn}</div>
              <div className="num" dir={dir}>
                {k.value}
              </div>
            </div>
          ))}
        </div>

        <div className="grid gap-8">
          {visibleCards.map((card) => (
            <DashboardCard key={card.id} card={card} years={selected} />
          ))}
        </div>
      </div>
    </SiteLayout>
  );
}
