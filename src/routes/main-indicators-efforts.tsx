import { createFileRoute } from "@tanstack/react-router";
import { PreparationPage } from "@/components/site/PreparationPage";
import { getLocale, useLocale, dictionaries } from "@/i18n";

export const Route = createFileRoute("/main-indicators-efforts")({
  component: MainIndicatorsEfforts,
  head: () => {
    const dict = dictionaries[getLocale()];
    return {
      meta: [
        { title: dict["meta.effortsTitle"] },
        { name: "description", content: dict["efforts.inProgress"] },
      ],
    };
  },
});

function MainIndicatorsEfforts() {
  const { t } = useLocale();
  return <PreparationPage title={t("efforts.title")} />;
}
