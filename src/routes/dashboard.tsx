import { createFileRoute } from "@tanstack/react-router";
import { useState, type ReactElement } from "react";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import {
  YEARS,
  LegislationsChart,
  ComplaintsBySourceChart,
  ComplaintsBySourcePeriodChart,
  ComplaintsBySectorChart,
  ComplaintsByReceiptMethodChart,
  ComplaintsByReceiptMethodPeriodChart,
  InvestigationFilesChart,
  CompletedComplaintsChart,
  FilesReferredBySourceChart,
  ProsecutionIndictmentsChart,
  FilesCompletedByProcedureChart,
  DefendantsByGenderChart,
  CourtVerdictsChart,
  ConvictedCountChart,
} from "@/components/site/EnforcementCharts";
import { DataTable } from "@/components/site/DataTable";
import { getDashboardSummary } from "@/lib/enforcement-kpis";
import { dashboardData, type SubTable } from "@/data/dashboardData";
import { getLocale, dictionaries, useLocale } from "@/i18n";
import type { Dict } from "@/i18n/ar";
import { Filter, Info, Table2 } from "lucide-react";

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

interface IndicatorDef {
  id: number;
  titleKey: keyof Dict;
  dataKey: string;
  Chart: (p: { selected: YearFilter }) => ReactElement;
  table: () => SubTable;
  /** One entry per line inside the shared note box; `label` is rendered bold. */
  note?: TableNote[];
  noteEn?: TableNote[];
}

interface TableNote {
  label: string;
  text: string;
}

const INDICATORS: IndicatorDef[] = [
  {
    id: 1,
    titleKey: "dash2.ind1T",
    dataKey: "legislations",
    Chart: LegislationsChart,
    table: () => dashboardData.legislations,
  },
  {
    id: 2,
    titleKey: "dash2.ind2T",
    dataKey: "complaintsBySource",
    Chart: ComplaintsBySourceChart,
    table: () => dashboardData.complaintsBySource,
    note: [{ label: "", text: "شكوى أو بلاغ مقدم بشكل مشترك من ذكر وأنثى معاً" }],
    noteEn: [{ label: "", text: "Complaint or report submitted jointly by a male and a female" }],
  },
  {
    id: 13,
    titleKey: "dash2.ind13T",
    dataKey: "complaintsBySource",
    Chart: ComplaintsBySourcePeriodChart,
    table: () => dashboardData.complaintsBySource,
    note: [{ label: "", text: "شكوى أو بلاغ مقدم بشكل مشترك من ذكر وأنثى معاً" }],
    noteEn: [{ label: "", text: "Complaint or report submitted jointly by a male and a female" }],
  },
  {
    id: 3,
    titleKey: "dash2.ind3T",
    dataKey: "complaintsBySector",
    Chart: ComplaintsBySectorChart,
    table: () => dashboardData.complaintsBySector,
  },
  {
    id: 4,
    titleKey: "dash2.ind4T",
    dataKey: "complaintsByReceiptMethod",
    Chart: ComplaintsByReceiptMethodChart,
    table: () => dashboardData.complaintsByReceiptMethod,
  },
  {
    id: 14,
    titleKey: "dash2.ind14T",
    dataKey: "complaintsByReceiptMethod",
    Chart: ComplaintsByReceiptMethodPeriodChart,
    table: () => dashboardData.complaintsByReceiptMethod,
  },
  {
    id: 5,
    titleKey: "dash2.ind5T",
    dataKey: "investigationFilesByQualification",
    Chart: InvestigationFilesChart,
    table: () => dashboardData.investigationFilesByQualification,
    note: [{ label: "ملاحظة:", text: "قد تشمل ملفات تحقيقية مدورة من سنوات سابقة" }],
    noteEn: [
      { label: "Note:", text: "May include investigation files carried over from previous years" },
    ],
  },
  {
    id: 6,
    titleKey: "dash2.ind6T",
    dataKey: "completedComplaints",
    Chart: CompletedComplaintsChart,
    table: () => dashboardData.completedComplaints.totalAtCommission,
    note: [
      { label: "ملاحظة:", text: "قد تشمل شكاوى وبلاغات مدورة من سنوات سابقة" },
      { label: "", text: "يتوفر تفصيلان إضافيان: قبل التحقيق وبعد التحقيق." },
    ],
    noteEn: [
      {
        label: "Note:",
        text: "May include complaints and reports carried over from previous years",
      },
      {
        label: "",
        text: "Two additional breakdowns are available: before and after investigation.",
      },
    ],
  },
  {
    id: 7,
    titleKey: "dash2.ind7T",
    dataKey: "filesReferredToProsecutionBySource",
    Chart: FilesReferredBySourceChart,
    table: () => dashboardData.filesReferredToProsecutionBySource,
    note: [{ label: "ملاحظة:", text: "قد تشمل ملفات تحقيقية مدورة من سنوات سابقة" }],
    noteEn: [
      { label: "Note:", text: "May include investigation files carried over from previous years" },
    ],
  },
  {
    id: 8,
    titleKey: "dash2.ind8T",
    dataKey: "prosecutionFilesReferredToCourtByCrime",
    Chart: ProsecutionIndictmentsChart,
    table: () => dashboardData.prosecutionFilesByIndictment,
    note: [
      { label: "", text: "تُحصي هذه البيانات التكييفات القانونية الواردة في قرارات الاتهام." },
    ],
    noteEn: [
      { label: "", text: "These figures count legal classifications recorded in indictments." },
    ],
  },
  {
    id: 9,
    titleKey: "dash2.ind9T",
    dataKey: "prosecutionFilesCompletedByProcedure",
    Chart: FilesCompletedByProcedureChart,
    table: () => dashboardData.prosecutionFilesCompletedByProcedure,
    note: [{ label: "ملاحظة:", text: "قد تشمل ملفات تحقيقية مدورة من سنوات سابقة" }],
    noteEn: [
      { label: "Note:", text: "May include investigation files carried over from previous years" },
    ],
  },
  {
    id: 10,
    titleKey: "dash2.ind10T",
    dataKey: "defendantsReferredToCourtByGender",
    Chart: DefendantsByGenderChart,
    table: () => dashboardData.defendantsReferredToCourtByGender,
    note: [
      { label: "ملاحظة:", text: "قد تشمل ملفات تحقيقية مدورة من سنوات سابقة" },
      { label: "", text: "أشخاص معنويون: 2 في 2022، و1 في 2025." },
    ],
    noteEn: [
      { label: "Note:", text: "May include investigation files carried over from previous years" },
      { label: "", text: "Legal persons: 2 in 2022 and 1 in 2025." },
    ],
  },
  {
    id: 11,
    titleKey: "dash2.ind11T",
    dataKey: "courtVerdictResults",
    Chart: CourtVerdictsChart,
    table: () => dashboardData.courtVerdictResults,
    note: [{ label: "ملاحظة:", text: "قد تشمل قضايا مدورة من سنوات سابقة" }],
    noteEn: [{ label: "Note:", text: "May include cases carried over from previous years" }],
  },
  {
    id: 12,
    titleKey: "dash2.ind12T",
    dataKey: "courtVerdictResults-convicted",
    Chart: ConvictedCountChart,
    table: () => dashboardData.courtVerdictResults,
    note: [{ label: "ملاحظة:", text: "قد تشمل قضايا مدورة من سنوات سابقة" }],
    noteEn: [{ label: "Note:", text: "May include cases carried over from previous years" }],
  },
];

