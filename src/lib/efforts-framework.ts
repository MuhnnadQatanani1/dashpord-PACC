export interface FrameworkCriterion {
  id: string;
  nameAr: string;
  nameEn: string;
  descAr: string;
  descEn: string;
  status: "under_development";
}

export const frameworkCriteria: FrameworkCriterion[] = [
  {
    id: "accountability",
    nameAr: "المساءلة",
    nameEn: "Accountability",
    descAr: "مؤشرات قياس المساءلة المؤسسية والرقابة الداخلية.",
    descEn: "Indicators measuring institutional accountability and internal oversight.",
    status: "under_development",
  },
  {
    id: "participation",
    nameAr: "المشاركة",
    nameEn: "Participation",
    descAr: "مؤشرات مشاركة المجتمع المدني والمواطنين في جهود النزاهة.",
    descEn: "Indicators of civil society and citizen participation in integrity efforts.",
    status: "under_development",
  },
  {
    id: "effectiveness",
    nameAr: "الفاعلية",
    nameEn: "Effectiveness",
    descAr: "مؤشرات فاعلية برامج الوقاية والتوعية ومكافحة الفساد.",
    descEn: "Indicators of the effectiveness of prevention, awareness, and anti-corruption programs.",
    status: "under_development",
  },
  {
    id: "transparency",
    nameAr: "الشفافية",
    nameEn: "Transparency",
    descAr: "مؤشرات الإفصاح والشفافية وإتاحة المعلومات.",
    descEn: "Indicators of disclosure, transparency, and access to information.",
    status: "under_development",
  },
  {
    id: "fairness",
    nameAr: "العدالة وعدم التمييز",
    nameEn: "Fairness and Non-Discrimination",
    descAr: "مؤشرات العدالة وتكافؤ الفرص في إنفاذ القانون والخدمة العامة.",
    descEn: "Indicators of fairness and equal opportunity in law enforcement and public service.",
    status: "under_development",
  },
];
