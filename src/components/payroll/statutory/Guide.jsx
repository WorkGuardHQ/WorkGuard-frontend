// import { useTranslation } from 'react-i18next';

// const AR = [
//   ['قبل ما تبدأ', ['السيستم لا يحتوي على أي قانون جاهز. شركتك تدخل النسب والشرائح ويراجعها المحاسب.', 'الشركة التي لا تنشئ أي تعيين لا يُخصم منها شيء.']],
//   ['الخطوات بالترتيب', ['١) أنشئ نظام تأمينات أو ضريبة.', '٢) عيّنه للشركة كلها أو لفرع الراتب أو لموظف.', '٣) أكمل بيانات الموظفين: الجنسية، تاريخ الميلاد، نوع الدوام، وأي أرصدة افتتاحية.', '٤) جرّب في الحاسبة.', '٥) راجع معاينة الراتب ثم أنشئه واعتمده.']],
//   ['النظام والإصدار', ['الكود يمثل القانون نفسه. عند تغير النسب أنشئ "إصدار جديد" بنفس الكود وشهر بداية جديد.', 'الإصدار الأحدث يطبق من شهر بدايته، والقديم يظل للشهور السابقة.']],
//   ['أيهما يطبق؟', ['الأولوية: تعيين الموظف ثم فرع الراتب ثم الشركة.', 'تعيينان لنفس الهدف: الأحدث يحل محل الأقدم.', 'نظاما تأمين في نفس التعيين: يطبقان معًا ويجمعان.', 'لاستثناء فرع أو موظف استخدم "إعفاء".']],
//   ['مثال بأرقام افتراضية', ['راتب 10,000. تأمين 10% موظف و20% شركة بحد أقصى 8,000: الموظف 800 والشركة 1,600.', 'الضريبة (شرائح شهرية: 0% حتى 2,000 ثم 10%) على 10,000 - 800 = 9,200: الضريبة 720.', 'الصافي 10,000 - 800 - 720 = 8,480. حصة الشركة لا تخصم من الموظف.']],
//   ['طرق حساب الضريبة', ['شرائح شهرية: كل شهر وحده، والمبالغ شهرية.', 'تقدير سنوي: دخل الشهر × 12 ثم الضريبة ÷ 12، والمبالغ سنوية.', 'تراكمي: على دخل السنة حتى الآن، ويحتاج الشهور السابقة معتمدة أو رصيدًا افتتاحيًا.']],
//   ['رسائل ومشاكل شائعة', ['"أعد الإنشاء": تغيرت الإعدادات بعد إنشاء الراتب.', '"شهور سابقة ناقصة": اعتمدها أو أضف رصيدًا افتتاحيًا.', '"اختلاف العملة": عملة النظام يجب أن تطابق عملة الموظف، فعيّن لكل دولة على فرعها.', 'لا يمكن تعديل شهر رواتبه معتمدة.']],
// ];
// const EN = [
//   ['Before you start', ['No law is built in. Your company enters rates and brackets, and your accountant reviews them.', 'With no assignment, nothing is deducted.']],
//   ['Steps', ['1) Create an insurance or tax scheme.', '2) Assign it to the company, a payroll branch or an employee.', '3) Complete employee data: nationality, birth date, employment type and opening balances.', '4) Try it in the calculator.', '5) Check the payroll preview, then generate and approve.']],
//   ['Schemes and versions', ['The code is the law itself. When rates change, add a new version with the same code and a new start month.', 'The newer version applies from its start month. Earlier months keep the old one.']],
//   ['Which one applies?', ['Priority: employee, then payroll branch, then company.', 'Two assignments for the same target: the newer one replaces the older.', 'Two insurance schemes in one assignment: both apply and add up.', 'Use Exempt to exclude a branch or employee.']],
//   ['Example with made-up numbers', ['Salary 10,000. Insurance 10% employee and 20% company, capped at 8,000: employee 800, company 1,600.', 'Tax (monthly: 0% up to 2,000, then 10%) on 10,000 - 800 = 9,200: tax 720.', 'Net 10,000 - 800 - 720 = 8,480. The company share is not deducted.']],
//   ['Tax methods', ['Monthly: each month alone, monthly amounts.', 'Annualized: month × 12, tax ÷ 12, annual amounts.', 'Cumulative: on the year so far. Earlier months must be approved or entered as opening balances.']],
//   ['Common messages', ['"Regenerate": settings changed after the payroll was created.', '"Missing months": approve them or add an opening balance.', '"Currency differs": assign each country scheme to its own branch.', 'Months with approved payroll cannot be changed.']],
// ];

