"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import { Section } from "./Section";
import { SectionHeading } from "./SectionHeading";
import { CTABanner } from "./CTABanner";
import { DIAGNOSIS_PATH } from "./DiagnosisCTA";
import { OutlineLink } from "./OutlineLink";

interface Reason {
  title: ReactNode;
  imageAlt: string;
  description: ReactNode;
  image?: string;
  placeholder?: boolean;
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
      imageAlt: "練習の日は45分、オフの日は90分、試合と遠征の日は15分にした1週間の計画の例",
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
      imageAlt: "5教科すべて3をとると、スポーツ推薦・推薦入試・一般入試のどれも選べることを示す図",
      description: (
        <>
          スポーツ推薦でも、<wbr />一般受験でも、<wbr />指定校推薦でも、<wbr />
          内申点「オール3」が<wbr />進路を<wbr />選ぶときの<wbr />土台に<wbr />なります。<wbr />
          Nobilvaは<wbr />国数英理社の<wbr />5教科<wbr />すべてで<wbr />最低ラインを<wbr />守る<wbr />戦略を<wbr />立てます。
        </>
      ),
      image: "/images/nobilva/why/02-all3.png",
    },
    {
      title: (
        <>
          疲れた日用の<wbr />メニューが<wbr />あるから
          <br />
          練習の<wbr />あとも<wbr />「最低限」が<wbr />守れる
        </>
      ),
      imageAlt: "ふだんの日は約60分、疲れた日は15分のメニューにする例",
      description: (
        <>
          「今日は疲れたから無理」という日の<wbr />ために、<wbr />
          15分で<wbr />できる<wbr />メニューを<wbr />計画に<wbr />入れておきます。<wbr />
          ベーシックプランでは<wbr />毎日<wbr />メンターに<wbr />報告するので、<wbr />
          サボりたい日も<wbr />最低限だけは<wbr />守ることが<wbr />できます。
        </>
      ),
      image: "/images/nobilva/why/03-tired-day.png",
    },
    {
      title: (
        <>
          全教科<wbr />込みの<wbr />金額だから
          <br />
          圧倒的に<wbr />お得
        </>
      ),
      imageAlt: "Nobilvaは月18,000円から（税抜）、一般的な学習塾は月3〜5万円であることを比べた図",
      description: (
        <>
          一見<wbr />安く見える<wbr />塾や<wbr />学習サービスも、<wbr />5教科を<wbr />カバーしようと<wbr />すると<wbr />月3〜5万円、<wbr />個別指導なら<wbr />6万円超えも。<wbr />
          Nobilvaの<wbr />ベーシックプランなら、<wbr />2万円台で<wbr />週1面談での<wbr />日割り計画と<wbr />毎日の<wbr />進捗確認が<wbr />すべて<wbr />含まれています。
        </>
      ),
      image: "/images/nobilva/why/04-cost.png",
    },
  ];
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
            {/* 左: 画像 */}
            <div className="w-full md:w-[38%] shrink-0">
              {reason.placeholder ? (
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
