import type { SessionBuilder } from './session-grouping';
import {
  CTA_EXPERIMENTS,
  getCtaSchedule,
  getCtaVariantInPeriod,
  type CtaExperiment,
  type CtaVariant,
} from '../cta-experiments';

/**
 * 管理画面の「CTAの比較」の集計。
 *
 * サイト独自の計測には、どのパターンを出したかは記録していない（GA4 だけに cta_variant を送っている）。
 * イベントの日時（日本時間）と lib/cta-experiments.ts の期間から、そのイベントがどちらのパターンの週かを決める。
 * 数は延べ回数（cta_view は 1 ページビューにつき CTA ごと 1 回）。
 */

const CLICK_EVENT_TYPES = new Set(['cta_click', 'cta_diagnosis_click', 'cta_line_click', 'cta_kindle_click']);

export interface VariantStat {
  views: number;
  clicks: number;
}

export interface CtaExperimentStats {
  key: string;
  label: string;
  start: string;
  weeks: number;
  after: CtaVariant;
  variants: Record<CtaVariant, string>;
  stats: Record<CtaVariant, VariantStat>;
  /** 各週の期間（日本時間の YYYY-MM-DD、to はその週の最終日）とパターン */
  schedule: { week: number; from: string; to: string; variant: CtaVariant }[];
}

export interface CtaExperimentMatchOptions {
  /** 特典なし型の LINE カードを出す記事のスラッグ（line-heading の集計から外す） */
  noGiftSlugs: Set<string>;
}

function articleSlug(path: string): string | undefined {
  return path.match(/^\/(?:ja\/|en\/|de\/)?blog\/([^/?#]+)/)?.[1];
}

/** その計測 ID のイベントを、その項目の集計に入れるか */
export function matchesExperiment(
  key: string,
  ctaId: string,
  path: string,
  { noGiftSlugs }: CtaExperimentMatchOptions,
): boolean {
  // サービスページの帯（lp_sticky_consult）は週に関係なくいつも面談なので、記事のページだけを数える
  if (key === 'sticky') return ctaId.includes('_sticky_') && !!articleSlug(path);
  if (key === 'line-heading') {
    if (ctaId.includes('_sticky_')) return false;
    // 特典カードの LINE ボタン: <スラッグ>_top_line / _mid_line / _line（特典の trackSuffix が付くこともある）
    if (!/_line(?:_[a-z]+)?$/.test(ctaId)) return false;
    const slug = articleSlug(path);
    return !!slug && !noGiftSlugs.has(slug);
  }
  return false;
}

const JST_OFFSET_MS = 9 * 60 * 60 * 1000;
function jstYmd(ms: number): string {
  return new Date(ms + JST_OFFSET_MS).toISOString().slice(0, 10);
}

/**
 * @param sessions groupEventsBySession の結果。内部アクセスのセッションはここで除く
 */
export function buildCtaExperimentStats(
  sessions: Iterable<[string, SessionBuilder]>,
  options: CtaExperimentMatchOptions,
  experiments: readonly CtaExperiment[] = CTA_EXPERIMENTS,
): CtaExperimentStats[] {
  const result = experiments.map((exp) => ({
    exp,
    stats: { A: { views: 0, clicks: 0 }, B: { views: 0, clicks: 0 } } as Record<CtaVariant, VariantStat>,
  }));

  for (const [, session] of sessions) {
    if (session.internal) continue;
    for (const e of session.events) {
      const isView = e.eventType === 'cta_view';
      const isClick = CLICK_EVENT_TYPES.has(e.eventType);
      if ((!isView && !isClick) || !e.section) continue;
      for (const r of result) {
        if (!matchesExperiment(r.exp.key, e.section, e.path, options)) continue;
        const variant = getCtaVariantInPeriod(r.exp, e.time * 1000);
        if (!variant) continue;
        if (isView) r.stats[variant].views++;
        else r.stats[variant].clicks++;
      }
    }
  }

  return result.map(({ exp, stats }) => ({
    key: exp.key,
    label: exp.label,
    start: exp.start,
    weeks: exp.weeks,
    after: exp.after,
    variants: exp.variants,
    stats,
    schedule: getCtaSchedule(exp).map((w) => ({
      week: w.week,
      from: jstYmd(w.from),
      to: jstYmd(w.to - 1),
      variant: w.variant,
    })),
  }));
}
