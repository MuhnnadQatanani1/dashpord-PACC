import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { getLocale, useLocale, dictionaries } from "@/i18n";

export const Route = createFileRoute("/about")({
  component: About,
  head: () => {
    const dict = dictionaries[getLocale()];
    return {
      meta: [
        { title: dict["meta.aboutTitle"] },
        { name: "description", content: dict["meta.aboutDesc"] },
      ],
    };
  },
});

const card =
  "glow-card rounded-2xl border border-border bg-card shadow-soft transition-shadow hover:shadow-elevated";
const prose = "text-justify text-lg leading-loose text-foreground/85";

function About() {
  const { t, pick } = useLocale();
  const objectives = [t("about.obj1"), t("about.obj2"), t("about.obj3"), t("about.obj4")];
  const journeySteps = [
    t("about.jstep1"),
    t("about.jstep2"),
    t("about.jstep3"),
    t("about.jstep4"),
    t("about.jstep5"),
    t("about.jstep6"),
    t("about.jstep7"),
  ];
  const dataSources = [t("about.data1"), t("about.data2"), t("about.data3")];
  const refs = [t("about.ref1"), t("about.ref2"), t("about.ref3")];

  return (
    <SiteLayout className="about-page">
      <PageHeader title={t("about.title")} showDivider={false} compact />

      <section
        id="commission"
        className="scroll-mt-[var(--site-header-height)] bg-surface pb-16 pt-7 sm:pt-9"
      >
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <p className="mb-3 text-sm font-semibold text-accent">
            {pick("نبذة رسمية", "Official overview")}
          </p>
          <h2 className="text-3xl font-bold text-primary">
            {pick("هيئة مكافحة الفساد", "Anti-Corruption Commission")}
          </h2>
          <p className={`mt-6 max-w-4xl ${prose}`}>
            {pick(
              "مؤسسة رسمية مستقلة أُنشئت بموجب قانون مكافحة الفساد الفلسطيني رقم (1) لسنة 2005 وتعديلاته، تتمتع بالشخصية الاعتبارية والأهلية القانونية الكاملة، وترتبط برئيس دولة فلسطين.",
              "An independent official institution established under Palestinian Anti-Corruption Law No. (1) of 2005, as amended. It has legal personality and full legal capacity and is affiliated with the President of the State of Palestine.",
            )}
          </p>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {[
              [
                pick("الرؤية", "Vision"),
                pick(
                  "مجتمع فلسطيني خالٍ من الفساد تسوده قيم النزاهة والشفافية والمساءلة.",
                  "A Palestinian society free from corruption, guided by integrity, transparency, and accountability.",
                ),
              ],
              [
                pick("الرسالة", "Mission"),
                pick(
                  "تعزيز منظومة النزاهة والوقاية من الفساد ومكافحته، وحماية المال العام، من خلال إنفاذ القانون وبناء الشراكات والتوعية.",
                  "Strengthen integrity, prevent and combat corruption, and protect public funds through law enforcement, partnerships, and awareness.",
                ),
              ],
              [
                pick("القيم", "Values"),
                pick(
                  "الاستقلالية، الحياد، المهنية، السرية، النزاهة، والعمل بروح الفريق.",
                  "Independence, impartiality, professionalism, confidentiality, integrity, and teamwork.",
                ),
              ],
            ].map(([title, text]) => (
              <div key={title} className={`${card} p-6`}>
                <h3 className="text-xl font-bold text-primary">{title}</h3>
                <p className={`mt-3 ${prose}`}>{text}</p>
              </div>
            ))}
          </div>
          <p className="mt-8 text-base leading-loose">
            {pick(
              "للمزيد عن هيئة مكافحة الفساد، تفضل بزيارة ",
              "Read more about the Anti-Corruption Commission at ",
            )}
            <a
              href="https://www.pacc.ps/"
              target="_blank"
              rel="noopener noreferrer"
              className="focus-ring font-bold text-accent underline underline-offset-4"
            >
              pacc.ps
            </a>
          </p>
        </div>
      </section>

      {/* النشأة */}
      <section className="mx-auto max-w-7xl px-4 py-16 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <h2 className="text-2xl font-bold text-primary md:text-3xl">
              {pick(
                "المرصد الوطني لمؤشرات النزاهة ومكافحة الفساد",
                "National Observatory for Integrity and Anti-Corruption Indicators",
              )}
            </h2>
            <p className={`${prose} font-medium md:text-xl`}>{t("about.desc")}</p>
            <p className={prose}>{t("about.intro")}</p>
          </div>

          <aside className="rounded-2xl gradient-hero p-6 text-white shadow-elevated">
            <h3 className="text-lg font-bold">{t("about.refTitle")}</h3>
            <ul className="mt-4 list-disc space-y-3 ps-5 text-justify text-base leading-loose text-white/90">
              {refs.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </aside>
        </div>
      </section>

      {/* الرؤية والرسالة */}
      <section className="bg-surface py-16">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="grid gap-6 md:grid-cols-2">
            <div className={`${card} p-6 md:p-8`}>
              <h2 className="text-2xl font-bold text-primary">{t("about.visionT")}</h2>
              <p className={`mt-4 ${prose}`}>{t("about.vision")}</p>
            </div>
            <div className={`${card} p-6 md:p-8`}>
              <h2 className="text-2xl font-bold text-primary">{t("about.missionT")}</h2>
              <p className={`mt-4 ${prose}`}>{t("about.mission")}</p>
            </div>
          </div>
        </div>
      </section>

      {/* الأهداف */}
      <section className="mx-auto max-w-7xl px-4 py-16 lg:px-8">
        <h2 className="text-3xl font-bold text-primary md:text-4xl">
          {t("about.objectivesTitle")}
        </h2>
        <p className={`mb-8 mt-5 max-w-4xl ${prose}`}>{t("about.objectivesIntro")}</p>
        <ol className="grid gap-5 md:grid-cols-2" role="list">
          {objectives.map((objective, index) => (
            <li key={objective} className={`${card} flex items-start gap-4 p-6 md:p-7`}>
              <span
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gold-light bg-warm font-bold text-gold-ink"
              >
                {index + 1}
              </span>
              <p className={prose}>{objective}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* رحلة انشاء المرصد */}
      <section className="bg-surface py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="mb-12 max-w-3xl">
            <h2 className="text-3xl font-bold text-primary md:text-4xl">
              {t("about.journeyTitle")}
            </h2>
            <p className="mt-3 text-lg font-semibold leading-relaxed text-foreground">
              {t("about.journeySubtitle")}
            </p>
            <p className={`mt-2 ${prose}`}>{t("about.journeyDesc")}</p>
          </div>

          <div className="relative max-w-3xl">
            <div
              aria-hidden="true"
              className="absolute bottom-8 start-[27px] top-8 w-0.5 bg-accent/30 md:start-[35px]"
            />
            <ol className="space-y-8">
              {journeySteps.map((s, i) => (
                <li key={s} className="relative flex items-stretch gap-5 md:gap-7">
                  <div className="relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-full gradient-accent text-lg font-extrabold text-accent-foreground shadow-soft ring-4 ring-surface md:h-[70px] md:w-[70px] md:text-xl">
                    {i + 1}
                  </div>
                  <div className={`${card} flex-1 p-6 md:p-8`}>
                    <p className={`${prose} font-semibold`}>{s}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* مصادر البيانات */}
      <section className="mx-auto max-w-7xl px-4 py-16 lg:px-8">
        <h2 className="text-3xl font-bold text-primary md:text-4xl">{t("about.dataTitle")}</h2>
        <ul className="mt-8 max-w-4xl space-y-3">
          {dataSources.map((d) => (
            <li key={d} className={`${card} ${prose} p-5 md:p-6`}>
              {d}
            </li>
          ))}
        </ul>
      </section>
    </SiteLayout>
  );
}
