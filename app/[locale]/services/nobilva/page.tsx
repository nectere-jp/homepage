/**
 * Nobilva メインLP
 *
 * 野球をがんばる中高生のための学習管理サービス「Nobilva」のランディングページ
 * 14セクション構成、日本語ハードコード（多言語非対応）
 */

import dynamic from "next/dynamic";
import { HeroSection } from "@/components/nobilva/HeroSection";
import { CTABanner } from "@/components/nobilva/CTABanner";
import { EmpathySection } from "@/components/nobilva/EmpathySection";
import { FixedDiagnosisCTA } from "@/components/nobilva/FixedDiagnosisCTA";
import { StickyCta } from "@/components/nobilva/StickyCta";
import { SolutionIntroSection } from "@/components/nobilva/SolutionIntroSection";
import { WhyNobilvaSection } from "@/components/nobilva/WhyNobilvaSection";
import { getAlternatesLanguages, getCanonicalUrl } from "@/lib/seo";
import { getAllPosts } from "@/lib/blog";
import { NOBILVA_DEFINITION, NECTERE_ORG_REF, nobilvaOpenGraph } from "@/lib/nobilva";
import type { Metadata } from "next";

// 非クリティカルなセクションを動的インポート
const ConcernsSection = dynamic(
  () =>
    import("@/components/nobilva/ConcernsSection").then((mod) => ({
      default: mod.ConcernsSection,
    })),
  { ssr: true, loading: () => null },
);

const DayFlowSection = dynamic(
  () =>
    import("@/components/nobilva/DayFlowSection").then((mod) => ({
      default: mod.DayFlowSection,
    })),
  { ssr: true, loading: () => null },
);

const TestimonialsSection = dynamic(
  () =>
    import("@/components/nobilva/TestimonialsSection").then((mod) => ({
      default: mod.TestimonialsSection,
    })),
  { ssr: true, loading: () => null },
);

const ComparisonSection = dynamic(
  () =>
    import("@/components/nobilva/ComparisonSection").then((mod) => ({
      default: mod.ComparisonSection,
    })),
  { ssr: true, loading: () => null },
);

const PricingSection = dynamic(
  () =>
    import("@/components/nobilva/PricingSection").then((mod) => ({
      default: mod.PricingSection,
    })),
  { ssr: true, loading: () => null },
);

const FAQExcerptSection = dynamic(
  () =>
    import("@/components/nobilva/FAQExcerptSection").then((mod) => ({
      default: mod.FAQExcerptSection,
    })),
  { ssr: true, loading: () => null },
);

const FinalCTASection = dynamic(
  () =>
    import("@/components/nobilva/FinalCTASection").then((mod) => ({
      default: mod.FinalCTASection,
    })),
  { ssr: true, loading: () => null },
);

const ArticlesSection = dynamic(
  () =>
    import("@/components/nobilva/ArticlesSection").then((mod) => ({
      default: mod.ArticlesSection,
    })),
  { ssr: true, loading: () => null },
);

export async function generateMetadata(): Promise<Metadata> {
  const title =
    "Nobilva（ノビルバ）｜野球をがんばる中高生のための学習管理サービス｜Nectere";
  const description =
    "練習で時間がない、遠征で授業を欠席する、疲れて勉強に手がつかない。野球をがんばる中高生の学習を、日割りの学習計画と週1回のオンライン面談で管理し、ベーシックプランでは毎日のチャットで進捗も確認します。月18,000円（税抜）〜、30日全額返金保証。";
  return {
    title,
    description,
    alternates: {
      canonical: getCanonicalUrl("/services/nobilva"),
      languages: getAlternatesLanguages("/services/nobilva"),
    },
    ...nobilvaOpenGraph({
      title,
      description,
      url: getCanonicalUrl("/services/nobilva"),
    }),
  };
}

