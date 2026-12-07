import { createFileRoute } from "@tanstack/react-router";
import { PreparationPage } from "@/components/site/PreparationPage";
import { getLocale, useLocale, dictionaries } from "@/i18n";

export const Route = createFileRoute("/stories")({
  component: Stories,
  head: () => {
    const dict = dictionaries[getLocale()];
    return {
      meta: [
        { title: dict["meta.storiesTitle"] },
        { name: "description", content: dict["efforts.inProgress"] },
      ],
    };
  },
});

function Stories() {
  const { t } = useLocale();
  return <PreparationPage title={t("stories.eyebrow")} />;
}
