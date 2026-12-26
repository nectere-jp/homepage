import { LINE_ADD_URL_BLOG } from './constants';
import { getLineGift, type LineGiftKey } from './line-gifts';

/** 記事末の面談カードと同じ行き先 */
const CONSULT_PATH = '/ja/services/nobilva/diagnosis';

export interface StickyContent {
  text: string;
  buttonLabel: string;
  href: string;
  trackCta: string;
  kind: 'line' | 'consult';
  cover?: { src: string; alt: string };
}

/**
 * 記事の固定 CTA の文面（LINE と面談の両方）を決める。
 * 特典の選び方は冒頭のコンパクト型と同じ: lineGift があればその特典、なければ野球の中学生向けは guide、
 * 野球以外の競技（targetSport: sports）と高校生向け（targetStage: high-school）は特典なし
 */
export function getArticleStickyContents(post: {
  slug: string;
  lineGift?: LineGiftKey;
  targetSport?: string;
  targetStage?: string;
  targetReader?: string;
}): { line: StickyContent; consult: StickyContent } {
  const slugId = post.slug.replace(/-/g, '_');
  const isStudent = post.targetReader === 'student';
  const giftKey: LineGiftKey | null = post.lineGift
    ? post.lineGift
    : post.targetSport === 'sports' || post.targetStage === 'high-school'
      ? null
      : 'guide';
  const gift = giftKey ? getLineGift(giftKey) : null;

  const GIFT_WHAT: Partial<Record<LineGiftKey, string>> = {
    'test-plan': 'テスト前2週間の計画シート',
    tokutai: '高校に聞いておく4つのことのシート',
    mensetsu: 'スポーツ推薦の面接の質問表',
    naishin: '内申点の計算シート（東京・神奈川・大阪）',
  };
  const giftWhat = giftKey ? (GIFT_WHAT[giftKey] ?? '高校受験のしくみがわかる冊子') : '';

  const line: StickyContent = gift
    ? {
        text: isStudent ? `${giftWhat}を無料でもらえます` : `${giftWhat}を無料でお送りしています`,
        buttonLabel: isStudent ? 'LINEでもらう' : 'LINEで受け取る',
        href: LINE_ADD_URL_BLOG,
        trackCta: `${slugId}_sticky_line${gift.trackSuffix}`,
        kind: 'line',
        cover: { src: gift.cover, alt: gift.coverAlt },
      }
    : {
        text: '部活と勉強の両立をLINEで相談できます',
        buttonLabel: 'LINEで相談する',
        href: LINE_ADD_URL_BLOG,
        trackCta: `${slugId}_sticky_line`,
        kind: 'line',
      };

  const consult: StickyContent = {
    text: isStudent ? '無料の学習面談（本人だけでも参加できます）' : '無料の学習面談（30分・オンライン）',
    buttonLabel: '予約する',
    href: CONSULT_PATH,
    trackCta: `${slugId}_sticky_consult`,
    kind: 'consult',
  };

  return { line, consult };
}
