import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { getLocale, useLocale, dictionaries } from "@/i18n";
import { exportPrintDoc } from "@/lib/export-pdf";
import {
  BookOpenText,
  ChevronDown,
  FileDown,
  Fingerprint,
  Gavel,
  Handshake,
  Landmark,
  Scale,
  ScrollText,
  ShieldCheck,
  Sparkles,
  Users,
  type LucideIcon,
} from "lucide-react";

export const Route = createFileRoute("/concepts")({
  component: Concepts,
  head: () => {
    const dict = dictionaries[getLocale()];
    return {
      meta: [
        { title: dict["meta.conceptsTitle"] },
        { name: "description", content: dict["meta.conceptsDesc"] },
      ],
    };
  },
});

type Concept = {
  id: string;
  term: string;
  definition: string;
};

type ConceptCategory = {
  id: string;
  icon: LucideIcon;
  title: string;
  concepts: Concept[];
};

const CONCEPT_CATEGORIES: ConceptCategory[] = [
  {
    id: "general",
    icon: BookOpenText,
    title: "أولاً: مفاهيم ومصطلحات عامة",
    concepts: [
      {
        id: "complaint",
        term: "الشكوی",
        definition:
          "المعلومات المقدمة إلى هيئة مكافحة الفساد أو اية جهة اخرى بأية طريقة متاحة من قبل شخص معلوم، متضرر من ارتكاب جريمة فساد.",
      },
      {
        id: "report",
        term: "البلاغ",
        definition:
          "المعلومات المقدمة إلى هيئة مكافحة الفساد او اية جهة اخري بأية طريقة متاحة من قبل شخص مجهول، أو معلوم غير متضرر من ارثكاب جريمة فساد",
      },
      {
        id: "investigation-file",
        term: "الملف التحقيقي",
        definition:
          "هو الملف الذي يضم شكوى أو عدة شكاوى أو بلاغات محالة من الإدارة العامة للشكاوى والبلاغات والتحري للإدارة العامة للتحقيق بقرار من رئيس الهيئة لوجود ادعاءات بمخالفات أو تجاوزات قد ترقى للاشتباه بارتكاب جريمة فساد وذلك باستكمال اعمال التحقيق الأولي.",
      },
      {
        id: "decision",
        term: "القرار",
        definition:
          "جميع القرارات الصادرة عن رئيس الهيئة والتي قد تشمل قرار برد الشكوى أو البلاغ أو حفظه أو إحالته إلى النائب العام.",
      },
      {
        id: "reject-complaint",
        term: "رد الشكوى/ البلاغ لعدم الاختصاص",
        definition:
          "صدور قرار عن رئيس هيئة مكافحة الفساد بعدم اختصاص الهيئة في نظر الشكوى أو البلاغ المقدم لها.",
      },
      {
        id: "transfer-complaint",
        term: "تحويل الشكوى إلى جهات أخرى",
        definition:
          "صدور قرار عن رئيس هيئة مكافحة الفساد بعدم اختصاص الهيئة في نظر الشكوى أو البلاغ المقدم لها، مع تضمن الشكوى أو البلاغ مخالفات إدارية/ جرائم أخرى تقع ضمن اختصاص الجهات الأخرى المختصة.",
      },
      {
        id: "archive-complaint",
        term: "حفظ الشكوى",
        definition:
          "صدور قرار من رئيس هيئة مكافحة الفساد بحفظ الشكوى؛ وذلك بعد انتهاء إجراءات البحث و التحري والاستدلال وفق اختصاص الهيئة بعد عدم ثبوت وجود شبهات فساد في الشكوى أو البلاغ المقدم لهيئة مكافحة الفساد.",
      },
      {
        id: "refer-complaint",
        term: "إحالة الشكوى",
        definition:
          "صدور قرار من رئيس هيئة مكافحة الفساد بإحالة ملف الشكوى أو البلاغ إلى النائب العام، بعد ثبوت وجود شبهات فساد قوية في الشكوى أو البلاغ المقدم لهيئة مكافحة الفساد بعد انتهاء إجراءات التحري والاستدلال.",
      },
      {
        id: "complainant-reporter",
        term: "المشتكي/المبلغ",
        definition:
          "الشخص الذي يقوم بتقديم شكوى / بلاغ إلى هيئة مكافحة الفساد، أو إلى جهات أخرى، عن أي مخالفات مرتكبة تتضمن شبهات فساد.",
      },
      {
        id: "reported-against",
        term: "المشتكى عليه/ المبلغ ضده",
        definition: "الشخص الذي يرد ضده شكوى/ بلاغ تتعلق بوجود شبهات فساد مشتبه بارتكابها.",
      },
    ],
  },
  {
    id: "corruption-crimes",
    icon: Gavel,
    title: "ثانياً - تعريف جرائم الفساد",
    concepts: [
      {
        id: "neglect-duties",
        term: "التهاون في أداء الواجبات الوظيفية",
        definition:
          "هو أحد صور الفساد المجزّم بالقانون، والمتمثل بتهاون الموظف بلا سبب مشروع في القيام بواجبات وظيفته وتنفيذ أوامر أمره المستند فيها إلى الأحكام القانونية وإذا لحق ضرر بمصالح الدولة من جراء هذا الإجراء تشدد العقوبة.",
      },
      {
        id: "bribery",
        term: "الرشوة",
        definition:
          "هي أحد صور القساد المجرم بالقانون، المتمثل بقيام كل موظف عمومي وكل شخص ندب إلى خدمة عامة سواء بالانتخاب أو بالتعبين، وكل امرئ كلف بمهمة رسمية، طلب أو قبل لنفسه أو لغيره هدية أو وعداً أو أية منفعة أخرى؛ ليقوم بعمل حق بحكم وظيفته، أو ليعمل عملاً غير حق، أو ليمتنع عن عمل كان يجب أن يقوم به بحكم وظيفته، وتشمل الرشوة من عرض على شخص من الأشخاص الوارد ذكرهم أعلاه هدية أو منفعة أخرى أو وعده بها ليعمل عملاً غير حق أو ليمتنع عن عمل کان یجب أن يقوم به.",
      },
      {
        id: "embezzlement",
        term: "الاختلاس",
        definition:
          "هو أحد صور الفساد المجرم بالفانون، المتمثل بقيام الموظف عمومي بإدخال في ذمته ما وكل إليه بحكم الوظيفة، أو بموجب تكليف من رئيسه امر إدارته أو جبايته أو حفظه من نقود وأشياء أخرى للدولة أو لأحد الناس.",
      },
      {
        id: "abuse-of-authority",
        term: "إساءة استعمال السلطة",
        definition:
          "وهو أحد صور الفساد المجرم بالقانون المتمثل بقيام الموظف أو عدم قيامه بفعل ما، لدى الاطلاع بوظائفه، بغرض الحصول على مزية غير مستحقة لصالحه أو لصالح شخص أو كيان آخر، مما يشكل انتهاكاً للقوانين.",
      },
      {
        id: "forgery",
        term: "التزوير والتزييف",
        definition:
          "هو أحد صور الفساد المجرم بالقانون، المتمثل بتحريف مفتعل للحقيقة في الوقائع والبيانات التي يراد إثباتها بصك، أو مخطوط يحتج بهما، نجم أو يمكن أن ينجم عنه ضرر مادي أو معنوي أو اجتماعي.",
      },
      {
        id: "favoritism",
        term: "الواسطة والمحسوبية والمحاباة",
        definition:
          "هي أحد صور الفساد المجرم بالقانون، المتمثل بقيام الموظف بعمل من أعمال وظيفته، أو امتناعه عن القيام بعمل من أعمال وظيقته أو إخلاله بواجباته نتيجة لرجاء أو توصية أو لاعتبارات غير مهنية، كالإنتماء الحزبي أو العائلي أو الديني أو الجهوي.",
      },
      {
        id: "position-investment",
        term: "استثمار الوظيفة",
        definition:
          "هو أحد صور الفساد المجرم بالقانون، المتمثل بقيام من وكل إليه بيع أو شراء أو إدارة أموال منقولة أو غير منقولة لحساب الدولة أو لحساب إدارة عامة، فاقترف غشاً في أحد هذه الأعمال أو خالف الأحكام التي تسري عليها إما لجر مغنم ذاتي أو مراعاة لفريق أو إضراراً بالفريق الآخر أو إضراراً بالإدارة العامة.",
      },
      {
        id: "breach-of-trust",
        term: "إساءة الائتمان",
        definition:
          "هو أحد صور الفساد المجرم بالقانون، المتمثل كل من سلم إليه على سبيل الأمانة أو الوكالة ولأجل الإبراز والإعادة أو لأجل الاستعمال على صور معينة أو لأجل الحفظ أو لإجراء عمل - بأجر أو دون أجر - ما كان لغيره من أموال ونفود وأشياء وأي سند يتضمن تعهداً أو إبراء وبالجملة كل من وجد في يده شيء من هذا القبيل فكتمه أو بدله أو تصرف به تصرف المالك أو استهلكه أو أقدم على أي فعل يعد تعدياً أو امتنع عن تسليمه لمن يلزم تسليمه إليه.",
      },
      {
        id: "illicit-gain",
        term: "الكسب غير المشروع",
        definition:
          "هو أحد صور الفساد المجرم بالقانون، المتمثل بحصول أحد الخاضعين لأحكام هذا القرار للمال لنفسه أو لغيره بسبب استغلال الوظيفة أو الصفة، ويعتبر كسباً غير مشروع كل زيادة في الثروة تطراً بعد تولي الخدمة أو قيام الصفة على الخاضع لهذا القرار بقانون أو على زوجه أو على أولاده القصر، متى كانت لا تتناسب مع مواردهم، وعجز عن إثيات مصدر مشروع لها.",
      },
      {
        id: "conflict-disclosure",
        term: "عدم الإعلان أو الإفصاح عن تضارب المصالح",
        definition:
          "وهو أحد صور الفساد المجرم بالقانون المتمثل بعدم الإعلان أو الإقصاح عن استثمارات أو ممتلكات أو منافع تؤدي إلى تضارب في المصالح إذا كانت القوانين والأنظمة تستوجب ذلك، ويكون من شأنها تحقيق منفعة شخصية مباشرة أو غير مباشرة للممتنع عن إعلانها.",
      },
      {
        id: "money-laundering",
        term: "غسل الأموال الناتجة عن جرائم فساد",
        definition:
          "هو أحد صور الفساد المجرم بالقانون، المتمثل بالعملية التي تعمل على إخفاء مصادر الأموال غير المشروع (المتأثية عن جرائم فساد) ومحاولة إظهارها وكأنها متأثية من مصادر مشروعة.",
      },
      {
        id: "trading-in-influence",
        term: "المتاجرة بالنفوذ",
        definition:
          "هو أحد صور الفساد المجرمة بالقانون، المتمثل بقيام الموظف أو أي شخص آخر، بشکل مباشر آو غير مباشر، بالتماس أو قبول أي مزية غير مستحقة لصالحه أو لصالح شخص آخر، لكي يستغل ذلك الموظف أو الشخص نفوذه الفعلي أو المفترض بهدف الحصول من إدارة أو سلطة عمومية على مزية غير مستحقة.",
      },
      {
        id: "obstruction-of-justice",
        term: "إعاقة سير العدالة",
        definition:
          "هو أحد صور الفساد المجرمة بالقانون، المتمثل باستخدام القوة البدنية أو التهديد أو الترهيب أو الوعد بمزية غير مستحقة أو عرضها أو منحها للتحريض على الإدلاء بشهادة زور أو للتدخل في الإدلاء بالشهادة أو تقديم الأدلة في إجراءات تتعلق بارتكاب أفعال مجزمة وفق أحكام هذا القرار بقانون، أو استخدام القوة البدنية أو التهديد أو الترهيب لعرظة سير التحريات الجارية بشأن الأفعال المجرمة وفق لأحكام هذا القرار.",
      },
    ],
  },
  {
    id: "witness-protection",
    icon: ShieldCheck,
    title: "ثالثاً: المفاهيم والمصطلحات المتعلقة بحماية الشهود والمبلغين",
    concepts: [
      {
        id: "protection-applicant",
        term: "طالب الحماية",
        definition:
          "هو المبلغ، أو المخير، أو الشاهد، أو الخبير، الذي يتقدم بطلب حماية وفقاً لأحكام نظام حماية الشهود والمخبرين والخبراء رقم 7 لسنة 2019م.",
      },
      {
        id: "protection",
        term: "الحماية",
        definition:
          "تتمثل في الحماية الوظيفية والقانونية والشخصية الممنوحة من وحدة الحماية عند استيفاء شروطها بناء على قرار رئيس الهيئة بالموافقة على منحها وفق مقتضى الحال. وتعرف الحماية الوظيفية بأنها الإجراءات المتخذة بهدف ضمان عدم وقوع أي ضرر لطالب الحماية على المستوى الوظيفي او العمل نتيجة إبلاغه عن واقعة الفساد. وتعرف الحماية الشخصية بانها الإجراءات المتخذه بهدف عدم تعرض طالب الحماية لأي ضرر معنوي او جسدي أو مالي. بينما تتمثل الحماية القانونية بالإجراءات المتخذة بهدف ضمان عدم ملاحقة طالب الحماية جزائياً نتيجة إبلاغه او شهادته عن واقعة فساد.",
      },
    ],
  },
  {
    id: "financial-disclosure",
    icon: ScrollText,
    title: "رابعاً: المفاهيم والمصطلحات المتعلقة بإقرارات الذمة المالية",
    concepts: [
      {
        id: "financial-disclosure",
        term: "إقرار الذمة المالية",
        definition:
          "نموذج يتم تعبئته من قبل المكلف يتضمن ما له وفق أحكام القانون ولزوجه وأولاده القصر داخل فلسطين وخارجها من أموال نقدية او عفارية أو منقولة أو عينية أو أسهم وحصص في الشركات أو سندات، ويدخل في ذلك ما لهم من حقوق وما عليهم من ديون من قبل الغير، كما تشمل كافة الوكالات والتقويضات ذات الأثر المالي الصادرة منه للغير أو من الغير لصالحه، ومجموع ما له من حقوق الانتفاع، وأية مصادر أخرى للدخل.",
      },
      {
        id: "first-financial-disclosure",
        term: "إقرار الذمة المالية الأول",
        definition:
          "وهو الاقرار المقدم خلال ستين يوماً من تاريخ توليه المسؤولية أو من تاريخ تكليفه من قبل الهيئة بتعبئة الإقرار.",
      },
      {
        id: "periodic-financial-disclosure",
        term: "إقرار الذمة المالية الدوري",
        definition:
          "وهو الاقرار المقدم خلال ستين يوماً من نهاية فترة كل إقرار والبالغة خمسة سنوات.",
      },
      {
        id: "final-financial-disclosure",
        term: "|قرار الذمة المالية النهائي",
        definition:
          "وهو الاقرار المقدم خلال ستين يوماً من تاريخ انتهاء خضوعه لأحكام قانون مكافحة الفساد رقم 1 لسنة 2005 وتعديلاته.",
      },
      {
        id: "obligated-persons",
        term: "المكلفين",
        definition:
          "أي شخص طبيعي يخضع لتعبئة إقرار الذمة المالية وفق أحكام قانون مكافحة الفساد رقم 1 لسنة 2005 وتعديلاته .",
      },
      {
        id: "president-advisors",
        term: "مستشارو رئيس الدولة",
        definition: "وهم الاشخاص الطبيعيون المكلفون بتقديم الخدمات الاستشارية لرئيس الدولة",
      },
      {
        id: "governor",
        term: "المحافظ",
        definition:
          "هو ممثل رئيس السلطة الوطنية الفلسطينية ورئيس الإدارة العامة وأعلى سلطة في محافظته ويشرف على تنفيذ السياسة العامة للسلطة وعلى مرافق الخدمات والإنتاج في نطاق محافظته.",
      },
      {
        id: "expert",
        term: "الخبير",
        definition:
          "وهو صاحب الخبرة بالمجال العلمي والعملي في نطاق الاختصاص المطلوب او التخصصات النادرة الذي يتم التعاقد معه سواء الخبير المحلي أم الأجنبي لفترة زمنية محددة للعمل في الدائرة الحكومية.",
      },
      {
        id: "arbitrator",
        term: "المحكم",
        definition: "وهو الشخص الطبيعي الذي يتولى مهمة التحكيم",
      },
      {
        id: "judicial-guard",
        term: "الحارس القضائي",
        definition:
          "وهو الشخص الطبيعي المعين من المحكمة لغايات حراسة الاموال والممتلكات في حال وجود نزاع قانوني",
      },
      {
        id: "creditor-agent",
        term: "وكيل الدائن",
        definition:
          "وهو مأمور التفليسة أو السنديك وهو الشخص الذي تعينه المحكمة من كتاب الضبط أو غيرهم من أجل تمثيل كافة المصالح المتعلقة بالتفليسة",
      },
      {
        id: "liquidator",
        term: "المصفي",
        definition: "الحارس القضائي لدى قيامه بأعمال المصفي",
      },
      {
        id: "public-employees",
        term: "الموظفون العامون",
        definition:
          "وهم المعينون بقرار من جهة مختصة لشغل وظيفة مدرجة في نظام تشكيلات الوظائف المدنية على موازنة إحدى الدوائر الحكومية ممن يحملون درجة مدير فأعلى وهم من يملكون صلاحيات مالية أو حق التوقيع وأعضاء لجان العطاءات والمشتريات والمبيعات والجرد والاتلاف والايجارات والكوتا والعاملون في منح التراخيص والامتيازات والفاحصون والمراقبون وأمناء المستودعات والعاملون في الشؤون المالية",
      },
      {
        id: "legal-advisors",
        term: "المستشارون القانونيون",
        definition: "وهم الاشخاص الطبيعيون المسؤولون عن تقديم خدمات قانونية استشارية",
      },
      {
        id: "security-leaders",
        term: "رؤساء الاجهزة الامنية والعسكرية ومنتسبوها",
        definition:
          "وهم الاشخاص الطبيعيون ممن يتولون رئاسة القطاعات الامنية والعسكرية مثل المدير العام للشرطة الفلسطينية والدفاع المدني والأمن الوقائي ورئيس المخابرات العامة الفلسطينية بالاضافة الى المنتسبين العاملين في هذه القطاعات ممن يحملون رتبة مقدم فأعلى وهم من الضباط  أي من يحملون رتبة ملازم حتى رتبة فريق (ملازم، ملازم أول، نقيب، رائد، مقدم، عميد، لواء، فريق).",
      },
      {
        id: "ambassador",
        term: "السفير",
        definition: "وهو رئيس البعثة الدبلوماسية",
      },
      {
        id: "consul",
        term: "القنصل",
        definition:
          "وهم الموظفين العاملين في القنصليات العامة او المكلفين بالتمثيل القنصلي في البعثات وهم قنصل عام وقنصل.",
      },
      {
        id: "diplomatic-attache",
        term: "الملحق بالعمل الدبلوماسي",
        definition:
          "وهو الملحق الفني؛ التجاري والثقافي وغيره المعين من وزير الشؤون الخارجية في إحدى البعثات وينطبق عليه أحكام قانون السلك الدبلوماسي رقم 13 لسنة 2005",
      },
      {
        id: "civil-institutions-members",
        term: "رؤساء وأعضاء المؤسسات والهيئات المدنية",
        definition: "وهم الاشخاص الطبيعيون من رؤساء وأعضاء المؤسسات والهيئات المدنية",
      },
      {
        id: "associations-councils",
        term: "رؤساء وأعضاء مجالس الجمعيات",
        definition: "وهم الأشخاص الطبيعيين من رؤساء وأعضاء مجالس إدارة الجمعيات الخيرية والتعاونية",
      },
      {
        id: "local-bodies-councils",
        term: "رؤساء وأعضاء مجالس الهيئات المحلية",
        definition: "وهم الأشخاص الطبيعيين من رؤساء وأعضاء مجالس الهيئات المحلية",
      },
      {
        id: "company-boards",
        term: "رؤساء وأعضاء مجالس إدارة الشركات",
        definition:
          "وهم الأشخاص الطبيعيين من رؤساء وأعضاء مجالس الإدارة في المؤسسات العامة للدولة والشركات التي تساهم فيها الدولة.",
      },
    ],
  },
  {
    id: "sectors",
    icon: Landmark,
    title: "خامساً: تعريف القطاعات",
    concepts: [
      {
        id: "sovereign-funds",
        term: "الصناديق السيادية",
        definition:
          "الصناديق المملوكة من قبل الدولة، وتتكون من أصول مثل الأراضي أو الأسهم أو السندات أو أجهزة استثمارية أخرى، أي يمكن القول أنها كيانات تدير فوائض الدولة من أجل الاستثمار. أية سلطة أو هيئة أو مؤسسة عامة في فلسطين تتمتع بالشخصية الاعتبارية وتدخل موازنتها ضمن الموازنة العامة للسلطة الوطنیة.",
      },
      {
        id: "ministries",
        term: "الوزارات",
        definition:
          "أية سلطة أو هيئة أو مؤسسة عامة في فلسطين تتمتع بالشخصية الاعتبارية وتدخل موازنتها ضمن الموازنة العامة للسلطة الوطنية.",
      },
      {
        id: "non-ministerial-institutions",
        term: "مؤسسات غير وزارية",
        definition:
          "أية وزارة أو سلطة أو هيئة أو مؤسسة عامة تتمتع بالشخصية الاعتبارية وذات استقلال مالي وإداري ولا تدخل موازنتها ضمن الموازنة العامة للسلطة الوطنية.",
      },
      {
        id: "associations",
        term: "الجمعيات",
        definition:
          "وتشمل الجمعيات الخيرية/ هيئات أهلية والتي تعرف بأنها شخصية معنوية مستقلة ننشأ بموجب انفاق بين عدد لا يقل عن سبعة أشخاص لتحقيق أهداف مشروعة تهم الصالح العام دون استهداف جني الربح المالي بهدف اقتسامه بين الأعضاء أو لتحقيق منفعة شخصية. والجمعيات تعاونية وتشكل أية جمعية مؤلفة مما لا يقل عن سبعة أشخاص غايتهم النهوض بشؤونهم الاقتصادية والاجتماعية وفقاً لمبادئ التعاون.",
      },
      {
        id: "local-bodies",
        term: "الهيئات المحلية",
        definition: "وحدة الحكم المحلي في نطاق جغرافي وإداري معين.",
      },
      {
        id: "unions-syndicates",
        term: "الاتحادات والنقابات",
        definition:
          "يعرف الاتحاد بأنه الجسم القانوني الممثل لأحد الفروع الصناعية أو التجارية أو المهنية، والنقابة بأي تنظيم مهني يشكل وفقاً لقانون النقابات.",
      },
      {
        id: "clubs",
        term: "الأندیة",
        definition:
          "ويعرف بأنه الهيئة الرياضية المسجلة من قبل الوزارة والتي من أهدافها ممارسة رياضة معينة أو أكثر وتمارس بشكل فعلي.",
      },
      {
        id: "civil-sector",
        term: "القطاع المدني",
        definition:
          "الخدمة في المؤسسات الوزارية وغير الوزارية وفقاً لأحكام قانون الخدمة المدنية والقوانين ذات العلاقة.",
      },
      {
        id: "security-forces",
        term: "الأجهزة والمؤسسات الأمنية/ قوى الأمن",
        definition:
          "الخدمة في أية قوة من قوى الأمن وفقا لأحكام قانون الخدمة في قوى الأمن الفلسطينية.",
      },
      {
        id: "corruption-crimes-prosecution",
        term: "نيابة جرائم الفساد",
        definition: "النيابة العامة المتخصصة بالنظر في جرائم الفساد.",
      },
      {
        id: "corruption-crimes-court",
        term: "محكمة جرائم الفساد",
        definition: "هيئة المحكمة المختصة بالنظر في جرائم الفساد.",
      },
    ],
  },
];