export default async function NobilvaPage(props: {
  params: Promise<{ locale: string }>;
}) {
  const params = await props.params;
  const { locale } = params;

  const allPosts = await getAllPosts(locale);
  const nobilvaArticles = allPosts.filter(
    (p) => p.relatedBusiness && p.relatedBusiness.includes("nobilva"),
  );

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Nobilva",
    alternateName: "ノビルバ",
    description: NOBILVA_DEFINITION,
    provider: NECTERE_ORG_REF,
    serviceType: "学習管理サービス",
    areaServed: { "@type": "Country", name: "JP" },
    audience: {
      "@type": "EducationalAudience",
      educationalRole: "student",
      audienceType: "中学生・高校生とその保護者",
    },
    offers: [
      {
        "@type": "Offer",
        name: "エッセンシャルプラン",
        description: "週1回オンライン面談で1週間分の学習計画を立てるプラン。税抜価格、別途システム管理費1,000円。",
        price: "18000",
        priceCurrency: "JPY",
        priceSpecification: {
          "@type": "UnitPriceSpecification",
          price: "18000",
          priceCurrency: "JPY",
          valueAddedTaxIncluded: false,
          unitText: "月額",
        },
        eligibleDuration: { "@type": "QuantitativeValue", value: 1, unitCode: "MON" },
      },
      {
        "@type": "Offer",
        name: "ベーシックプラン",
        description: "週1回オンライン面談に加えて、毎日のチャットで実行まで伴走するプラン。税抜価格、別途システム管理費1,000円。",
        price: "26000",
        priceCurrency: "JPY",
        priceSpecification: {
          "@type": "UnitPriceSpecification",
          price: "26000",
          priceCurrency: "JPY",
          valueAddedTaxIncluded: false,
          unitText: "月額",
        },
        eligibleDuration: { "@type": "QuantitativeValue", value: 1, unitCode: "MON" },
      },
    ],
  };

  return (
    <div className="bg-white min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* 1. ヒーロー */}
      <div data-track-section="hero">
        <HeroSection />
      </div>

      {/* CTA バナー（Hero直下） */}
      <div id="nobilva-hero-cta" className="max-w-6xl mx-auto px-4 sm:px-6 md:px-10">
        {/* ヒーロー直下と最後の組は面談と LINE を残し、フォームは白枠のボタン。途中の組（why・voices）は面談のボタンだけ */}
        <CTABanner trackId="hero-banner" formAsSecondaryButton compactLineOnMobile />
      </div>

      {/* 固定CTA（デスクトップ右下） */}
      <FixedDiagnosisCTA />

      {/* 固定CTA（スマホ画面下の帯）。ヒーロー直下の CTA の組が画面の上に抜けてから出す。PC は上の FixedDiagnosisCTA */}
      <StickyCta
        mobileOnly
        kind="consult"
        text="無料の学習面談（30分・オンライン）"
        buttonLabel="予約する"
        href="/ja/services/nobilva/diagnosis"
        trackCta="lp_sticky_consult"
        triggerSelector="#nobilva-hero-cta"
      />

      {/* 2. オール3死守 */}
      <div data-track-section="empathy">
        <EmpathySection />
      </div>

      {/* 3. 6つの悩み */}
      <div data-track-section="concerns">
        <ConcernsSection />
      </div>

      {/* お悩み → Nobilvaにお任せ */}
      <div data-track-section="solution-intro">
        <SolutionIntroSection />
      </div>

      {/* Nobilvaが選ばれる理由 */}
      <div data-track-section="why-nobilva">
        <WhyNobilvaSection hideLine />
      </div>

{/* 5. ある選手の1日 */}
      <div data-track-section="day-flow">
        <DayFlowSection />
      </div>

      {/* 利用者様の声 */}
      <div data-track-section="testimonials">
        <TestimonialsSection hideLine />
      </div>

{/* 8. 料金プラン */}
      <div data-track-section="pricing">
        <PricingSection />
      </div>

      {/* 比較表 */}
      <div data-track-section="comparison">
        <ComparisonSection />
      </div>

      {/* よくある質問 */}
      <div data-track-section="faq">
        <FAQExcerptSection />
      </div>

      {/* お役立ち情報（Nobilva 関連ブログ） */}
      <div data-track-section="articles">
        <ArticlesSection articles={nobilvaArticles} />
      </div>

      {/* 最終CTA */}
      <div data-track-section="final-cta">
        <FinalCTASection formAsSecondaryButton />
      </div>
    </div>
  );
}
