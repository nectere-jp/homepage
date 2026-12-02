"use client";

import { useEffect, useState } from "react";
import { StickyCta, type StickyCtaProps } from "./StickyCta";
import { getActiveCtaVariant, getCtaVariant } from "@/lib/cta-experiments";

type Content = Pick<StickyCtaProps, "text" | "buttonLabel" | "href" | "trackCta" | "kind" | "cover">;

/**
 * 記事に出す固定 CTA。LINE（パターン A）と面談（パターン B）のどちらを出すかは、
 * lib/cta-experiments.ts の項目 sticky の設定から、ページを開いた日付でブラウザ側で決める
 */
export function ArticleStickyCta({ line, consult }: { line: Content; consult: Content }) {
  const [variant, setVariant] = useState<{ shown: "A" | "B"; active: "A" | "B" | null } | null>(null);
  useEffect(() => {
    setVariant({ shown: getCtaVariant("sticky"), active: getActiveCtaVariant("sticky") });
  }, []);
  if (!variant) return null;
  const content = variant.shown === "A" ? line : consult;
  return (
    <StickyCta
      {...content}
      // 比較の期間中だけ data-cta-variant を付ける（期間後は after のパターンを出し続けるだけ）
      ctaVariant={variant.active ? `sticky:${variant.active}` : undefined}
      triggerSelector="article .prose h2"
    />
  );
}
