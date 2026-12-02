/**
 * Single source of truth for official Arabic and English terminology
 * across the National Observatory for Integrity and Anti-Corruption Indicators.
 */

export const TERMS = {
  siteName: {
    ar: 'المرصد الوطني لمؤشرات النزاهة ومكافحة الفساد',
    en: 'National Observatory for Integrity and Anti-Corruption Indicators',
  },
  institutions: {
    commission: {
      ar: 'هيئة مكافحة الفساد',
      en: 'Palestinian Anti-Corruption Commission',
    },
    prosecution: {
      ar: 'نيابة مكافحة الفساد',
      en: 'Anti-Corruption Prosecution',
    },
    court: {
      ar: 'محكمة مكافحة الفساد',
      en: 'Anti-Corruption Court',
    },
  },
  concepts: {
    complaintsAndReports: {
      ar: 'الشكاوى والبلاغات',
      en: 'Complaints and Reports',
    },
    convictedPersons: {
      ar: 'المدانون',
      en: 'Convicted Persons',
    },
    defendants: {
      ar: 'المتهمون',
      en: 'Defendants',
    },
    financialDeclarations: {
      ar: 'إقرارات الذمة المالية',
      en: 'Financial Disclosure Declarations',
    },
  },
  smallNumber: {
    ar: 'أقل من 5',
    en: 'Less than 5',
  },
  underDevelopment: {
    ar: 'قيد التطوير',
    en: 'Under Development',
  },
  dashboardCards: {
    legislation: {
      ar: 'التشريعات المعززة للوقاية من الفساد',
      en: 'Legislation Enhancing Corruption Prevention',
    },
    complaintsBySource: {
      ar: 'الشكاوى والبلاغات الواردة حسب مصدر التقديم',
      en: 'Complaints and Reports Received by Submission Source',
    },
    complaintsByMethod: {
      ar: 'الشكاوى والبلاغات الواردة حسب طريقة الاستلام',
      en: 'Complaints and Reports Received by Receipt Method',
    },
    completedComplaints: {
      ar: 'الشكاوى والبلاغات المنجزة',
      en: 'Completed Complaints and Reports',
    },
    investigationByCrime: {
      ar: 'الملفات التحقيقية حسب فئة الجريمة',
      en: 'Investigation Files by Crime Category',
    },
    filesReferredToProsecution: {
      ar: 'الملفات المحالة إلى نيابة مكافحة الفساد',
      en: 'Files Referred to the Anti-Corruption Prosecution',
    },
    casesReferredToCourt: {
      ar: 'القضايا المحالة إلى محكمة مكافحة الفساد',
      en: 'Cases Referred to the Anti-Corruption Court',
    },
    casesAdjudicated: {
      ar: 'القضايا المفصولة بحكم',
      en: 'Cases Adjudicated by Verdict',
    },
    convictedInCourt: {
      ar: 'عدد المدانين في محكمة مكافحة الفساد',
      en: 'Number of Convicted Persons in the Anti-Corruption Court',
    },
  },
  crimeCategories: {
    abuse_of_office: {
      ar: 'إساءة استخدام الوظيفة والإخلال بالواجب',
      en: 'Abuse of Office and Breach of Duty',
    },
    financial_corruption: {
      ar: 'الفساد المالي',
      en: 'Financial Corruption',
    },
    forgery: {
      ar: 'التزوير وإصدار شهادات كاذبة',
      en: 'Forgery and False Certification',
    },
    favoritism: {
      ar: 'الواسطة والمحسوبية وتضارب المصالح',
      en: 'Favoritism and Conflict of Interest',
    },
    other: {
      ar: 'أخرى',
      en: 'Other',
    },
  },
  reportTabs: {
    annual: {
      ar: 'التقارير السنوية',
      en: 'Annual Reports',
    },
    specialized: {
      ar: 'التقارير المتخصصة',
      en: 'Specialized Reports',
    },
    surveys: {
      ar: 'استطلاعات الرأي',
      en: 'Opinion Surveys',
    },
    international: {
      ar: 'إضاءات دولية',
      en: 'International Spotlights',
    },
  },
  pages: {
    keyFigures: {
      ar: 'أبرز الأرقام',
      en: 'Key Figures',
    },
    latestReports: {
      ar: 'أحدث التقارير والإصدارات',
      en: 'Latest Reports and Publications',
    },
  },
} as const;

export type TermLang = 'ar' | 'en';
