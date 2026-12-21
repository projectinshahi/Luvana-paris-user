"use client";

import { useLanguage } from "@/lib/useLanguage";
import { LegalBlocks, type LegalBlock } from "@/components/LegalShell";

type Policy = {
  title: string;
  intro: string;
  sections: { heading: string; blocks: LegalBlock[] }[];
  footer: string;
};

const b = (text: string) => <strong className="font-semibold text-ink">{text}</strong>;

const EN: Policy = {
  title: "Return & Refund Policy",
  intro:
    "At LuvanaParis, operated by Marriott United Company, we take pride in delivering authentic, premium beauty, skincare, haircare, cosmetics, and fragrance products. If your purchase does not meet your expectations, please review the terms and procedures outlined below.",
  sections: [
    { heading: "1. Eligibility for Returns", blocks: [
      { p: "To qualify for a return, requests must be submitted within 7 calendar days of the delivery date and meet one or more of the following conditions:" },
      { ul: [
        "The item arrived damaged during transit.",
        "An incorrect item was delivered.",
        "The item exhibits a verified manufacturing defect.",
        "The item remains completely unopened, unused, and sealed in its original packaging with all tags and protective seals intact.",
      ] },
    ] },
    { heading: "2. Non-Returnable Items", blocks: [
      { p: "In accordance with strict health, hygiene, and safety standards, the following products are ineligible for return once opened, unsealed, or used:" },
      { ul: [
        "Cosmetics and makeup products",
        "Skincare and personal care products",
        "Haircare products and treatments",
        "Fragrances and perfumes",
        "Promotional, discounted, or clearance merchandise (unless received damaged or defective)",
      ] },
    ] },
    { heading: "3. Damaged or Incorrect Orders", blocks: [
      { p: "If you receive a damaged, defective, or incorrect product, please notify our Customer Support team within 48 hours of delivery. To expedite your claim, please include:" },
      { ul: [
        "Your official Order Number",
        "Clear photographs of the affected product(s)",
        "Clear photographs of the outer and inner shipping packaging",
        "A brief written description of the issue",
      ] },
    ] },
    { heading: "4. Refunds", blocks: [
      { p: "All returned merchandise undergoes a quality inspection upon receipt. Once your return is inspected and approved:" },
      { ul: [
        "Refunds will be credited strictly to the original payment method used at checkout.",
        "Depending on your bank or payment provider, funds typically reflect within 7 to 14 business days.",
      ] },
      { p: <>{b("Please note:")} Original shipping and handling fees are non-refundable unless the return is the result of an error by LuvanaParis or a verified product defect.</> },
    ] },
    { heading: "5. Exchanges", blocks: [
      { p: "Product exchanges are offered exclusively for items that arrive damaged or defective, and are subject to current inventory availability. If a direct replacement is unavailable, a full refund will be issued." },
    ] },
    { heading: "6. Return Shipping Costs", blocks: [
      { ul: [
        <>{b("Company Error or Defective Items:")} LuvanaParis will arrange collection or reimburse standard return shipping costs for verified defective, damaged, or incorrect orders.</>,
        <>{b("All Other Eligible Returns:")} Customers are responsible for all return shipping charges and ensuring the parcel is securely packaged.</>,
      ] },
    ] },
    { heading: "7. Customer Support & Return Authorization", blocks: [
      { p: "All returns require prior authorization. Please contact our Customer Support team to initiate a return request before dispatching any merchandise, as unauthorized returns cannot be accepted or processed." },
    ] },
  ],
  footer:
    "LuvanaParis — A brand operated by Marriott United Company. We reserve the right to update or amend this policy at any time without prior notice.",
};

