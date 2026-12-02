"use client";

import { useEffect, useState } from "react";
import { StickyCta, type StickyCtaProps } from "./StickyCta";
import { getCtaVariant } from "@/lib/cta-experiments";

type Content = Pick<StickyCtaProps, "text" | "buttonLabel" | "href" | "trackCta" | "kind" | "cover">;

/**
 * 記事に出す固定 CTA。LINE（パターン A）と面談（パターン B）のどちらを出すかは、
 * lib/cta-experiments.ts の項目 sticky の設定から、ページを開いた日付でブラウザ側で決める
 */
export function ArticleStickyCta({ line, consult }: { line: Content; consult: Content }) {
  const [variant, setVariant] = useState<"A" | "B" | null>(null);
  useEffect(() => {
    setVariant(getCtaVariant("sticky"));
  }, []);
  if (!variant) return null;
  const content = variant === "A" ? line : consult;
  return (
    <StickyCta
      {...content}
      ctaVariant={`sticky:${variant}`}
      triggerSelector="article .prose h2"
    />
  );
}
