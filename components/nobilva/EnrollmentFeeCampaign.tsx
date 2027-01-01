"use client";

import { useEffect, useState } from "react";
import { isEnrollmentFeeCampaignActive, nobilvaPricing } from "@/lib/nobilva-pricing";

/** 料金セクションの告知の id（ヒーローの一言からここへ飛ぶ） */
const CAMPAIGN_ANCHOR_ID = "enrollment-fee-campaign";

/**
 * 入会金半額キャンペーンの期間中か。
 * 静的に出力した HTML と一致させるため初期値は true。期限切れは表示後に判定して消す
 */
function useCampaignActive(): boolean {
  const [active, setActive] = useState(true);
  useEffect(() => {
    setActive(isEnrollmentFeeCampaignActive(new Date()));
  }, []);
  return active;
}

/** 黄色の文字に白のふち（返金保証バナーの「0円」と同じ処理） */
const yellowWithWhiteStroke: React.CSSProperties = {
  textShadow: [
    "-2px -2px 0 #ffffff",
    "0 -2px 0 #ffffff",
    "2px -2px 0 #ffffff",
    "-2px 0 0 #ffffff",
    "2px 0 0 #ffffff",
    "-2px 2px 0 #ffffff",
    "0 2px 0 #ffffff",
    "2px 2px 0 #ffffff",
  ].join(", "),
};

/**
 * 入会金半額キャンペーンの告知（料金セクション用）。
 * 金額・期限は lib/nobilva-pricing.ts を参照する。期限を過ぎると表示しない。
 * チーム向けの料金表示（チームからの紹介は対象外）では呼び出さないこと。
 */
export function EnrollmentFeeCampaign() {
  const active = useCampaignActive();
  if (!active) return null;

  const normal = nobilvaPricing.enrollmentFee.amountYen;
  const { discountedAmountYen, deadlineLabel, deadlineLabelFull } =
    nobilvaPricing.enrollmentFeeCampaign;

  return (
    <aside
      id={CAMPAIGN_ANCHOR_ID}
      aria-labelledby="enrollment-fee-campaign-heading"
      className="relative bg-nobilva-accent text-white font-rounded overflow-hidden mb-10 md:mb-14 scroll-mt-28"
    >
      {/* あしらい（ヒーローと同じ三角形） */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none"
        preserveAspectRatio="none"
        viewBox="0 0 600 300"
        aria-hidden="true"
      >
        <polygon points="0,0 150,0 50,300 0,300" fill="#ffffff" opacity="0.06" />
        <polygon points="260,300 380,120 440,300" fill="#ffffff" opacity="0.05" />
        <polygon points="470,0 600,0 600,170" fill="#ffffff" opacity="0.07" />
      </svg>

      <div className="relative grid grid-cols-1 md:grid-cols-[3fr_2fr]">
        {/* 左: 条件と見出し */}
        <div className="px-6 pt-8 pb-6 md:px-10 md:py-12">
          <p className="inline-block bg-nobilva-main text-black text-sm md:text-base font-black px-3 py-1 md:px-4 md:py-1.5">
            新年スタート応援キャンペーン
          </p>
          <h3 id="enrollment-fee-campaign-heading" className="font-black mt-4 md:mt-5">
            <span className="block text-xl md:text-2xl lg:text-3xl leading-tight">
              <span className="whitespace-nowrap">{deadlineLabel}までの</span>
              <span className="whitespace-nowrap">面談お申し込みで</span>
            </span>
            <span className="block whitespace-nowrap text-5xl sm:text-6xl lg:text-7xl xl:text-8xl leading-none mt-2 md:mt-3">
              入会金
              <span className="text-nobilva-main ml-1 md:ml-2" style={yellowWithWhiteStroke}>
                半額
              </span>
            </span>
          </h3>
        </div>

        {/* 右: 通常の金額 → 半額後の金額 */}
        <div className="px-6 pb-8 md:px-10 md:py-12 md:border-l md:border-white/40 flex flex-col justify-center tabular-nums">
          <p className="text-lg md:text-xl font-bold leading-none">
            通常
            <span className="line-through decoration-2 ml-2">{normal.toLocaleString()}円</span>
            <span className="sr-only">のところ</span>
          </p>
          <p className="flex flex-wrap items-baseline gap-x-1 gap-y-2 font-black leading-none mt-2 md:mt-3">
            <span className="text-6xl md:text-5xl lg:text-6xl xl:text-7xl">
              {discountedAmountYen.toLocaleString()}
            </span>
            <span className="text-xl md:text-2xl">円</span>
            <span className="text-sm md:text-base font-bold">（税込）</span>
          </p>
        </div>
      </div>

      {/* 対象・対象外 */}
      <dl className="relative bg-nobilva-light font-sans px-6 py-4 md:px-10 md:py-5 grid grid-cols-[4em_1fr] gap-x-3 gap-y-1.5 text-xs md:text-sm leading-relaxed text-gray-700">
        <dt className="font-bold text-gray-900">対象</dt>
        <dd>{deadlineLabelFull}までに面談をお申し込みいただいた方</dd>
        <dt className="font-bold text-gray-900">対象外</dt>
        <dd>紹介サービスからお申し込みの方、チームからのご紹介でお申し込みの方</dd>
      </dl>
    </aside>
  );
}

/**
 * ヒーローに出す一言（今なら入会金半額）。押すと料金セクションの告知へ飛ぶ。
 * 期限を過ぎると表示しない。
 */
export function EnrollmentFeeCampaignHeroNote() {
  const active = useCampaignActive();
  if (!active) return null;

  const { deadlineLabel } = nobilvaPricing.enrollmentFeeCampaign;

  return (
    <a
      href={`#${CAMPAIGN_ANCHOR_ID}`}
      data-track-cta="hero-enrollment-fee-campaign"
      className="group flex md:inline-flex flex-col md:flex-row items-stretch mt-5 md:mt-7 text-left"
    >
      <span className="bg-nobilva-accent text-white font-black text-lg md:text-2xl leading-none px-4 py-3 md:px-5 md:py-3.5 whitespace-nowrap">
        今なら入会金半額
      </span>
      <span className="bg-white text-gray-900 font-bold text-xs md:text-sm px-4 py-2.5 md:px-5 flex items-center justify-between gap-2">
        <span>
          <span className="whitespace-nowrap">新年スタート応援｜</span>
          <span className="whitespace-nowrap">{deadlineLabel}までの</span>
          <span className="whitespace-nowrap">面談お申し込みで</span>
        </span>
        <span aria-hidden="true" className="text-nobilva-accent transition-transform group-hover:translate-y-0.5">
          ↓
        </span>
      </span>
    </a>
  );
}
