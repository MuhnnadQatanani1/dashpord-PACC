import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  Cell,
  LabelList,
  LineChart,
  Line,
  PieChart,
  Pie,
  type TooltipProps,
} from "recharts";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { dashboardData, type SubTable } from "@/data/dashboardData";
import { useLocale } from "@/i18n";
import { DATA_EN } from "@/lib/enforcement-data-en";

/** PACC navy and gold, complemented by muted slate and warm neutrals. */
const CHART_COLORS = ["#19385b", "#b89153", "#668293", "#8c7964", "#a9b9be"];

/** Legend pinned to the bottom, RTL-aligned. */
const LEGEND = { align: "center", verticalAlign: "bottom" } as const;

export const YEARS = [2022, 2023, 2024, 2025] as const;

const AXIS = { fontSize: 13 } as const;
const AXIS_STYLE = { axisLine: false, tickLine: false, tickMargin: 8 } as const;
const VALUE_AXIS = { ...AXIS_STYLE, orientation: "right", width: 52 } as const;

const CHART_ANIMATION = {
  animationBegin: 0,
  animationDuration: 950,
  animationEasing: "ease-out",
} as const;

const TOOLTIP_STYLE = {
  borderRadius: 10,
  border: "1px solid var(--tooltip-border)",
  background: "var(--tooltip-bg)",
  fontSize: 14,
} as const;

export type YearFilter = Set<number>;

const nf = (v: number | null | undefined) => (v == null ? "—" : v.toLocaleString("en-US"));

/** Translate an Arabic data label to English when the UI language is English. */
function useTr() {
  const { locale } = useLocale();
  return (ar: string): string => {
    if (locale !== "en") return ar;
    return DATA_EN[ar] ?? DATA_EN[ar.replace(/\*+$/, "")] ?? ar;
  };
}

/** Measure a container's width so charts can fill their div with no empty space. */
function useContainerWidth<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setWidth(Math.floor(el.clientWidth));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return { ref, width };
}

/** Keep each chart's space until it enters the viewport. */
function ChartBox({
  h,
  children,
}: {
  h: number;
  children: (width: number, animate: boolean) => ReactNode;
}) {
  const { ref, width } = useContainerWidth<HTMLDivElement>();
  const [entered, setEntered] = useState(false);
  const [printWidth, setPrintWidth] = useState<number | null>(null);

  useEffect(() => {
    const beforePrint = () => {
      const available = ref.current?.clientWidth ?? 0;
      if (available > 0) {
        // Render off-screen charts before the browser snapshots the page for printing.
        flushSync(() => setPrintWidth(Math.min(available, 560)));
      }
    };
    const afterPrint = () => setPrintWidth(null);
    window.addEventListener("beforeprint", beforePrint);
    window.addEventListener("afterprint", afterPrint);
    return () => {
      window.removeEventListener("beforeprint", beforePrint);
      window.removeEventListener("afterprint", afterPrint);
    };
  }, [ref]);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (typeof IntersectionObserver === "undefined") {
      setEntered(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setEntered(true);
        observer.disconnect();
      },
      { threshold: 0.12 },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);

  const chartWidth = printWidth ?? width;
  return (
    <div ref={ref} dir="ltr" className="w-full overflow-x-auto" style={{ minHeight: h }}>
      {(entered || printWidth !== null) && chartWidth > 0 && (
        <div className="print:mx-auto" style={{ width: chartWidth, height: h }}>
          {children(
            chartWidth,
            printWidth === null &&
              !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
              !document.documentElement.hasAttribute("data-aa-motion"),
          )}
        </div>
      )}
    </div>
  );
}

function YearTooltip({ active, payload, label }: TooltipProps<number, string>) {
  const { dir } = useLocale();
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div
      style={{
        ...TOOLTIP_STYLE,
        direction: dir,
        padding: "8px 12px",
      }}
    >
      <div style={{ fontWeight: 700, marginBottom: 4 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ display: "flex", justifyContent: "space-between", gap: 16 }}>
          <span style={{ color: p.color }}>{p.name}:</span>
          <span>{nf(Number(p.value))}</span>
        </div>
      ))}
    </div>
  );
}

/** Sum a numeric value, treating null as excluded (not zero). */
function sumValid(values: Array<number | null | undefined>): number {
  return values.reduce<number>((acc, v) => acc + (typeof v === "number" ? v : 0), 0);
}

