"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { Section } from "./Section";
import { SectionHeading } from "./SectionHeading";
import { NobilvaLogo } from "./Icons";
import { CTABanner } from "./CTABanner";
import { DIAGNOSIS_PATH } from "./DiagnosisCTA";
import { OutlineLink } from "./OutlineLink";
import { BASIC_PRICE } from "./PricingSection";

interface Reason {
  title: ReactNode;
  imageAlt: string;
  description: ReactNode;
  image?: string;
  placeholder?: boolean;
  chart?: boolean;
  link?: { label: string; href: string };
}

function buildReasons(diagnosisHref: string): Reason[] {
  return [
    {
      title: (
        <>
          練習や<wbr />試合の<wbr />予定に<wbr />合わせた
          <br />
          学習<wbr />サポート
        </>
      ),
      imageAlt: "練習や試合の予定に合わせた学習サポート",
      description: (
        <>
          練習スケジュール・<wbr />遠征・<wbr />疲労度を<wbr />考慮した計画を、<wbr />
          毎週<wbr />メンターと<wbr />作成します。<wbr />
          試合や<wbr />遠征の<wbr />前後は<wbr />最小限に、<wbr />オフの日や<wbr />テスト前は<wbr />集中的にと、<wbr />
          部活の<wbr />予定に<wbr />合わせて<wbr />学習量を<wbr />調整します。<wbr />
          たとえば<wbr />野球部なら、<wbr />夏の<wbr />大会前は<wbr />英単語だけに<wbr />絞り、<wbr />
          大会の<wbr />あとに<wbr />5教科の<wbr />遅れを<wbr />取り戻すと<wbr />いった<wbr />組み方を<wbr />します。
        </>
      ),
      image: "/images/nobilva/why/01-week-plan.png",
      link: { label: "無料の学習面談で相談する", href: diagnosisHref },
    },
    {
      title: (
        <>
          どんな進路も<wbr />逃さない
          <br />
          最低限の<wbr />「オール3<wbr />死守」
        </>
      ),
      imageAlt: "どんな進路も逃さない最低限のオール3死守",
      description: (
        <>
          スポーツ推薦でも、<wbr />一般受験でも、<wbr />指定校推薦でも、<wbr />
          内申点「オール3」が<wbr />進路を<wbr />選ぶときの<wbr />土台に<wbr />なります。<wbr />
          Nobilvaは<wbr />国数英理社の<wbr />5教科<wbr />すべてで<wbr />最低ラインを<wbr />守る<wbr />戦略を<wbr />立てます。
        </>
      ),
      image: "/images/nobilva/why/02-baseline.png",
    },
    {
      title: (
        <>
          疲れた日用の<wbr />メニューが<wbr />あるから
          <br />
          練習の<wbr />あとも<wbr />「最低限」が<wbr />守れる
        </>
      ),
      imageAlt: "疲れた日用のメニューがあるから練習のあとも最低限が守れる",
      description: (
        <>
          「今日は疲れたから無理」という日の<wbr />ために、<wbr />
          15分で<wbr />できる<wbr />メニューを<wbr />計画に<wbr />入れておきます。<wbr />
          ベーシックプランでは<wbr />毎日<wbr />メンターに<wbr />報告するので、<wbr />
          サボりたい日も<wbr />最低限だけは<wbr />守ることが<wbr />できます。
        </>
      ),
      image: "/images/nobilva/why/03-tired-day-menu.png",
    },
    {
      title: (
        <>
          全教科<wbr />込みの<wbr />金額だから
          <br />
          圧倒的に<wbr />お得
        </>
      ),
      imageAlt: "全教科込みの金額だから圧倒的にお得",
      description: (
        <>
          一見<wbr />安く見える<wbr />塾や<wbr />学習サービスも、<wbr />5教科を<wbr />カバーしようと<wbr />すると<wbr />月3〜5万円、<wbr />個別指導なら<wbr />6万円超えも。<wbr />
          Nobilvaなら、<wbr />2万円台で<wbr />週1面談での<wbr />日割り計画と<wbr />毎日の<wbr />進捗確認が<wbr />すべて<wbr />含まれています。
        </>
      ),
      chart: true,
    },
  ];
}

/** 保護者向け資料（11/21版）の横棒グラフと同じ並び。max は横幅 100% にあたる金額 */
const COST_MAX = 70000;

