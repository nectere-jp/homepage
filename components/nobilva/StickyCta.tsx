"use client";

import { useEffect, useRef, useState } from "react";

/**
 * 画面に固定する CTA。記事とサービスページで同じ部品を使い、中身は props で受け取る。
 *
 * - スマホ（lg 未満）: 画面下の帯（高さ 64px 前後 + iPhone の下のバーの分）。帯が出ている間は body の下に同じ高さの余白を足す
 * - PC（lg 以上）: 右下に幅 300px 前後のカード（mobileOnly のときは出さない）
 * - 出すのは triggerSelector の要素が画面の上に抜けてから。ページ内の CTA カード（.cta-block と [data-sticky-hide]）が
 *   画面に 3 割以上入っている間と、フッターが見えている間は隠す
 * - ×で閉じたら、そのタブを閉じるまで（sessionStorage）出さない
 * - 計測はボタンの data-track-cta を NobilvaTracker が拾う（帯そのものには付けない）
 */

export interface StickyCtaProps {
  /** 2 行までの文 */
  text: string;
  buttonLabel: string;
  href: string;
  /** ボタンの data-track-cta */
  trackCta: string;
  /** 比較の対象のときの data-cta-variant（例: sticky:B） */
  ctaVariant?: string;
  /** LINE は LINE の緑、面談は Nobilva のオレンジ */
  kind: "line" | "consult";
  /** 表紙のサムネ（ない場合は出さない） */
  cover?: { src: string; alt: string };
  /** この要素が画面の上に抜けたら出す */
  triggerSelector: string;
  /** スマホだけに出す（PC には別の固定ボタンがあるページ） */
  mobileOnly?: boolean;
}

const STORAGE_KEY = "nobilva-sticky-cta-closed";
/** sessionStorage が使えない環境では、閉じた状態をここで持つ */
let closedFallback = false;

function readClosed(): boolean {
  try {
    return window.sessionStorage.getItem(STORAGE_KEY) === "1" || closedFallback;
  } catch {
    return closedFallback;
  }
}

function writeClosed() {
  closedFallback = true;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, "1");
  } catch {
    /* 使えない環境は変数だけで持つ */
  }
}

const HIDE_SELECTOR = ".cta-block, [data-sticky-hide]";
const LG_QUERY = "(min-width: 1024px)";

function LineIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63h2.386c.349 0 .63.285.63.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63.346 0 .628.285.628.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.282.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314" />
    </svg>
  );
}

function CalendarIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 10h18M8 14h3" />
    </svg>
  );
}