// generic builders ----------------------------------------------------------

/** rows: [{year, catA, catB, ...}] -> stacked bar */
function StackedRows({
  rows,
  cats,
  height = 340,
}: {
  rows: Array<Record<string, unknown>>;
  cats: string[];
  height?: number;
}) {
  const tr = useTr();
  return (
    <ChartBox h={height}>
      {(w, animate) => (
        <BarChart
          data={rows}
          width={w}
          height={height}
          margin={{ top: 8, right: 8, left: 0, bottom: 8 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="var(--grid-color)" vertical={false} />
          <XAxis dataKey="year" tick={AXIS} interval={0} {...AXIS_STYLE} />
          <YAxis tick={AXIS} {...VALUE_AXIS} />
          <Tooltip
            content={<YearTooltip />}
            cursor={{ fill: "var(--color-accent)", fillOpacity: 0.08 }}
          />
          <Legend {...LEGEND} wrapperStyle={{ fontSize: 13, paddingTop: 12 }} />
          {cats.map((c, i) => (
            <Bar
              key={c}
              dataKey={c}
              name={tr(c)}
              stackId="s"
              fill={CHART_COLORS[i % CHART_COLORS.length]}
              radius={i === cats.length - 1 ? [6, 6, 0, 0] : [0, 0, 0, 0]}
              isAnimationActive={animate}
              {...CHART_ANIMATION}
            />
          ))}
        </BarChart>
      )}
    </ChartBox>
  );
}

/** rows: [{year, catA, catB, ...}] -> grouped bar */
function GroupedRows({
  rows,
  cats,
  height = 340,
}: {
  rows: Array<Record<string, unknown>>;
  cats: string[];
  height?: number;
}) {
  const tr = useTr();
  return (
    <ChartBox h={height}>
      {(w, animate) => (
        <BarChart
          data={rows}
          width={w}
          height={height}
          margin={{ top: 8, right: 8, left: 0, bottom: 8 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="var(--grid-color)" vertical={false} />
          <XAxis dataKey="year" tick={AXIS} interval={0} {...AXIS_STYLE} />
          <YAxis tick={AXIS} {...VALUE_AXIS} />
          <Tooltip
            content={<YearTooltip />}
            cursor={{ fill: "var(--color-accent)", fillOpacity: 0.08 }}
          />
          <Legend {...LEGEND} wrapperStyle={{ fontSize: 13, paddingTop: 12 }} />
          {cats.map((c, i) => (
            <Bar
              key={c}
              dataKey={c}
              name={tr(c)}
              fill={CHART_COLORS[i % CHART_COLORS.length]}
              radius={[5, 5, 0, 0]}
              barSize={26}
              isAnimationActive={animate}
              {...CHART_ANIMATION}
            />
          ))}
        </BarChart>
      )}
    </ChartBox>
  );
}

/** rows: [{year, key}] -> single line */
function LineRows({
  rows,
  keyName,
  name,
  height = 300,
}: {
  rows: Array<Record<string, unknown>>;
  keyName: string;
  name: string;
  height?: number;
}) {
  const tr = useTr();
  return (
    <ChartBox h={height}>
      {(w, animate) => (
        <LineChart
          data={rows}
          width={w}
          height={height}
          margin={{ top: 12, right: 8, left: 18, bottom: 8 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="var(--grid-color)" vertical={false} />
          <XAxis dataKey="year" tick={AXIS} interval={0} {...AXIS_STYLE} />
          <YAxis tick={AXIS} {...VALUE_AXIS} />
          <Tooltip content={<YearTooltip />} />
          <Line
            type="monotone"
            dataKey={keyName}
            name={tr(name)}
            stroke={CHART_COLORS[0]}
            strokeWidth={2.5}
            dot={{ r: 5 }}
            activeDot={{ r: 6 }}
            isAnimationActive={animate}
            {...CHART_ANIMATION}
          />
        </LineChart>
      )}
    </ChartBox>
  );
}

/** categorized (name + per-year values) -> vertical bar (sum of selected years) */
function CategorizedBar({
  rows,
  selected,
  valueName = "",
  hideAxisLabels = false,
}: {
  rows: Array<Array<number | string | null>>;
  selected: YearFilter;
  valueName?: string;
  hideAxisLabels?: boolean;
}) {
  const tr = useTr();
  const yIdx = YEARS.map((y, i) => ({ y, i }));
  const items = rows
    .map((r) => {
      const name = String(r[0]);
      const byYear = yIdx.map(({ y, i }) => ({
        year: y,
        value: typeof r[i + 1] === "number" ? (r[i + 1] as number) : null,
      }));
      const filtered = byYear.filter((b) => selected.has(b.year) || selected.size === 0);
      const value = sumValid(filtered.map((f) => f.value));
      return { name, value, byYear: filtered };
    })
    .filter((it) => it.value > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, 4);

  const labelValueName = tr(valueName || "المجموع");
  const h = 360;
  const hasMore = rows.length > 4;
  return (
    <div className="space-y-2">
      {hasMore && (
        <p className="text-sm font-medium leading-relaxed text-muted-foreground">
          {tr("يعرض أكبر 4 أصناف قيمةً — استخدم زر «عرض البيانات» لرؤية البقية.")}
        </p>
      )}
      <ChartBox h={h}>
        {(w, animate) => (
          <BarChart
            data={items}
            width={w}
            height={h}
            margin={{ top: 24, right: 8, left: 0, bottom: 12 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="var(--grid-color)" vertical={false} />
            <XAxis
              dataKey="name"
              {...AXIS_STYLE}
              tick={hideAxisLabels ? false : { ...AXIS, fontSize: 10 }}
              interval={0}
              angle={-35}
              textAnchor="end"
              height={hideAxisLabels ? 16 : 110}
              tickFormatter={(v: string) => tr(v)}
            />
            <YAxis tick={AXIS} {...VALUE_AXIS} />
            <Tooltip
              content={({ active, payload }: TooltipProps<number, string>) => {
                if (!active || !payload || payload.length === 0) return null;
                const d = payload[0].payload as {
                  name: string;
                  value: number;
                  byYear: Array<{ year: number; value: number | null }>;
                };
                return (
                  <div style={{ ...TOOLTIP_STYLE, direction: "rtl", padding: "8px 12px" }}>
                    <div style={{ fontWeight: 700, marginBottom: 4 }}>{tr(d.name)}</div>
                    {d.byYear.map((b) => (
                      <div
                        key={b.year}
                        style={{ display: "flex", justifyContent: "space-between", gap: 16 }}
                      >
                        <span>{b.year}:</span>
                        <span dir="ltr">{nf(b.value)}</span>
                      </div>
                    ))}
                    <div
                      style={{
                        fontWeight: 700,
                        marginTop: 4,
                        borderTop: "1px solid var(--tooltip-border)",
                      }}
                    >
                      {labelValueName}: <span dir="ltr">{nf(d.value)}</span>
                    </div>
                  </div>
                );
              }}
              cursor={{ fill: "var(--color-accent)", fillOpacity: 0.08 }}
            />
            <Bar
              dataKey="value"
              name={labelValueName}
              radius={[6, 6, 0, 0]}
              isAnimationActive={animate}
              {...CHART_ANIMATION}
              barSize={56}
            >
              {items.map((_, i) => (
                <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
              ))}
              <LabelList
                dataKey="value"
                position="top"
                formatter={(v: number | string) => nf(Number(v))}
                className="fill-foreground font-bold"
              />
            </Bar>
          </BarChart>
        )}
      </ChartBox>
    </div>
  );
}

/** slices [{name, value}] -> donut */
function DonutSlices({ slices }: { slices: { name: string; value: number }[] }) {
  const tr = useTr();
  const h = 300;
  const total = slices.reduce((sum, slice) => sum + slice.value, 0);
  return (
    <ChartBox h={h}>
      {(w, animate) => (
        <PieChart width={w} height={h}>
          <Pie
            data={slices}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            startAngle={90}
            endAngle={-270}
            innerRadius={62}
            outerRadius={108}
            isAnimationActive={animate}
            {...CHART_ANIMATION}
            paddingAngle={2}
            stroke="var(--color-card)"
            strokeWidth={2}
          >
            {slices.map((_, i) => (
              <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            content={({ active, payload }: TooltipProps<number, string>) => {
              if (!active || !payload || payload.length === 0) return null;
              return (
                <div style={{ ...TOOLTIP_STYLE, direction: "rtl", padding: "8px 12px" }}>
                  {payload.map((p, i) => (
                    <div
                      key={i}
                      style={{ display: "flex", justifyContent: "space-between", gap: 16 }}
                    >
                      <span style={{ color: p.color }}>{tr(String(p.name))}:</span>
                      <span>
                        {nf(Number(p.value))}
                        {total > 0 ? ` (${((Number(p.value) / total) * 100).toFixed(1)}%)` : ""}
                      </span>
                    </div>
                  ))}
                </div>
              );
            }}
          />
          <Legend
            {...LEGEND}
            wrapperStyle={{ fontSize: 13, paddingTop: 12 }}
            formatter={(value: string) => tr(String(value))}
          />
        </PieChart>
      )}
    </ChartBox>
  );
}

// ---------- helpers to filter year-row tables ----------

function yearRows(table: SubTable, selected: YearFilter) {
  return table.data
    .filter((r) => selected.has(Number(r[0])) || selected.size === 0)
    .map((r) => {
      const obj: Record<string, unknown> = { year: r[0] };
      table.columns.slice(1).forEach((c, i) => {
        obj[c] = typeof r[i + 1] === "number" ? r[i + 1] : null;
      });
      return obj;
    });
}

// For tables whose rows are categories and columns are years (first column = category name).
// Transposes into year-keyed rows: [{year, catA, catB, ...}] usable by StackedRows/GroupedRows.
function categoryYearRows(
  table: SubTable,
  selected: YearFilter,
  cats: string[],
): Array<Record<string, unknown>> {
  const yearCols = table.columns.slice(1).map(Number).filter(Number.isFinite);
  const active = selected.size === 0 ? yearCols : yearCols.filter((y) => selected.has(y));
  return active.map((year) => {
    const obj: Record<string, unknown> = { year };
    cats.forEach((c) => {
      const row = table.data.find((r) => String(r[0]) === c);
      const idx = yearCols.indexOf(year);
      obj[c] = row && idx >= 0 ? (row[idx + 1] ?? null) : null;
    });
    return obj;
  });
}

/** Two static charts stacked vertically (bar above donut). */
function DualStacked({ top, bottom }: { top: ReactNode; bottom: ReactNode }) {
  const tr = useTr();
  return (
    <div className="flex flex-col gap-5">
      {top}
      <div>
        <p className="mb-1 text-center text-xs font-semibold text-muted-foreground">
          {tr("التوزيع الكلي للفترة")}
        </p>
        {bottom}
      </div>
    </div>
  );
}

// =====================================================================
// The 12 indicator charts (bound to exact dashboardData keys)
// =====================================================================

// 1) Legislations (stacked by year)
export function LegislationsChart({ selected }: { selected: YearFilter }) {
  const cols = [
    "قانون/قرار بقانون",
    "مرسوم أو قرار رئاسي",
    "نظام أو لائحة أو قرار مجلس وزراء",
    "تعليمات أو قرارات تنظيمية",
  ];
  return <StackedRows rows={yearRows(dashboardData.legislations, selected)} cats={cols} />;
}

// 2a) Complaints by source: grouped bars by year
export function ComplaintsBySourceChart({ selected }: { selected: YearFilter }) {
  const cats = ["أفراد-ذكر", "أفراد-أنثى", "أفراد-ذكر وأنثى معاً", "مؤسسات", "مجهول/غير معروف"];
  const rows = yearRows(dashboardData.complaintsBySource, selected);
  return <GroupedRows rows={rows} cats={cats} />;
}

// 2b) Complaints by source: total period donut
export function ComplaintsBySourcePeriodChart({ selected }: { selected: YearFilter }) {
  const cats = ["أفراد-ذكر", "أفراد-أنثى", "أفراد-ذكر وأنثى معاً", "مؤسسات", "مجهول/غير معروف"];
  const rows = yearRows(dashboardData.complaintsBySource, selected);
  const slices = cats.map((c) => ({
    name: c,
    value: sumValid(rows.map((r) => r[c] as number | null)),
  }));
  return <DonutSlices slices={slices} />;
}

// 3) Complaints by sector (vertical bar without axis labels, year filterable)
export function ComplaintsBySectorChart({ selected }: { selected: YearFilter }) {
  return (
    <CategorizedBar
      rows={dashboardData.complaintsBySector.data}
      selected={selected}
      valueName="الشكاوى"
      hideAxisLabels
    />
  );
}

// 4a) Complaints by receipt method: stacked bars by year
export function ComplaintsByReceiptMethodChart({ selected }: { selected: YearFilter }) {
  const cats = [
    "الحضور الشخصي وتسليم باليد",
    "جهات ومؤسسات رسمية",
    "الرصد",
    "الوسائل والتطبيقات الإلكترونية",
  ];
  const rows = categoryYearRows(dashboardData.complaintsByReceiptMethod, selected, cats);
  return <StackedRows rows={rows} cats={cats} />;
}

// 4b) Complaints by receipt method: total period donut
export function ComplaintsByReceiptMethodPeriodChart({ selected }: { selected: YearFilter }) {
  const cats = [
    "الحضور الشخصي وتسليم باليد",
    "جهات ومؤسسات رسمية",
    "الرصد",
    "الوسائل والتطبيقات الإلكترونية",
  ];
  const rows = categoryYearRows(dashboardData.complaintsByReceiptMethod, selected, cats);
  const slices = cats.map((c) => ({
    name: c,
    value: sumValid(rows.map((r) => r[c] as number | null)),
  }));
  return <DonutSlices slices={slices} />;
}

// 5) Investigation files by qualification (vertical bar without axis labels, year filterable)
export function InvestigationFilesChart({ selected }: { selected: YearFilter }) {
  return (
    <CategorizedBar
      rows={dashboardData.investigationFilesByQualification.data}
      selected={selected}
      valueName="الملفات"
      hideAxisLabels
    />
  );
}

// 6) Completed complaints (totalAtCommission, stacked)
export function CompletedComplaintsChart({ selected }: { selected: YearFilter }) {
  return (
    <StackedRows
      rows={yearRows(dashboardData.completedComplaints.totalAtCommission, selected)}
      cats={["حفظ", "عدم الاختصاص", "إحالة الى النائب العام"]}
    />
  );
}

// 7) Files referred to prosecution by source (grouped, source columns only)
export function FilesReferredBySourceChart({ selected }: { selected: YearFilter }) {
  const cats = ["هيئة مكافحة الفساد", "النائب العام", "منبثقة عن قضية أخرى", "واردة من جهات أخرى"];
  return (
    <GroupedRows
      rows={yearRows(dashboardData.filesReferredToProsecutionBySource, selected)}
      cats={cats}
    />
  );
}

// 8) Legal classifications recorded in indictments
export function ProsecutionIndictmentsChart({ selected }: { selected: YearFilter }) {
  return (
    <CategorizedBar
      rows={dashboardData.prosecutionFilesByIndictment.data}
      selected={selected}
      valueName="التكييفات القانونية"
      hideAxisLabels
    />
  );
}

// 9) Prosecution files completed by procedure (stacked)
export function FilesCompletedByProcedureChart({ selected }: { selected: YearFilter }) {
  const cats = [
    "إحالة لمحكمة جرائم الفساد",
    "حفظ",
    "ضم لملفات أخرى",
    "إحالة الى نيابات أخرى لعدم اختصاص",
  ];
  return (
    <StackedRows
      rows={yearRows(dashboardData.prosecutionFilesCompletedByProcedure, selected)}
      cats={cats}
    />
  );
}

// 10) Defendants referred to court by gender (grouped ذكر/أنثى) + note
export function DefendantsByGenderChart({ selected }: { selected: YearFilter }) {
  return (
    <GroupedRows
      rows={yearRows(dashboardData.defendantsReferredToCourtByGender, selected)}
      cats={["ذكر", "أنثى"]}
    />
  );
}

// 11) Court verdict results (stacked: إدانة/براءة/عدم اختصاص/انقضاء)
export function CourtVerdictsChart({ selected }: { selected: YearFilter }) {
  return (
    <StackedRows
      rows={yearRows(dashboardData.courtVerdictResults, selected)}
      cats={["إدانة", "براءة", "عدم اختصاص", "انقضاء الدعوى الجزائية"]}
    />
  );
}

// 12) Convicted count (line/bar: عدد المدانين)
export function ConvictedCountChart({ selected }: { selected: YearFilter }) {
  const rows = yearRows(dashboardData.courtVerdictResults, selected);
  return <LineRows rows={rows} keyName="عدد المدانين" name="عدد المدانين" />;
}