function MiniCostChart() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); observer.disconnect(); } },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const pct = (yen: number) => (visible ? `${(yen / COST_MAX) * 100}%` : "0%");
  const bar = "absolute inset-y-0 left-0 transition-all duration-1000 ease-out";

  return (
    <div ref={ref} className="bg-white rounded-lg p-5 aspect-[4/3] flex flex-col justify-center gap-5 md:gap-6">
      {/* 学習塾（5教科）: 3万円までを濃く、5万円までを薄く */}
      <div>
        <p className="text-xs md:text-sm font-bold text-gray-700 mb-1">学習塾（5教科）</p>
        <div className="relative h-7 md:h-8">
          <div className={`${bar} bg-gray-300`} style={{ width: pct(50000) }} />
          <div className={`${bar} bg-gray-500`} style={{ width: pct(30000) }} />
          <span
            className="absolute inset-y-0 flex items-center pl-2 text-xs md:text-sm font-bold text-gray-700 whitespace-nowrap transition-all duration-1000 ease-out"
            style={{ left: pct(50000) }}
          >
            月3〜5万円
          </span>
        </div>
      </div>

      {/* 個別指導（5教科）: 6万円〜（右端を矢印に） */}
      <div>
        <p className="text-xs md:text-sm font-bold text-gray-700 mb-1">個別指導（5教科）</p>
        <div className="relative h-7 md:h-8">
          <div
            className={`${bar} bg-gray-400 flex items-center justify-end pr-4`}
            style={{ width: pct(60000), clipPath: "polygon(0 0, calc(100% - 12px) 0, 100% 50%, calc(100% - 12px) 100%, 0 100%)" }}
          >
            <span className="text-xs md:text-sm font-bold text-white whitespace-nowrap">月6万円〜</span>
          </div>
        </div>
      </div>

      {/* Nobilva: ベーシックプランの月額 */}
      <div>
        <div className="mb-1"><NobilvaLogo height={14} /></div>
        <div className="relative h-7 md:h-8">
          <div className={`${bar} bg-nobilva-accent`} style={{ width: pct(BASIC_PRICE) }} />
          <span
            className="absolute inset-y-0 flex items-center pl-2 text-xs md:text-sm font-bold text-nobilva-accent whitespace-nowrap transition-all duration-1000 ease-out"
            style={{ left: pct(BASIC_PRICE) }}
          >
            月{BASIC_PRICE.toLocaleString()}円 全教科込み
          </span>
        </div>
      </div>

      <p className="text-[10px] md:text-xs text-gray-400 text-right">※Nobilvaはベーシックプランの月額（税抜）</p>
    </div>
  );
}

interface WhyNobilvaSectionProps {
  diagnosisHref?: string;
  onCTAClick?: () => void;
  hideLine?: boolean;
  monitorTeamBadge?: boolean;
}

export function WhyNobilvaSection({
  diagnosisHref,
  onCTAClick,
  hideLine,
  monitorTeamBadge,
}: WhyNobilvaSectionProps = {}) {
  const resolvedHref = diagnosisHref ?? DIAGNOSIS_PATH;
  const reasons = buildReasons(resolvedHref);

  return (
    <Section>
      <SectionHeading center>Nobilvaが選ばれる理由</SectionHeading>

      <div className="space-y-12 md:space-y-16">
        {reasons.map((reason, i) => (
          <div
            key={i}
            className="flex flex-col md:flex-row items-center gap-6 md:gap-10"
          >
            {/* 左: 画像 or チャート */}
            <div className="w-3/4 max-w-[280px] mx-auto md:w-[38%] md:max-w-none md:mx-0 shrink-0">
              {reason.chart ? (
                <MiniCostChart />
              ) : reason.placeholder ? (
                <div className="aspect-[4/3] bg-gray-200 rounded-lg" />
              ) : reason.image ? (
                <div className="relative aspect-[4/3] rounded-lg overflow-hidden">
                  <Image
                    src={reason.image}
                    alt={reason.imageAlt}
                    fill
                    className="object-contain"
                    sizes="(max-width: 768px) 100vw, 38vw"
                  />
                </div>
              ) : null}
            </div>

            {/* 右: テキスト */}
            <div className="w-full md:flex-1 space-y-3">
              <h3 className="text-2xl md:text-3xl lg:text-4xl font-black text-gray-900 leading-snug break-keep">
                {reason.title}
              </h3>
              <p className="text-sm md:text-base text-gray-700 leading-relaxed break-keep">
                {reason.description}
              </p>
              {reason.link && (
                <div className="pt-2">
                  <OutlineLink href={reason.link.href}>
                    {reason.link.label}
                  </OutlineLink>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* CTA バナー */}
      <div className="mt-16 md:mt-20">
        <CTABanner
          trackId="why-banner"
          diagnosisHref={diagnosisHref}
          onCTAClick={onCTAClick}
          hideLine={hideLine}
          monitorTeamBadge={monitorTeamBadge}
        />
      </div>
    </Section>
  );
}
