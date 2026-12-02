import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/api-auth';
import { getFirebaseAdmin } from '@/lib/firebase/admin';
import { groupEventsBySession } from '@/lib/analytics/session-grouping';
import { buildCtaExperimentStats, type CtaExperimentStats } from '@/lib/analytics/cta-experiment-stats';
import { CTA_EXPERIMENTS } from '@/lib/cta-experiments';
import { getAllPosts } from '@/lib/blog';

export interface CtaExperimentsResponse {
  experiments: CtaExperimentStats[];
}

/**
 * 管理画面の「CTAの比較」。期間の選択とは関係なく、lib/cta-experiments.ts の各項目の期間全体を数える。
 * 内部の印が付いたイベントは、今の集計と同じく除く
 */
export async function GET(request: NextRequest) {
  const authError = await requireAdmin(request);
  if (authError) return authError;

  // 一番早い開始日の前日から読む（date はおおまかな絞り込み。パターンの判定は createdAt の日時で行う）
  const earliest = CTA_EXPERIMENTS.map((e) => e.start).sort()[0];
  const from = new Date(`${earliest}T00:00:00Z`);
  from.setUTCDate(from.getUTCDate() - 1);
  const fromStr = from.toISOString().slice(0, 10);

  const { firestore } = getFirebaseAdmin();
  const snapshot = await firestore
    .collection('nobilvaAnalytics')
    .where('date', '>=', fromStr)
    .orderBy('date', 'desc')
    .limit(100000)
    .get();
  const sessions = groupEventsBySession(snapshot.docs, { internalFilter: 'exclude' });

  // 特典なし型の LINE カードの記事（野球以外の競技・高校生向けで lineGift がない記事）は、見出しの比較の対象外
  const posts = await getAllPosts('ja');
  const noGiftSlugs = new Set(
    posts
      .filter((p) => !p.lineGift && (p.targetSport === 'sports' || p.targetStage === 'high-school'))
      .map((p) => p.slug),
  );

  return NextResponse.json({
    experiments: buildCtaExperimentStats(sessions, { noGiftSlugs }),
  } satisfies CtaExperimentsResponse);
}
