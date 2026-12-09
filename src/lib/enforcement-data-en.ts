/**
 * Arabic -> English translations for the law-enforcement indicator data
 * that lives inside charts and data tables (category names, row labels,
 * column headers). Chart code keeps Arabic strings as dataKeys so the data
 * binding is preserved, but translates what is *displayed* via this map.
 */

export const DATA_EN: Record<string, string> = {
  "التكييفات القانونية": "Legal classifications",
  // ---- generic / axis labels ----
  المجموع: "Total",
  Total: "Total",
  السنة: "Year",
  الجرم: "Offence",
  الجريمة: "Offence",
  القطاع: "Sector",
  "طريقة الاستلام": "Method of Submission",
  "التكييف القانوني": "Legal characterization",
  "القطاع/الجهة": "Sector / entity",

  // ---- legislations ----
  "قانون/قرار بقانون": "Law-By-Decree",
  "مرسوم أو قرار رئاسي": "Presidential decree or resolution",
  "نظام أو لائحة أو قرار مجلس وزراء": "Regulation, bylaw or Council of Ministers resolution",
  "تعليمات أو قرارات تنظيمية": "Instructions or regulatory decisions",

  // ---- complaints by source ----
  "أفراد-ذكر": "Individuals – Male",
  "أفراد-أنثى": "Individuals – Female",
  "أفراد-ذكر وأنثى معاً": "Individuals – Male and female jointly*",
  مؤسسات: "Institutions",
  "مجهول/غير معروف": "Anonymous / Unknown",

  // ---- receipt method ----
  "الحضور الشخصي وتسليم باليد": "In-person attendance and hand delivery",
  "جهات ومؤسسات رسمية": "Official bodies and institutions",
  الرصد: "Monitoring",
  "الوسائل والتطبيقات الإلكترونية": "Electronic means and applications",

  // ---- sectors ----
  "مؤسسات عامة": "Public institutions",
  "هيئات محلية": "Local authorities",
  "مؤسسات المجتمع المدني": "Civil society organizations",
  "قطاع خاص": "Private sector",
  "مؤسسات تعليمية ومراكز بحثية": "Educational institutions and research centers",
  "مؤسسات دولية": "International institutions",
  "مكلفون بأداء خدمة عامة": "Persons entrusted with performance of public service",
  "مؤسسات منظمة التحرير": "PLO institutions",
  "غير خاضعين": "Non-subjects",
  أخرى: "Other",

  // ---- completed complaints / procedures ----
  حفظ: "Preserved",
  "عدم الاختصاص": "Lack of jurisdiction",
  "عدم اختصاص": "Lack of jurisdiction",
  "إحالة الى النائب العام": "Referral to the Attorney General",
  "إحالة الى نيابات أخرى لعدم اختصاص":
    "Referral to other prosecution offices for lack of jurisdiction",
  "إحالة لمحكمة جرائم الفساد": "Referral to the Corruption Crimes Court",
  "ضم لملفات أخرى": "Consolidated with Other Files",
  "عدد المدانين": "Number of convicted persons",

  // ---- referred by source ----
  "هيئة مكافحة الفساد": "PACC",
  "النائب العام": "Attorney General",
  "منبثقة عن قضية أخرى": "Arising from separate case",
  "واردة من جهات أخرى": "Received from other bodies",
  "مجموع القضايا الواردة": "Cases received – Total",
  ذكر: "Male",
  أنثى: "Female",
  "مجموع المشتبه بهم": "Suspects referred to the Prosecution – Total",
  "شخص معنوي": "Legal person",
  "المجموع أفراد": "Individuals – Total",

  // ---- court verdicts ----
  إدانة: "Conviction",
  براءة: "Acquittal",
  "انقضاء الدعوى الجزائية": "Extinguishment of the criminal action",

  // ---- offences / qualifications ----
  "اساءة استعمال السلطة": "Misuse of Office",
  "إساءة استعمال السلطة": "Abuse of power",
  "التزوير/إعطاء مصدقات كاذبة/استعمال سند مزور":
    "Forgery / issuing false certifications / using a forged instrument",
  "التزوير والتزييف": "Forgery and counterfeiting",
  "إساءة الائتمان": "Breach of trust",
  الاختلاس: "Embezzlement",
  "التهاون في القيام بالواجبات الوظيفية": "Negligence in performing official duties",
  "التهاون في أداء الواجبات الوظيفية": "Complacency in carrying out office duties",
  الرشوة: "Bribery",
  "الكسب غير المشروع": "Illicit enrichment",
  "قبول الواسطة والمحسوبية والمحاباة": "Accepting nepotism, favoritism and cronyism",
  "استثمار الوظيفة": "Exploitation of office",
  "الاستثمار الوظيفي / الحصول على منفعة شخصية / الاتجار غير المشروع":
    "Abuse of Public Office / Obtaining a Personal Benefit / Illicit Trading",
  "عدم الإفصاح عن تضارب المصالح": "Failure to disclose conflict of interest",
  "غسل الأموال الناتجة عن جرائم فساد": "Money laundering from corruption crimes",
  "غسل الأموال": "Money laundering",
  "المتاجرة بالنفوذ": "Trading in influence",
  "إعاقة سير العدالة": "Obstruction of justice",
  "عدم اختصاص قبل مرحلة التحري": "Lack of jurisdiction before the investigation stage",
  "جرائم لا تشكل فساد": "Crimes not constituting corruption",

  // ---- referred-to-prosecution by sector ----
  "قطاع عام": "Public sector",
  جمعيات: "Associations",
  "اتحادات ونقابات": "Unions and syndicates",
  "شركات مساهمة عامة": "Public joint-stock companies",
  "خبراء – مخمن عقاري": "Experts – property assessor",
  لجان: "Committees",
  "مكلف بخدمة عامة": "Entrusted with public service",
  "جمعيات خيرية": "Charitable associations",
  "حارس قضائي": "Judicial custodian",
  أندية: "Clubs",

  // ---- suspects ----
  "2024 (تفصيل الجنس)": "2024 (gender breakdown)",

  // ---- value names ----
  الشكاوى: "Complaints",
  "الشكاوى والبلاغات": "Complaints and reports",
  الملفات: "Files",
  "التوزيع الكلي للفترة": "Total distribution for the period",
  "يعرض أكبر 4 أصناف قيمةً — استخدم زر «عرض البيانات» لرؤية البقية.":
    "Shows the 4 largest categories by value — use the “Show data” button to see the rest.",
};
