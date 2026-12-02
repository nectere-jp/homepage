"use client";

import { useEffect, useState } from "react";
import { adminFetch } from "@/lib/admin-fetch";
import type { CtaExperimentsResponse } from "@/app/api/admin/analytics/cta-experiments/route";
import type { CtaExperimentStats } from "@/lib/analytics/cta-experiment-stats";

/**
 * 「CTAの比較」: lib/cta-experiments.ts の項目ごとに、パターン別の表示回数・クリック数・クリック率と、
 * 各週がどちらのパターンだったかを出す。期間の選択とは関係なく、比較の期間全体を数える
 */

const rate = (clicks: number, views: number) =>
  views > 0 ? `${((clicks / views) * 100).toFixed(2)}%` : "—";

const todayJst = () => new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);

function ExperimentBlock({ exp }: { exp: CtaExperimentStats }) {
  const today = todayJst();
  const end = exp.schedule[exp.schedule.length - 1]?.to ?? exp.start;
  const status = today < exp.start ? "開始前" : today > end ? "終了" : "比較中";
  return (
    <section>
      <div className="mb-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h3 className="text-base font-bold text-[#1A1A1A]">{exp.label}</h3>
        <p className="text-xs text-[#666666]">
          {exp.start} から {exp.weeks} 週・{status}・期間後は {exp.after}（{exp.variants[exp.after]}）
        </p>
      </div>
      <div className="bg-white border border-[#E0E0E0] rounded-lg overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#E0E0E0] text-left text-xs text-[#666666]">
              <th className="px-4 py-2 font-medium">パターン</th>
              <th className="px-4 py-2 font-medium text-right">表示回数</th>
              <th className="px-4 py-2 font-medium text-right">クリック数</th>
              <th className="px-4 py-2 font-medium text-right">クリック率</th>
            </tr>
          </thead>
          <tbody>
            {(["A", "B"] as const).map((v) => (
              <tr key={v} className="border-b border-[#F0F0F0] last:border-0">
                <td className="px-4 py-2 text-[#1A1A1A]">
                  <span className="font-bold">{v}</span>　{exp.variants[v]}
                </td>
                <td className="px-4 py-2 text-right tabular-nums">{exp.stats[v].views}</td>
                <td className="px-4 py-2 text-right tabular-nums">{exp.stats[v].clicks}</td>
                <td className="px-4 py-2 text-right tabular-nums">
                  {rate(exp.stats[v].clicks, exp.stats[v].views)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#666666]">
        {exp.schedule.map((w) => (
          <li key={w.week} className={today >= w.from && today <= w.to ? "font-bold text-[#1A1A1A]" : ""}>
            {w.week}週目 {w.from.slice(5).replace("-", "/")}〜{w.to.slice(5).replace("-", "/")}：{w.variant}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function CtaExperimentsSection() {
  const [data, setData] = useState<CtaExperimentsResponse | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const res = await adminFetch("/api/admin/analytics/cta-experiments");
      if (cancelled) return;
      if (!res.ok) return setFailed(true);
      setData(await res.json());
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-[#1A1A1A]">CTAの比較</h2>
        <p className="mt-1 text-sm leading-relaxed text-[#666666]">
          文面を1週ごとに A・B と切り替えて比べています。どのイベントがどちらのパターンかは、イベントの日時（日本時間）と設定（
          <span className="font-mono">lib/cta-experiments.ts</span>
          ）の期間から決めます。内部の印が付いたアクセスは、右上の絞り込みに関係なく除いています。数は延べ回数です。
        </p>
      </div>
      {failed ? (
        <p className="text-sm text-[#1A1A1A]">比較の集計を読み込めませんでした。</p>
      ) : !data ? (
        <p className="text-sm text-[#666666]">読み込み中…</p>
      ) : (
        data.experiments.map((exp) => <ExperimentBlock key={exp.key} exp={exp} />)
      )}
    </div>
  );
}