function YearFilterBar({
  selected,
  setSelected,
}: {
  selected: YearFilter;
  setSelected: (s: YearFilter) => void;
}) {
  const toggle = (y: number) => {
    const next = new Set(selected);
    if (next.has(y)) {
      next.delete(y);
    } else {
      next.add(y);
    }
    // if empty -> all
    setSelected(next.size === 0 ? ALL_YEARS : next);
  };
  const isAll = selected.size === YEARS.length;
  const { t } = useLocale();
  return (
    <div
      role="group"
      aria-label={t("dash2.filterTitle")}
      className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card p-4 shadow-soft sm:gap-3 sm:p-5"
    >
      <span className="inline-flex w-full items-center gap-2 text-lg font-bold text-primary sm:w-auto sm:pe-3">
        <Filter className="h-5 w-5 text-accent" aria-hidden="true" /> {t("dash2.filterTitle")}
      </span>
      <button
        type="button"
        aria-pressed={isAll}
        onClick={() => setSelected(ALL_YEARS)}
        className={`focus-ring min-h-11 rounded-lg px-3 text-base font-bold tabular-nums transition-colors sm:px-4 ${
          isAll
            ? "bg-accent text-accent-foreground shadow-sm"
            : "bg-surface text-foreground/80 hover:bg-secondary"
        }`}
      >
        {t("dash2.allYears")}
      </button>
      {YEARS.map((y) => (
        <button
          key={y}
          type="button"
          aria-pressed={selected.has(y)}
          onClick={() => toggle(y)}
          className={`focus-ring min-h-11 rounded-lg px-3 text-base font-bold tabular-nums transition-colors sm:px-4 ${
            selected.has(y)
              ? "bg-accent text-accent-foreground shadow-sm"
              : "bg-surface text-foreground/80 hover:bg-secondary"
          }`}
        >
          {y}
        </button>
      ))}
    </div>
  );
}