// export default function Guide() {
//   const { i18n } = useTranslation();
//   const sections = i18n.language?.startsWith('ar') ? AR : EN;
//   return sections.map(([title, items], i) => (
//     <details className="card mb-2" key={title} open={i < 2}>
//       <summary className="card-header fw-semibold">{title}</summary>
//       <ul className="card-body mb-0 ps-4">{items.map((x) => <li key={x} className="mb-1">{x}</li>)}</ul>
//     </details>
//   ));
// }


import { useTranslation } from 'react-i18next';
import { useSt } from './shared';

// [label, R=مطلوب O=اختياري C=بشرط, hintKey, example, whyAr, whyEn]
const SCHEME = [
  ['Kind', 'R', 'hint.kind', 'INSURANCE / TAX', 'لأن طريقة حساب كل نوع مختلفة', 'Each kind is calculated differently'],
  ['Code', 'R', 'hint.code', 'EG_SI', 'يربط الإصدارات والتعيينات. 2-32 حرف A-Z 0-9 _', 'Links versions and assignments. 2-32 of A-Z 0-9 _'],
  ['Name', 'R', 'hint.name', 'Social insurance', 'يظهر في القوائم والراتب', 'Shown in lists and payroll'],
  ['Country', 'O', 'hint.country', 'EG', 'للتنظيم فقط', 'Organising only'],
  ['Currency', 'R', 'hint.currency', 'EGP', 'لو اختلفت عن عملة الموظف يتوقف الحساب', 'A different employee currency stops the calculation'],
  ['Effective from', 'R', 'hint.from', '2027-01', 'يحمي الشهور القديمة من التغيير', 'Keeps older months unchanged'],
  ['Effective to (optional)', 'O', 'hint.to', '—', 'لقانون مؤقت', 'For temporary rules'],
  ['Age measured at', 'O', 'hint.ageReference', 'Month end', 'يؤثر فقط مع شروط السن', 'Only matters with age conditions'],
  ['Rounding', 'O', 'hint.roundMode', 'Nearest', 'حسب قانون الدولة', 'Follows local law'],
  ['Round to', 'O', 'hint.roundUnit', '0.01', 'حسب قانون الدولة', 'Follows local law'],
  ['Basic salary', 'O', 'hint.base', '✔', 'مفعل افتراضيًا', 'On by default'],
  ['Minus attendance deductions', 'O', 'hint.base', '✔', 'يطرح الغياب والتأخير من الأساسي', 'Subtracts absence and lateness'],
  ['Allowances', 'O', 'hint.base', '✔', 'بعض القوانين لا تحسب على البدلات', 'Some laws ignore allowances'],
  ['Overtime', 'O', 'hint.base', '✔', 'حسب القانون', 'Depends on the law'],
  ['Bonus', 'O', 'hint.base', '✔', 'حسب القانون', 'Depends on the law'],
  ['Always include allowances', 'O', 'hint.includeCodes', 'HOUSING', 'استثناء بالإضافة', 'Exception: add'],
  ['Always exclude allowances', 'O', 'hint.excludeCodes', 'PHONE', 'استثناء بالحذف', 'Exception: remove'],
];
const INSURANCE = [
  ['Wage source', 'O', 'hint.wageSource', 'Actual earnings', 'بعض الدول تسجل أجرًا تأمينيًا ثابتًا', 'Some countries register a fixed wage'],
  ['Partial month', 'O', 'hint.partialMonth', 'Prorate', 'للتعيين أو الاستقالة أثناء الشهر', 'For mid-month joiners and leavers'],
  ['Minimum wage', 'O', 'hint.minWage', '2000', 'الحد القانوني الأدنى', 'Legal floor'],
  ['Maximum wage', 'O', 'hint.maxWage', '15000', 'الحد القانوني الأقصى', 'Legal cap'],
  ['Code', 'R', 'hint.compCode', 'PENSION', 'مطلوب مكون واحد على الأقل', 'At least one component'],
  ['Name', 'O', 'hint.compName', 'Pension', 'لو فارغ يظهر الكود', 'Code is shown if empty'],
  ['Employee %', 'O', 'hint.employeeRate', '10', 'تنقص الصافي', 'Reduces net pay'],
  ['Employer %', 'O', 'hint.employerRate', '15', 'تكلفة على الشركة', 'Company cost'],
  ['Employee fixed', 'O', 'hint.employeeFixed', '0', 'لرسوم ثابتة', 'For flat fees'],
  ['Employer fixed', 'O', 'hint.employerFixed', '0', 'لرسوم ثابتة', 'For flat fees'],
  ['Own minimum', 'O', 'hint.ownMin', '—', 'لو المكون له حد مختلف', 'When a component differs'],
  ['Own maximum', 'O', 'hint.ownMax', '—', 'لو المكون له حد مختلف', 'When a component differs'],
  ['Deductible from tax', 'O', 'hint.deductible', '✔', 'يقلل الضريبة', 'Lowers tax'],
  ['Age from', 'O', 'hint.ageMin', '18', 'يحتاج تاريخ ميلاد الموظف', 'Needs the birth date'],
  ['Age to', 'O', 'hint.ageMax', '59', 'يحتاج تاريخ ميلاد الموظف', 'Needs the birth date'],
  ['Only these nationalities', 'O', 'hint.natIn', 'SA', 'يحتاج جنسية الموظف', 'Needs nationality'],
  ['Except nationalities', 'O', 'hint.natNot', 'SA', 'يحتاج جنسية الموظف', 'Needs nationality'],
  ['Has any tag', 'O', 'hint.tagsAny', 'PART_TIME', 'قاعدة لفئة', 'Rule for a group'],
  ['Has none of tags', 'O', 'hint.tagsNone', 'PENSIONER', 'استثناء فئة', 'Exclude a group'],
  ['First insured from', 'O', 'hint.insFrom', '2024-07-01', 'للأنظمة الجديدة', 'For newer systems'],
  ['First insured to', 'O', 'hint.insTo', '2024-06-30', 'للأنظمة القديمة', 'For older systems'],
];
const TAX = [
  ['Method', 'R', 'hint.method', 'Annualized', 'يحدد هل المبالغ شهرية أم سنوية', 'Decides monthly or annual amounts'],
  ['Fiscal year start month', 'O', 'hint.fiscalStart', '1', 'بعض الدول تبدأ في أبريل أو يوليو', 'Some start in April or July'],
  ['Months counted', 'O', 'hint.cumulative', 'Fiscal months elapsed', 'للتراكمي فقط', 'Cumulative only'],
  ['Round taxable down to', 'O', 'hint.taxUnit', '0.01', 'بعض القوانين تقرب لأقرب 10', 'Some laws round to 10'],
  ['Allow refunds', 'O', 'hint.refund', '✘', 'للتراكمي فقط', 'Cumulative only'],
  ['Exemption', 'O', 'hint.exemption', '12000', 'يقلل الدخل الخاضع', 'Lowers taxable income'],
  ['Tax credit', 'O', 'hint.credit', '—', 'يقلل الضريبة نفسها', 'Lowers the tax itself'],
  ['For taxable income up to', 'C', 'hint.upToIncome', '200000', 'مطلوب لو أكثر من مجموعة', 'Needed with several sets'],
  ['Up to', 'C', 'hint.upTo', '30000', 'مطلوب لكل شريحة عدا الأخيرة', 'All brackets but the last'],
  ['Rate %', 'R', 'hint.rate', '10', 'من 0 إلى 100', '0 to 100'],
];
const ASSIGN = [
  ['Type', 'R', 'hint.assignKind', 'INSURANCE', 'الإنشاء وحده لا يطبق النظام', 'A scheme alone applies to nobody'],
  ['Applies to', 'R', 'hint.scope', 'Whole company', 'يحدد من يخصم منه', 'Who gets deducted'],
  ['Branch', 'C', 'hint.branch', 'Cairo', 'لو اخترت فرع', 'When scope is branch'],
  ['Employee', 'C', 'hint.scope', '—', 'لو اخترت موظف', 'When scope is employee'],
  ['Exempt this target (no deduction)', 'O', 'hint.exempt', '✘', 'استثناء', 'Exclusion'],
  ['Scheme', 'C', 'hint.assignKind', 'EG_SI', 'مطلوب ما لم يكن إعفاء. ضريبة واحدة فقط', 'Required unless exempt. One tax only'],
  ['From', 'R', 'hint.assignFrom', '2027-01', 'الرواتب المعتمدة لا تتغير', 'Approved months never change'],
  ['To (optional)', 'O', 'hint.assignTo', '—', 'لفترة محددة', 'Limited period'],
];
const EMPLOYEE = [
  ['Nationality', 'C', null, 'EG', 'لو النظام فيه شرط جنسية', 'If a scheme checks nationality'],
  ['Birth date', 'C', null, '1991-05-20', 'لو النظام فيه شرط سن', 'If a scheme checks age'],
  ['Employment type', 'O', null, 'Full time', 'لقواعد الدوام الجزئي والمؤقت', 'For part-time and temporary rules'],
  ['Has a disability', 'O', 'hint.disability', '✘', 'لمزايا ذوي الإعاقة', 'For disability rules'],
  ['First insured on', 'C', 'hint.firstInsuredAt', '2020-03-01', 'لو النظام يعتمد عليه', 'If a scheme uses it'],
  ['Tags', 'O', 'hint.tags', 'NON_RESIDENT', 'لفئات خاصة', 'Special groups'],
  ['Declared wage', 'C', 'hint.declared', '12000', 'لو مصدر الأجر مسجل', 'If wage source is declared'],
  ['Months', 'C', 'hint.obMonths', '3', 'تراكمي بدأتموه في منتصف السنة', 'Cumulative started mid-year'],
  ['Taxable so far', 'C', 'hint.obTaxable', '45000', 'بعد خصم التأمين وقبل الإعفاءات', 'After insurance, before exemptions'],
  ['Tax paid', 'C', 'hint.obTax', '4000', 'حتى لا تخصم مرتين', 'Avoids deducting twice'],
];
const SECTIONS = [
  ['١) النظام (بيانات عامة)', '1) Scheme basics', SCHEME], ['٢) التأمينات ومكوناتها', '2) Insurance and components', INSURANCE],
  ['٣) الضريبة', '3) Tax', TAX], ['٤) التعيين', '4) Assignment', ASSIGN], ['٥) بيانات الموظف', '5) Employee data', EMPLOYEE],
];

