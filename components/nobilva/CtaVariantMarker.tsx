"use client";

import { useEffect } from "react";
import { getActiveCtaVariant, getCtaVariant } from "@/lib/cta-experiments";

/**
 * 記事の静的な HTML に入っている比較の文面（LINE カードの見出し）に、開いた日付のパターンを反映する。
 * 見た目の切り替えは <html data-cta-line-heading> と CSS が行うので、ここでは
 * - 見せていないほうの文面に aria-hidden を付ける（読み上げで両方が読まれないように）
 * - 比較の期間中は、対象のボタンに data-cta-variant="line-heading:<A|B>" を付ける（NobilvaTracker が GA4 に送る）
 */
export function CtaVariantMarker() {
  useEffect(() => {
    const shown = getCtaVariant("line-heading");
    document.querySelectorAll<HTMLElement>('[data-ab-key="line-heading"]').forEach((el) => {
      if (el.dataset.abVariant === shown) el.removeAttribute("aria-hidden");
      else el.setAttribute("aria-hidden", "true");
    });
    const active = getActiveCtaVariant("line-heading");
    document.querySelectorAll<HTMLElement>('[data-ab-button="line-heading"]').forEach((el) => {
      if (active) el.setAttribute("data-cta-variant", `line-heading:${active}`);
      else el.removeAttribute("data-cta-variant");
    });
  }, []);
  return null;
}