const AR: Policy = {
  title: "سياسة الاسترجاع والاسترداد",
  intro:
    "في لوفانا باريس (LuvanaParis)، التي تُديرها شركة ماريوت المتحدة (Marriott United Company)، نفخر بتقديم منتجات تجميل وعناية بالبشرة والشعر ومستحضرات تجميل وعطور أصلية وفاخرة. إذا لم يلبِّ طلبك توقعاتك، يُرجى مراجعة الشروط والإجراءات الموضحة أدناه.",
  sections: [
    { heading: "1. أهلية الاسترجاع", blocks: [
      { p: "للتأهل للاسترجاع، يجب تقديم الطلب خلال 7 أيام تقويمية من تاريخ التسليم، مع استيفاء شرط واحد أو أكثر من الشروط التالية:" },
      { ul: [
        "وصول المنتج تالفاً أثناء الشحن.",
        "استلام منتج غير صحيح.",
        "وجود عيب تصنيع مُثبت في المنتج.",
        "بقاء المنتج غير مفتوح تماماً، وغير مستخدم، ومختوماً في عبوته الأصلية مع جميع البطاقات والأختام الواقية سليمة.",
      ] },
    ] },
    { heading: "2. المنتجات غير القابلة للاسترجاع", blocks: [
      { p: "وفقاً لمعايير الصحة والسلامة والنظافة الصارمة، لا يمكن إرجاع المنتجات التالية بعد فتحها أو فك ختمها أو استخدامها:" },
      { ul: [
        "مستحضرات التجميل والمكياج.",
        "منتجات العناية بالبشرة والعناية الشخصية.",
        "منتجات وعلاجات العناية بالشعر.",
        "العطور ومستحضرات التعطير.",
        "المنتجات الترويجية أو المخفّضة أو منتجات التصفية (ما لم يتم استلامها تالفة أو معيبة).",
      ] },
    ] },
    { heading: "3. الطلبات التالفة أو غير الصحيحة", blocks: [
      { p: "إذا استلمت منتجاً تالفاً أو معيباً أو غير صحيح، يُرجى إبلاغ فريق دعم العملاء لدينا خلال 48 ساعة من التسليم. ولتسريع معالجة طلبك، يُرجى تضمين ما يلي:" },
      { ul: [
        "رقم الطلب الرسمي.",
        "صور واضحة للمنتج أو المنتجات المتأثرة.",
        "صور واضحة للتغليف الخارجي والداخلي للشحنة.",
        "وصف كتابي موجز للمشكلة.",
      ] },
    ] },
    { heading: "4. المبالغ المستردة (الاسترداد المالي)", blocks: [
      { p: "تخضع جميع المنتجات المرتجعة لفحص الجودة عند استلامها. وبمجرد فحص طلب الإرجاع والموافقة عليه:" },
      { ul: [
        "سيتم رد المبلغ حصرياً إلى طريقة الدفع الأصلية المستخدمة عند إتمام الطلب.",
        "اعتماداً على البنك أو مزوّد خدمة الدفع الخاص بك، تظهر الأموال عادةً خلال 7 إلى 14 يوم عمل.",
      ] },
      { p: <>{b("يُرجى ملاحظة:")} رسوم الشحن والمناولة الأصلية غير قابلة للاسترداد، إلا إذا كان سبب الإرجاع ناتجاً عن خطأ من LuvanaParis أو وجود عيب مُثبت في المنتج.</> },
    ] },
    { heading: "5. الاستبدال", blocks: [
      { p: "يُقدَّم استبدال المنتجات حصرياً للمنتجات التي تصل تالفة أو معيبة، ويخضع ذلك لتوفّر المخزون الحالي. وفي حال عدم توفّر بديل مباشر، سيتم إصدار استرداد مالي كامل." },
    ] },
    { heading: "6. تكاليف شحن الإرجاع", blocks: [
      { ul: [
        <>{b("خطأ من الشركة أو منتجات معيبة:")} ستقوم LuvanaParis بترتيب استلام المنتج أو تعويض تكاليف الشحن القياسية للإرجاع للطلبات المعيبة أو التالفة أو غير الصحيحة والمُثبتة.</>,
        <>{b("جميع حالات الإرجاع المؤهلة الأخرى:")} يتحمّل العميل مسؤولية جميع رسوم شحن الإرجاع والتأكد من تغليف الطرد بشكل آمن.</>,
      ] },
    ] },
    { heading: "7. دعم العملاء وتفويض الإرجاع", blocks: [
      { p: "تتطلب جميع عمليات الإرجاع تفويضاً مسبقاً. يُرجى التواصل مع فريق دعم العملاء لدينا لبدء طلب الإرجاع قبل شحن أي منتج، حيث لا يمكن قبول أو معالجة المرتجعات غير المصرّح بها." },
    ] },
  ],
  footer:
    "LuvanaParis — علامة تجارية تُديرها شركة ماريوت المتحدة (Marriott United Company). نحتفظ بالحق في تحديث هذه السياسة أو تعديلها في أي وقت دون إشعار مسبق.",
};

export default function LegalReturns() {
  const { isRTL } = useLanguage();
  const d = isRTL ? AR : EN;

  // dir on the wrapper flips text-start, list padding (ps-*) and the callout's
  // border-s accent: left edge in English, right edge in Arabic.
  return (
    <div
      dir={isRTL ? "rtl" : "ltr"}
      lang={isRTL ? "ar" : "en"}
      className="bg-cream text-ink pt-[calc(var(--navbar-h)_+_2.5rem)] sm:pt-[calc(var(--navbar-h)_+_4rem)] pb-16 sm:pb-24"
    >
      <article className="mx-auto max-w-3xl px-5 sm:px-8 text-start">
        <header className="text-center">
          <h1 className="font-serif font-semibold text-3xl sm:text-4xl lg:text-5xl leading-tight text-balance">
            {d.title}
          </h1>
          <span aria-hidden className="mx-auto mt-5 block h-px w-16 bg-gold" />
        </header>

        <p className="mt-10 sm:mt-12 rounded-e-xl border-s-4 border-gold bg-champagne px-5 py-5 sm:px-7 sm:py-6 text-[15px] sm:text-base leading-[1.9] text-ink-soft">
          {d.intro}
        </p>

        <div className="mt-10 sm:mt-14 border-y border-line divide-y divide-line">
          {d.sections.map((s) => (
            <section key={s.heading} className="py-8 sm:py-10">
              <h2 className="font-serif font-semibold text-xl sm:text-2xl text-ink mb-4">{s.heading}</h2>
              <div className="space-y-3 text-[15px] sm:text-base leading-[1.85] text-ink-soft">
                <LegalBlocks blocks={s.blocks} />
              </div>
            </section>
          ))}
        </div>

        <p className="mt-10 text-center text-sm leading-relaxed text-muted">{d.footer}</p>
      </article>
    </div>
  );
}