export function StickyCta({
  text,
  buttonLabel,
  href,
  trackCta,
  ctaVariant,
  kind,
  cover,
  triggerSelector,
  mobileOnly = false,
}: StickyCtaProps) {
  const [closed, setClosed] = useState(true);
  const [passed, setPassed] = useState(false);
  const [cardVisible, setCardVisible] = useState(false);
  const [footerVisible, setFooterVisible] = useState(false);
  const [isLg, setIsLg] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);

  // 閉じた状態とブレークポイント
  useEffect(() => {
    setClosed(readClosed());
    const mq = window.matchMedia(LG_QUERY);
    const onChange = () => setIsLg(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // きっかけの要素が画面の上に抜けたか
  useEffect(() => {
    let ticking = false;
    const check = () => {
      ticking = false;
      const el = document.querySelector(triggerSelector);
      if (!el) return setPassed(false);
      setPassed(el.getBoundingClientRect().bottom < 0);
    };
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [triggerSelector]);

  // ページ内の CTA カードが画面に 3 割以上入っている間は隠す。
  // 背の高いカードは自分の 3 割が入る前に画面を大きく占めるので、画面の高さの 3 割を占めたときも隠す
  useEffect(() => {
    const targets = Array.from(document.querySelectorAll(HIDE_SELECTOR));
    if (targets.length === 0) return;
    const showing = new Set<Element>();
    const thresholds = Array.from({ length: 21 }, (_, i) => i / 20);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const h = e.intersectionRect.height;
          const ratioOfCard = e.boundingClientRect.height > 0 ? h / e.boundingClientRect.height : 0;
          const ratioOfView = h / window.innerHeight;
          if (e.isIntersecting && (ratioOfCard >= 0.3 || ratioOfView >= 0.3)) showing.add(e.target);
          else showing.delete(e.target);
        }
        setCardVisible(showing.size > 0);
      },
      { threshold: thresholds },
    );
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, []);

  // フッターが見えている間は隠す
  useEffect(() => {
    const footer = document.querySelector("footer");
    if (!footer) return;
    const io = new IntersectionObserver((entries) => {
      setFooterVisible(entries.some((e) => e.isIntersecting));
    });
    io.observe(footer);
    return () => io.disconnect();
  }, []);

  const active = !closed && passed && !(mobileOnly && isLg);
  const shown = active && !cardVisible && !footerVisible;

  // スマホで帯が出ている間は、本文の最後が帯に隠れないよう body の下に同じ高さの余白を入れる
  useEffect(() => {
    if (isLg || !active) return;
    const bar = barRef.current;
    const h = bar ? bar.getBoundingClientRect().height : 64;
    const prev = document.body.style.paddingBottom;
    document.body.style.paddingBottom = `${Math.ceil(h)}px`;
    return () => {
      document.body.style.paddingBottom = prev;
    };
  }, [active, isLg]);

  const onClose = () => {
    writeClosed();
    setClosed(true);
  };

  const isLine = kind === "line";
  const buttonClass = isLine
    ? "bg-[#06C755] hover:bg-[#05b34c] text-white"
    : "bg-[#ee741a] hover:bg-[#d9650f] text-white";
  const external = /^https?:\/\//.test(href);

  const button = (extra: string) => (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      data-track-cta={trackCta}
      {...(ctaVariant ? { "data-cta-variant": ctaVariant } : {})}
      tabIndex={shown ? 0 : -1}
      className={`inline-flex items-center justify-center gap-1.5 font-black whitespace-nowrap transition-colors ${buttonClass} ${extra}`}
    >
      {isLine && <LineIcon className="h-[18px] w-[18px] shrink-0" />}
      {buttonLabel}
    </a>
  );

  const closeButton = (pos: string) => (
    <button
      type="button"
      onClick={onClose}
      aria-label="閉じる"
      tabIndex={shown ? 0 : -1}
      className={`absolute flex h-8 w-8 items-center justify-center text-[#2D2D2D]/70 hover:text-[#2D2D2D] ${pos}`}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" aria-hidden="true" className="h-4 w-4">
        <path d="M6 6l12 12M18 6L6 18" />
      </svg>
    </button>
  );

  // 出し入れは下から上がる短いアニメーション。PC のカードは下に 20px 浮いているので、その分も下げて画面の外に出す
  const motion = (hiddenShift: string) =>
    `transition-[transform,opacity] duration-300 ease-out ${
      shown ? "translate-y-0 opacity-100" : `pointer-events-none ${hiddenShift} opacity-0`
    }`;

  return (
    <>
      {/* スマホ: 画面下の帯 */}
      <div
        ref={barRef}
        aria-hidden={!shown}
        className={`fixed inset-x-0 bottom-0 z-40 bg-white shadow-[0_-2px_12px_rgba(0,0,0,0.12)] lg:hidden ${motion("translate-y-full")}`}
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        {closeButton("-top-4 right-1.5 rounded-full bg-white shadow-[0_-1px_6px_rgba(0,0,0,0.12)]")}
        <div className="flex h-16 items-center gap-2.5 px-3">
          {cover && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={cover.src}
              alt={cover.alt}
              width={40}
              height={40}
              className="h-10 w-10 shrink-0 border border-gray-200 bg-[#f6ce4a] object-cover object-left-top"
            />
          )}
          <p className="m-0 line-clamp-2 min-w-0 flex-1 text-[13px] font-bold leading-snug text-[#2D2D2D]" style={{ wordBreak: "keep-all", overflowWrap: "anywhere" }}>
            {text}
          </p>
          {button("shrink-0 rounded-full px-3.5 py-2.5 text-[13px]")}
        </div>
      </div>

      {/* PC: 右下のカード */}
      {!mobileOnly && (
        <div
          aria-hidden={!shown}
          className={`fixed bottom-5 right-5 z-40 hidden w-[300px] border border-gray-200 bg-white p-4 shadow-[0_8px_28px_rgba(0,0,0,0.16)] lg:block ${motion("translate-y-[calc(100%+24px)]")}`}
        >
          {closeButton("right-1 top-1")}
          <div className="flex items-center gap-3 pr-6">
            {cover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={cover.src}
                alt={cover.alt}
                width={64}
                height={36}
                className="w-16 shrink-0 border border-gray-200 bg-[#f6ce4a]"
              />
            ) : (
              <span className="flex h-11 w-11 shrink-0 items-center justify-center bg-[#f6ce4a] text-[#2D2D2D]">
                {isLine ? <LineIcon className="h-6 w-6" /> : <CalendarIcon className="h-6 w-6" />}
              </span>
            )}
            <p className="m-0 text-sm font-bold leading-snug text-[#2D2D2D]" style={{ wordBreak: "keep-all", overflowWrap: "anywhere" }}>
              {text}
            </p>
          </div>
          {button("mt-3 w-full rounded-full px-4 py-2.5 text-[15px]")}
        </div>
      )}
    </>
  );
}
