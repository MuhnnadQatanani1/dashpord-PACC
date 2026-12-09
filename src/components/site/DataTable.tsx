import type { SubTable } from "@/data/dashboardData";
import { useLocale } from "@/i18n";
import { DATA_EN } from "@/lib/enforcement-data-en";

const fmt = (v: number | string | null, column: string) => {
  if (v == null) return "—";
  if (typeof v === "number") return column === "السنة" ? String(v) : v.toLocaleString("en-US");
  return v;
};

const isTotalRow = (row: Array<number | string | null>) =>
  typeof row[0] === "string" && (row[0] === "المجموع" || row[0] === "Total");

/**
 * Renders a data table with headings, year-aware formatting, and an optional total row.
 * Used by the "عرض البيانات" toggle on each dashboard indicator card.
 */
export function DataTable({ table }: { table: SubTable }) {
  const { locale } = useLocale();
  const tr = (ar: string): string =>
    locale !== "en" ? ar : (DATA_EN[ar] ?? DATA_EN[ar.replace(/\*+$/, "")] ?? ar);
  const isRtl = locale === "ar";
  return (
    <div className="w-full overflow-x-auto rounded-xl border border-card-border bg-card">
      <table
        dir={isRtl ? "rtl" : "ltr"}
        className="w-full min-w-[520px] border-collapse text-sm leading-relaxed print:min-w-0 print:text-xs md:text-base"
      >
        <thead>
          <tr>
            {table.columns.map((c) => (
              <th
                key={c}
                scope="col"
                className="border border-table-border bg-navy px-4 py-3 text-sm font-semibold text-white print:px-2 print:py-2 print:text-xs"
              >
                {locale === "en" ? (table.englishColumnLabels?.[c] ?? tr(c)) : c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.data.map((row, ri) => (
            <tr
              key={ri}
              className={`border-b border-table-border ${
                isTotalRow(row) ? "bg-accent-soft font-bold" : ""
              }`}
            >
              {table.columns.map((c, ci) => (
                <td
                  key={c}
                  className={`border border-table-border px-4 py-3 print:px-2 print:py-2 ${
                    ci === 0
                      ? "text-start font-semibold text-heading"
                      : "whitespace-nowrap text-center"
                  }`}
                >
                  <span dir={ci === 0 && typeof row[ci] === "string" ? "auto" : "ltr"}>
                    {ci === 0 && typeof row[ci] === "string"
                      ? tr(String(row[ci]))
                      : fmt(row[ci], c)}
                  </span>
                </td>
              ))}
            </tr>
          ))}
          {table.total_row && (
            <tr className="border-t-2 border-navy bg-warm font-bold">
              {table.columns.map((c, ci) => (
                <td
                  key={c}
                  className={`whitespace-nowrap border border-table-border px-4 py-3 text-heading print:px-2 print:py-2 ${
                    ci === 0 ? "text-start" : "text-center"
                  }`}
                >
                  <span dir={ci === 0 ? "auto" : "ltr"}>
                    {ci === 0 && typeof table.total_row![ci] === "string"
                      ? tr(String(table.total_row![ci]))
                      : fmt(table.total_row![ci], c)}
                  </span>
                </td>
              ))}
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