const CARD_ICONS: LucideIcon[] = [
  Scale,
  BookOpenText,
  Users,
  ShieldCheck,
  Handshake,
  Fingerprint,
  Sparkles,
  ScrollText,
  Gavel,
  Landmark,
];

const card =
  "glow-card rounded-2xl border border-border bg-card shadow-soft transition-shadow hover:shadow-elevated";
const iconBox =
  "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-gold-light bg-warm text-gold-ink";

function ConceptCard({ concept, index }: { concept: Concept; index: number }) {
  const Icon = CARD_ICONS[index % CARD_ICONS.length];
  return (
    <article className={`${card} p-5 md:p-6`}>
      <h3 className="flex items-center gap-3 text-lg font-bold leading-relaxed text-primary md:text-xl">
        <span className={iconBox}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <span>{concept.term}</span>
      </h3>
      <p className="mt-4 whitespace-pre-line text-justify text-lg leading-loose text-foreground/85">
        {concept.definition}
      </p>
    </article>
  );
}

function PrintDocument({ categories }: { categories: ConceptCategory[] }) {
  const { t } = useLocale();
  return (
    <div className="print-doc hidden print:block">
      <header className="print-doc__header">
        <div className="print-doc__logos">
          <img src="/pacc-logo.png" alt="PACC" className="print-doc__logo" />
          <img src="/observatory-logo.png" alt={t("common.logoAlt")} className="print-doc__logo" />
        </div>
        <div className="print-doc__org">{t("concepts.printOrg")}</div>
        <h1>{t("concepts.printTitle")}</h1>
        <p className="print-doc__intro">{t("concepts.printIntro")}</p>
      </header>

      {categories.map((category) => (
        <section key={category.id} className="print-doc__section" lang="ar" dir="rtl">
          <h2>{category.title}</h2>
          <table>
            <tbody>
              {category.concepts.map((concept) => (
                <tr key={concept.id}>
                  <th scope="row">{concept.term}</th>
                  <td className="text-justify">{concept.definition}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}
    </div>
  );
}

function Concepts() {
  const { t } = useLocale();
  const [exporting, setExporting] = useState(false);
  const onExportPdf = async () => {
    setExporting(true);
    try {
      await exportPrintDoc("concepts.pdf");
    } finally {
      setExporting(false);
    }
  };

  return (
    <SiteLayout className="concepts-page">
      <div className="print:hidden">
        <PageHeader title={t("concepts.title")} showDivider={false} />

        <section className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
          <div className="mb-8 flex ltr:justify-start rtl:justify-end">
            <button
              type="button"
              onClick={onExportPdf}
              disabled={exporting}
              className="focus-ring inline-flex items-center gap-2 rounded-lg gradient-accent px-4 py-2.5 text-sm font-semibold text-accent-foreground shadow-soft transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              <FileDown className="h-4 w-4" aria-hidden="true" /> {t("concepts.downloadPdf")}
            </button>
          </div>

          <div className="space-y-4" lang="ar" dir="rtl">
            {CONCEPT_CATEGORIES.map((category) => (
              <details key={category.id} className={`group/topic ${card}`}>
                <summary className="focus-ring cursor-pointer list-none rounded-2xl p-4 md:p-6 [&::-webkit-details-marker]:hidden">
                  <h2 className="flex items-center gap-3 text-lg font-bold leading-relaxed text-primary md:gap-4 md:text-2xl">
                    <span className={iconBox}>
                      <category.icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="flex-1">{category.title}</span>
                    <ChevronDown
                      className="h-5 w-5 shrink-0 text-gold-ink motion-safe:transition-transform group-open/topic:rotate-180"
                      aria-hidden="true"
                    />
                  </h2>
                </summary>
                <div className="grid gap-4 rounded-b-2xl border-t border-gold-light/60 bg-surface p-4 lg:grid-cols-2 lg:p-6">
                  {category.concepts.map((concept, index) => (
                    <ConceptCard key={concept.id} concept={concept} index={index} />
                  ))}
                </div>
              </details>
            ))}
          </div>
        </section>
      </div>

      <PrintDocument categories={CONCEPT_CATEGORIES} />
    </SiteLayout>
  );
}