const TEXT = {
  ar: {
    head: ['الحقل', 'مطلوب؟', 'ماذا تدخل', 'لماذا', 'مثال'], req: { R: 'مطلوب', O: 'اختياري', C: 'بشرط' },
    intro: 'الأرقام هنا للشرح فقط وليست قانون أي دولة. الترتيب: أنشئ النظام، عيّنه، أكمل بيانات الموظفين، جرّب في الحاسبة، ثم راجع معاينة الراتب.',
    exTitle: 'مثال قانون كامل',
    ex: [
      'نظام تأمينات TEST_SI يسري من 2027-01: الحد الأدنى 2,000 والأقصى 15,000.',
      'مكون PENSION: الموظف 10% والشركة 15%، ويُخصم من وعاء الضريبة.',
      'مكون UNEMP: الموظف 1% والشركة 1%، السن حتى 59، ويُخصم من وعاء الضريبة.',
      'نظام ضريبة TEST_TAX: تقدير سنوي، وإعفاء 12,000.',
      'مجموعة 1 (دخل حتى 200,000): 0% حتى 30,000، ثم 10% حتى 100,000، ثم 20%.',
      'مجموعة 2 (أعلى من ذلك): 10% حتى 100,000، ثم 20%.',
      'تعيينان للشركة كلها من 2027-01: واحد للتأمينات وواحد للضريبة.',
      'موظف عمره 35 وراتبه 20,000: الوعاء التأميني 15,000.',
      'الموظف: 1,500 + 150 = 1,650. الشركة: 2,250 + 150 = 2,400.',
      'الدخل السنوي: (20,000 − 1,650) × 12 = 220,200، وبعد الإعفاء 208,200، فتطبق المجموعة 2.',
      'الضريبة السنوية: 10,000 + 21,640 = 31,640، والشهرية 2,636.67.',
      'الصافي: 20,000 − 1,650 − 2,636.67 = 15,713.33. تكلفة الشركة: 22,400.',
    ],
    rulesTitle: 'أيهما يطبق، ورسائل شائعة',
    rules: [
      'الأولوية: الموظف ثم فرع الراتب ثم الشركة. تعيينان لنفس الهدف: الأحدث يحل محل الأقدم.',
      'تغيرت النسب: أنشئ "إصدار جديد" بنفس الكود وشهر بداية جديد.',
      'المطبق الظاهر في بيانات الموظف هو للشهر الحالي، فالتعيين المستقبلي لا يظهر قبل موعده.',
      '"أعد الإنشاء": تغيرت الإعدادات بعد إنشاء الراتب.',
      '"أشهر سابقة ناقصة": اعتمدها أو أدخل رصيدًا افتتاحيًا.',
      'لا يمكن تغيير شهر رواتبه معتمدة.',
    ],
  },
  en: {
    head: ['Field', 'Required?', 'What to enter', 'Why', 'Example'], req: { R: 'Required', O: 'Optional', C: 'Conditional' },
    intro: 'Figures here are made up, not any country’s law. Order: create a scheme, assign it, complete employee data, try the calculator, then check the payroll preview.',
    exTitle: 'A complete example',
    ex: [
      'Insurance TEST_SI from 2027-01: minimum 2,000, maximum 15,000.',
      'PENSION: employee 10%, company 15%, deductible from tax.',
      'UNEMP: employee 1%, company 1%, age up to 59, deductible from tax.',
      'Tax TEST_TAX: annualized, exemption 12,000.',
      'Set 1 (income up to 200,000): 0% to 30,000, 10% to 100,000, then 20%.',
      'Set 2 (above that): 10% to 100,000, then 20%.',
      'Two company-wide assignments from 2027-01: insurance and tax.',
      'Employee aged 35 earning 20,000: insurable wage 15,000.',
      'Employee: 1,500 + 150 = 1,650. Company: 2,250 + 150 = 2,400.',
      'Annual: (20,000 − 1,650) × 12 = 220,200; after exemption 208,200, so set 2 applies.',
      'Annual tax 10,000 + 21,640 = 31,640; monthly 2,636.67.',
      'Net: 20,000 − 1,650 − 2,636.67 = 15,713.33. Company cost: 22,400.',
    ],
    rulesTitle: 'What applies, and common messages',
    rules: [
      'Priority: employee, payroll branch, company. For the same target the newer assignment replaces the older.',
      'Rates changed: add a new version with the same code and a new start month.',
      'Employee data shows the current month, so a future assignment appears only when it starts.',
      '"Regenerate": settings changed after the payroll was created.',
      '"Missing months": approve them or enter an opening balance.',
      'Months with approved payroll cannot be changed.',
    ],
  },
};

