/**
 * CTA の文面を 1 週ごとに切り替えて比べる設定。
 *
 * - パターンは期間の開始日（日本時間の 0:00）から 7 日ごとに A → B → A → B の順で切り替える
 * - どのパターンを出すかは、ページを開いた時点の日付からブラウザ側で決める（記事は静的に作られるので、ビルド時には決めない）
 * - 期間が終わったら `after` のパターンを出し続ける。期間の前は A（今までの文面）
 * - 計測: 比較の対象のボタンに `data-cta-variant="<項目>:<パターン>"` を付け、GA4 には cta_variant として送る。
 *   サイト独自の計測（section の計測 ID）は変えず、どの週にどのパターンを出したかは、この設定の日付で突き合わせる
 *   （管理画面の「CTAの比較」が同じ関数で週を割り出す）
 */

export type CtaVariant = 'A' | 'B';

export interface CtaExperiment {
  /** 項目のキー。data-cta-variant の前半と、<html data-cta-<key>> の名前に使う */
  key: string;
  /** 管理画面に出す名前 */
  label: string;
  /** 開始日（日本時間）。YYYY-MM-DD */
  start: string;
  /** 期間の週数 */
  weeks: number;
  /** 期間が終わったあとに出し続けるパターン */
  after: CtaVariant;
  /** パターンの説明（管理画面用） */
  variants: Record<CtaVariant, string>;
}

export const CTA_EXPERIMENTS = [
  {
    key: 'sticky',
    label: '固定CTAの中身',
    start: '2026-12-02',
    weeks: 4,
    after: 'A',
    variants: { A: 'LINE', B: '面談' },
  },
  {
    key: 'line-heading',
    label: 'LINEカードの見出し',
    start: '2026-12-30',
    weeks: 4,
    after: 'A',
    variants: { A: '受け取るもの型', B: '悩み型' },
  },
] as const satisfies readonly CtaExperiment[];

export type CtaExperimentKey = (typeof CTA_EXPERIMENTS)[number]['key'];

const DAY_MS = 24 * 60 * 60 * 1000;
const WEEK_MS = 7 * DAY_MS;
const JST_OFFSET_MS = 9 * 60 * 60 * 1000;

/** 日本時間の YYYY-MM-DD 0:00 を UTC のミリ秒にする */
export function jstMidnight(ymd: string): number {
  const [y, m, d] = ymd.split('-').map(Number);
  return Date.UTC(y, m - 1, d) - JST_OFFSET_MS;
}

export function getCtaExperiment(key: CtaExperimentKey): CtaExperiment {
  const exp = CTA_EXPERIMENTS.find((e) => e.key === key);
  if (!exp) throw new Error(`unknown CTA experiment: ${key}`);
  return exp;
}

/** 期間中なら何週目か（0 始まり）。期間の前は -1、後は weeks 以上 */
function weekIndexAt(exp: CtaExperiment, at: number): number {
  const start = jstMidnight(exp.start);
  if (at < start) return -1;
  return Math.floor((at - start) / WEEK_MS);
}

/** その時点で出すパターン（期間の前は A、期間の後は after） */
export function getCtaVariant(key: CtaExperimentKey, at: number = Date.now()): CtaVariant {
  const exp = getCtaExperiment(key);
  const i = weekIndexAt(exp, at);
  if (i < 0) return 'A';
  if (i >= exp.weeks) return exp.after;
  return i % 2 === 0 ? 'A' : 'B';
}

/** その時点が比較の期間中ならパターン、期間外なら null（管理画面の集計用） */
export function getCtaVariantInPeriod(exp: CtaExperiment, at: number): CtaVariant | null {
  const i = weekIndexAt(exp, at);
  if (i < 0 || i >= exp.weeks) return null;
  return i % 2 === 0 ? 'A' : 'B';
}

/** 各週の期間とパターンの一覧（管理画面の表の下に出す） */
export function getCtaSchedule(exp: CtaExperiment): { week: number; from: number; to: number; variant: CtaVariant }[] {
  const start = jstMidnight(exp.start);
  return Array.from({ length: exp.weeks }, (_, i) => ({
    week: i + 1,
    from: start + i * WEEK_MS,
    to: start + (i + 1) * WEEK_MS,
    variant: (i % 2 === 0 ? 'A' : 'B') as CtaVariant,
  }));
}

/** 比較の期間中ならそのパターン、期間外なら null（ボタンの data-cta-variant は期間中だけ付ける） */
export function getActiveCtaVariant(key: CtaExperimentKey, at: number = Date.now()): CtaVariant | null {
  return getCtaVariantInPeriod(getCtaExperiment(key), at);
}

/**
 * <head> で最初に動かすスクリプト。ページを開いた時点の日付から各項目のパターンを決め、
 * <html data-cta-<項目>="A|B"> を付ける（CSS で片方の文面だけを見せるので、B の週でも A がちらつかない）。
 * 期間中は data-cta-<項目>-active="1" も付ける
 */
export function ctaExperimentBootScript(): string {
  const items = CTA_EXPERIMENTS.map((e) => ({ k: e.key, s: jstMidnight(e.start), w: e.weeks, a: e.after }));
  return `(function(){try{var E=${JSON.stringify(items)},n=Date.now(),W=${WEEK_MS},d=document.documentElement;E.forEach(function(e){var i=Math.floor((n-e.s)/W),v=i<0?'A':i>=e.w?e.a:(i%2?'B':'A');d.setAttribute('data-cta-'+e.k,v);if(i>=0&&i<e.w)d.setAttribute('data-cta-'+e.k+'-active','1');});}catch(_){}})();`;
}