function SummaryCards({ selected }: { selected: YearFilter }) {
  const items = getDashboardSummary(selected);
  const { t, locale, dir } = useLocale();
  return (
    <section className="mx-auto max-w-7xl px-4 lg:px-8">
      <div className="kpi-row gap-4 lg:gap-6">
        {items.map((k) => (
          <div key={k.id} dir={dir} className="kpi flex flex-col justify-between gap-3 p-4 sm:p-6">
            <div className="lbl mb-0 text-base leading-relaxed md:text-lg">
              {locale === "ar" ? k.label : k.labelEn}
            </div>
            <div className="num text-3xl tabular-nums md:text-4xl" dir="ltr">
              {k.value}
            </div>
          </div>
        ))}
      </div>
      <div className="note mt-5">
        <Info className="note-icon" />
        <p className="note-line text-sm leading-relaxed sm:text-base">{t("dash2.carryOverNote")}</p>
      </div>
      {selected.size !== YEARS.length && (
        <p className="mt-4 text-sm text-muted-foreground sm:text-base">
          {t("dash2.summaryNote", { years: [...selected].sort().join("، ") })}
        </p>
      )}
    </section>
  );
}

function IndicatorCard({ ind, selected }: { ind: IndicatorDef; selected: YearFilter }) {
  const [showData, setShowData] = useState(false);
  const C = ind.Chart;
  const { t, locale } = useLocale();
  const notes = locale === "ar" ? (ind.note ?? []) : (ind.noteEn ?? ind.note ?? []);
  return (
    <article
      className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-soft transition-shadow hover:shadow-elevated print:break-inside-avoid"
      id={`indicator-${ind.dataKey}${ind.id === 13 || ind.id === 14 ? "-period" : ""}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border bg-surface p-5 print:p-3 sm:p-6">
        <div className="flex min-w-[min(100%,16rem)] flex-1 items-start gap-3">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent text-sm font-bold text-accent-foreground">
            {ind.id}
          </span>
          <h3 className="text-lg font-bold leading-relaxed text-primary md:text-xl">
            {t(ind.titleKey)}
          </h3>
        </div>
        <div className="flex items-center gap-2 print:hidden">
          <button
            type="button"
            onClick={() => setShowData((v) => !v)}
            className="focus-ring inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg border border-border bg-card px-3 text-sm font-semibold text-foreground/80 transition-colors hover:bg-accent hover:text-accent-foreground"
            aria-expanded={showData}
          >
            <Table2 className="h-4 w-4" aria-hidden="true" />
            {showData ? t("dash2.hideData") : t("dash2.showData")}
          </button>
        </div>
      </div>

      <div className="flex-1 bg-card p-5 print:p-3 sm:p-6">
        {showData ? (
          <DataTable table={ind.table()} />
        ) : (
          <div className="flex min-h-[260px] flex-col">
            <div className="flex-1">
              <C selected={selected} />
            </div>
          </div>
        )}
        {notes.length > 0 && (
          <div className="note mt-5">
            <Info className="note-icon" />
            <div>
              {notes.map((n, i) => (
                <p key={i} className="note-line text-sm leading-relaxed sm:text-base">
                  {n.label ? <strong>{n.label}</strong> : null}
                  {n.label ? " " : null}
                  {n.text}
                </p>
              ))}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}

function Dashboard() {
  const [selected, setSelected] = useState<YearFilter>(ALL_YEARS);
  const { t } = useLocale();

  return (
    <SiteLayout>
      <PageHeader
        eyebrow={t("dash2.eyebrow")}
        title={t("dash2.title")}
        description={t("dash2.desc")}
      />

      <div className="mx-auto max-w-7xl px-4 py-8 lg:px-8 lg:py-10">
        <YearFilterBar selected={selected} setSelected={setSelected} />
      </div>

      <div className="pb-12">
        <SummaryCards selected={selected} />
      </div>

      <section className="mx-auto max-w-7xl px-4 pb-20 print:pb-0 lg:px-8">
        <h2 className="mb-8 text-3xl font-bold text-primary md:text-4xl">
          {t("dash2.sectionTitle")}
        </h2>
        <div className="grid gap-7 print:gap-4 xl:grid-cols-2 xl:gap-8">
          {INDICATORS.map((ind) => (
            <IndicatorCard key={ind.id} ind={ind} selected={selected} />
          ))}
        </div>
      </section>
    </SiteLayout>
  );
}
