import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { OBSERVATORY_DATA } from "@/data/generated/observatory-data";
import { formatCount } from "@/lib/publication-format";
import { TERMS } from "@/i18n/terms";
import { getLocale, useLocale, dictionaries } from "@/i18n";
import { Flag } from "lucide-react";

export const Route = createFileRoute("/journey")({
  component: Journey,
  head: () => {
    const dict = dictionaries[getLocale()];
    return {
      meta: [
        { title: dict["meta.journeyTitle"] },
        { name: "description", content: dict["meta.journeyDesc"] },
      ],
    };
  },
});

function Journey() {
  const { t, locale, dir } = useLocale();
  const isAr = locale === "ar";

  const milestones = OBSERVATORY_DATA.years.map((year) => {
    const complaints = OBSERVATORY_DATA.complaintsBySource.find((r) => r.year === year)?.total ?? 0;
    const investigations = OBSERVATORY_DATA.investigationByCrime.find((r) => r.year === year)?.total ?? 0;
    const court = OBSERVATORY_DATA.prosecutionAndCourt.find((r) => r.year === year)?.casesReferredToCourt ?? 0;
    const verdicts = OBSERVATORY_DATA.courtVerdicts.find((r) => r.year === year)?.total ?? 0;

    return {
      year,
      title: isAr ? `حصاد عام ${year}` : `Year ${year} Overview`,
      summary: isAr
        ? `${TERMS.concepts.complaintsAndReports.ar}: ${formatCount(complaints, "ar")} | ${TERMS.dashboardCards.investigationByCrime.ar}: ${formatCount(investigations, "ar")} | ${TERMS.dashboardCards.casesReferredToCourt.ar}: ${formatCount(court, "ar")} | ${TERMS.dashboardCards.casesAdjudicated.ar}: ${formatCount(verdicts, "ar")}`
        : `${TERMS.concepts.complaintsAndReports.en}: ${formatCount(complaints, "en")} | ${TERMS.dashboardCards.investigationByCrime.en}: ${formatCount(investigations, "en")} | ${TERMS.dashboardCards.casesReferredToCourt.en}: ${formatCount(court, "en")} | ${TERMS.dashboardCards.casesAdjudicated.en}: ${formatCount(verdicts, "en")}`,
    };
  });

  return (
    <SiteLayout>
      <PageHeader
        eyebrow={t("journey.eyebrow")}
        title={t("journey.title")}
        description={t("journey.desc")}
      />

      <div className="mx-auto max-w-4xl px-4 py-12 lg:px-8" dir={dir}>
        <div className="space-y-6">
          {milestones.map((m) => (
            <div
              key={m.year}
              className="flex items-start gap-4 rounded-xl border border-border bg-card p-6 shadow-sm"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-navy text-white">
                <Flag className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-gold">{m.year}</div>
                <h3 className="mt-1 text-lg font-bold text-foreground">{m.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{m.summary}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </SiteLayout>
  );
}
