"use client";

import { useEffect, useState } from "react";
import { isEnrollmentFeeCampaignActive, nobilvaPricing } from "@/lib/nobilva-pricing";

/**
 * 入会金半額キャンペーンの告知（料金セクション用）。
 * 金額・期限は lib/nobilva-pricing.ts を参照する。期限を過ぎると表示しない。
 * チーム向けの料金表示（チームからの紹介は対象外）では呼び出さないこと。
 */
export function EnrollmentFeeCampaign() {
  // 静的に出力した HTML と一致させるため初期値は true。期限切れは表示後に判定して消す
  const [active, setActive] = useState(true);
  useEffect(() => {
    setActive(isEnrollmentFeeCampaignActive(new Date()));
  }, []);
  if (!active) return null;

  const normal = nobilvaPricing.enrollmentFee.amountYen;
  const { discountedAmountYen, deadlineLabel, deadlineLabelFull } =
    nobilvaPricing.enrollmentFeeCampaign;

  return (
    <aside
      aria-labelledby="enrollment-fee-campaign-heading"
      className="relative bg-nobilva-light mt-10 md:mt-14 px-6 pt-14 pb-6 md:px-10 md:pt-16 md:pb-8"
    >
      <p className="absolute top-0 left-0 bg-nobilva-main text-black text-sm md:text-base font-black tracking-tight px-4 py-1.5 md:px-6 md:py-2">
        {deadlineLabel}まで
      </p>

      <div className="flex flex-col md:flex-row md:flex-wrap md:items-end md:justify-between gap-6 md:gap-x-10">
        <h3
          id="enrollment-fee-campaign-heading"
          className="font-black text-gray-900 tracking-tight"
        >
          <span className="block text-base md:text-xl leading-none">
            面談のお申し込みで
          </span>
          <span className="block whitespace-nowrap text-4xl md:text-5xl xl:text-6xl leading-none mt-3 md:mt-4">
            入会金が
            <span className="inline-block bg-white text-nobilva-accent px-2 md:px-3 pt-0.5 pb-1.5 md:pt-1 md:pb-2.5 ml-1">
              半額
            </span>
          </span>
        </h3>

        <p className="flex items-baseline flex-wrap gap-x-2 md:gap-x-3 tabular-nums shrink-0">
          <span className="text-xs md:text-sm font-bold text-gray-500">通常</span>
          <span className="text-xl md:text-2xl font-bold text-gray-400 line-through decoration-nobilva-accent decoration-2">
            {normal.toLocaleString()}円
          </span>
          <span className="sr-only">のところ</span>
          <span>
            <span className="text-5xl md:text-6xl xl:text-7xl font-black text-nobilva-accent leading-none">
              {discountedAmountYen.toLocaleString()}
            </span>
            <span className="text-lg md:text-xl font-bold text-nobilva-accent ml-0.5">円</span>
            <span className="text-xs md:text-sm font-normal text-gray-500">（税込）</span>
          </span>
        </p>
      </div>

      <dl className="border-t border-gray-900/10 mt-6 md:mt-8 pt-4 md:pt-5 grid grid-cols-[4em_1fr] gap-x-3 gap-y-1.5 text-xs md:text-sm leading-relaxed text-gray-700">
        <dt className="font-bold text-gray-900">対象</dt>
        <dd>{deadlineLabelFull}までに面談をお申し込みいただいた方</dd>
        <dt className="font-bold text-gray-900">対象外</dt>
        <dd>紹介サービスからお申し込みの方、チームからのご紹介でお申し込みの方</dd>
      </dl>
    </aside>
  );
}
