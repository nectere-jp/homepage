import type { Plugin } from 'unified';
import type { Root, RootContent, Element, ElementContent } from 'hast';
import { LINE_ADD_URL_BLOG } from './constants';
import { getLineGift, type LineGiftKey } from './line-gifts';

export interface AutoLineCtaOptions {
  /** false のときは何もしない（Nobilva 以外の記事、お知らせの記事） */
  enabled: boolean;
  slug: string;
  /** frontmatter の targetSport。'sports' は野球以外の競技の記事 */
  targetSport?: string;
  /** frontmatter の targetStage。'high-school' は高校生向けの記事 */
  targetStage?: string;
  /** frontmatter の lineGift。指定があれば手書きの `:::cta-line` も含めて、その特典のカードにする */
  lineGift?: LineGiftKey;
}

const CTA_JSON_RE = /\[CTA_BLOCK:(\{[\s\S]*\})\]/;

/**
 * 手書きの `:::cta-line` を、frontmatter の lineGift の特典カードに差し替える。
 * 特典なし型（相談の文面）で書かれたカードも特典カードにする。計測 ID の末尾に特典の印を足す
 */
function applyGiftToExistingCard(node: Element, giftKey: LineGiftKey) {
  const gift = getLineGift(giftKey);
  const textChild = node.children.find(
    (c): c is { type: 'text'; value: string } => c.type === 'text',
  );
  if (!textChild) return;
  const match = textChild.value.match(CTA_JSON_RE);
  if (!match) return;
  let data: Record<string, string>;
  try {
    data = JSON.parse(match[1]);
  } catch {
    return;
  }
  const baseId = data.id || '';
  const id = baseId && !baseId.endsWith(gift.trackSuffix) ? `${baseId}${gift.trackSuffix}` : baseId;
  const next: Record<string, string> = {
    type: 'line',
    id,
    gift: gift.name,
    giftKey,
    button: 'LINEで受け取る',
    link: data.link || LINE_ADD_URL_BLOG,
  };
  textChild.value = `[CTA_BLOCK:${JSON.stringify(next)}]`;
  node.properties = {
    ...node.properties,
    'data-cta-title': '',
    'data-cta-description': '',
    'data-cta-button': next.button,
    'data-cta-id': id,
    'data-cta-variant': '',
  };
}

/** h2 がこの数より少ない短い記事には入れない */
const MIN_H2 = 4;
/** 手で置いた `:::cta-line` が本文のこの割合より前にあれば、冒頭のコンパクト型は入れない */
const EARLY_MANUAL_RATIO = 0.3;

function textOf(node: RootContent | ElementContent): string {
  if (node.type === 'text') return node.value;
  if (node.type === 'element') return node.children.map(textOf).join('');
  return '';
}

function isElement(node: RootContent | undefined, tagName?: string): node is Element {
  return !!node && node.type === 'element' && (!tagName || node.tagName === tagName);
}

function hasClass(node: RootContent, name: string): boolean {
  if (!isElement(node)) return false;
  const cls = node.properties?.className;
  return Array.isArray(cls) && cls.includes(name);
}

/**
 * Nobilva の記事の冒頭に、LINE のコンパクト型カードを自動で入れる。
 *
 * 平均スクロールが本文の 36〜55% で、本文の 4 割あたりに置いていたカードは半分近くの読者に見られていなかった。
 * 冒頭で答えを書いた最初の節が終わったところ（2 つ目の h2 の直前）に、表紙・特典名・ボタンだけの
 * 背の低いカードを置く。Markdown は触らない。
 *
 * - h2 が 4 つ未満の短い記事には入れない
 * - 手で置いた `:::cta-line` が本文の 3 割より前にある記事には入れない。手で置いたカードは今の位置のまま残す
 * - remarkCtaPlugin が作るのと同じ形（div.cta-block.cta-block-line + [CTA_BLOCK:JSON]）に
 *   cta-block-line-compact を足して入れるので、rehypeCtaPlugin の前に置く
 * - 特典: frontmatter の lineGift があればその特典、なければ野球の中学生向けは guide、
 *   野球以外の競技と高校生向けは特典なし型（特典の冊子は野球×高校受験のため）
 * - 計測 ID は `<スラッグの _ 区切り>_top_line` + 特典の trackSuffix
 */
export const rehypeAutoLineCtaPlugin: Plugin<[AutoLineCtaOptions], Root> = (options) => {
  return (tree) => {
    if (!options?.enabled) return;
    const children = tree.children;
    const existing = children.filter((n): n is Element => hasClass(n, 'cta-block-line'));
    if (existing.length > 0 && options.lineGift && options.lineGift !== 'guide') {
      existing.forEach((n) => applyGiftToExistingCard(n, options.lineGift as LineGiftKey));
    }

    // 本文の長さを測る。CTA ブロック（中身は JSON の文字列）は数えない
    const lengths = children.map((n) => (hasClass(n, 'cta-block') ? 0 : textOf(n).length));
    const total = lengths.reduce((a, b) => a + b, 0);
    if (total === 0) return;

    const h2Indexes = children
      .map((n, i) => (isElement(n, 'h2') ? i : -1))
      .filter((i) => i >= 0);
    if (h2Indexes.length < MIN_H2) return;

    // 手で置いたカードが本文の 3 割より前にあれば、それが冒頭のカードの役目をする
    let offset = 0;
    for (let i = 0; i < children.length; i++) {
      if (hasClass(children[i], 'cta-block-line') && offset / total < EARLY_MANUAL_RATIO) return;
      offset += lengths[i];
    }

    const insertAt = h2Indexes[1];

    const isSports = options.targetSport === 'sports';
    const isHighSchool = options.targetStage === 'high-school';
    // lineGift があればその特典。なければ野球の中学生向けは guide、野球以外の競技と高校生向けは特典なし
    const giftKey: LineGiftKey | null = options.lineGift
      ? options.lineGift
      : isSports || isHighSchool
        ? null
        : 'guide';
    const gift = giftKey ? getLineGift(giftKey) : null;
    const id = `${options.slug.replace(/-/g, '_')}_top_line${gift ? gift.trackSuffix : ''}`;
    const data: Record<string, string> = gift
      ? {
          type: 'line',
          id,
          gift: gift.name,
          giftKey: giftKey as string,
          button: 'LINEで受け取る',
          link: LINE_ADD_URL_BLOG,
          compact: '1',
        }
      : {
          type: 'line',
          id,
          title: isHighSchool
            ? `${isSports ? '部活' : '野球'}と勉強の‖両立について‖相談してみませんか`
            : '部活と高校受験の‖両立について‖相談してみませんか',
          button: 'LINEで相談する',
          link: LINE_ADD_URL_BLOG,
          compact: '1',
        };

    const card: Element = {
      type: 'element',
      tagName: 'div',
      properties: {
        className: ['cta-block', 'cta-block-line', 'cta-block-line-compact'],
        'data-cta-type': 'line',
        'data-cta-title': data.title || '',
        'data-cta-description': '',
        'data-cta-button': data.button,
        'data-cta-link': data.link,
        'data-cta-id': id,
        'data-cta-variant': '',
      },
      children: [{ type: 'text', value: `[CTA_BLOCK:${JSON.stringify(data)}]` }],
    };
    children.splice(insertAt, 0, card, { type: 'text', value: '\n' });
  };
};