const Box = ({ title, open, children }) => (
  <details className="card mb-2" open={open}>
    <summary className="card-header fw-semibold">{title}</summary>
    <div className="card-body">{children}</div>
  </details>
);

export default function Guide() {
  const tr = useSt();
  const { i18n } = useTranslation();
  const ar = i18n.language?.startsWith('ar');
  const x = ar ? TEXT.ar : TEXT.en;

  return (
    <div>
      <div className="alert alert-info small">{x.intro}</div>
      {SECTIONS.map(([titleAr, titleEn, rows]) => (
        <Box key={titleEn} title={ar ? titleAr : titleEn}>
          <div className="table-responsive">
            <table className="table table-sm table-bordered small mb-0">
              <thead className="table-light"><tr>{x.head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
              <tbody>
                {rows.map(([label, req, hint, example, whyAr, whyEn], i) => (
                  <tr key={i}>
                    <td className="fw-semibold">{tr(label)}</td>
                    <td><span className={`badge ${req === 'R' ? 'bg-danger' : req === 'C' ? 'bg-warning text-dark' : 'bg-secondary'}`}>{x.req[req]}</span></td>
                    <td>{hint ? tr(hint) : '—'}</td>
                    <td>{ar ? whyAr : whyEn}</td>
                    <td dir="auto">{example}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Box>
      ))}
      {[[x.exTitle, x.ex], [x.rulesTitle, x.rules]].map(([title, items]) => (
        <Box key={title} title={title} open>
          <ul className="mb-0">{items.map((item) => <li key={item} className="mb-1">{item}</li>)}</ul>
        </Box>
      ))}
    </div>
  );
}