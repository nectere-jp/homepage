/**
 * LINE の特典カードで出す特典の一覧。
 *
 * 記事の frontmatter に `lineGift: <キー>` を書くと、その記事の LINE カード（自動挿入・手書きの `:::cta-line` の両方）が
 * ここに登録した特典の表示になる。書いていない記事は従来どおり `guide`（高校受験の基本のき）。
 *
 * guide は友だち追加のあいさつメッセージで届く。test-plan も 2026-12-02 からあいさつメッセージに PDF のリンクが入り、
 * 友だち追加だけで届く。「計画シート」と送ったときのキーワード応答も残しているので、keyword は消さない。
 * 計測 ID は `<スラッグ>_top_line` などのあとに trackSuffix を足すので、特典ごとのクリックを管理画面で分けて見られる。
 */
export interface LineGift {
  /** カードの大見出し。‖ は SE 幅で文節の途中で折れないための改行候補 */
  name: string;
  /** 表紙サムネ */
  cover: string;
  coverAlt: string;
  /** 表紙の下の小さなラベル */
  label: string;
  /** チェックリストの3項目。PDF の実際の中身から書く */
  items: string[];
  /** LINE 公式アカウントのキーワード応答に登録したキーワード（guide は不要） */
  keyword?: string;
  /** 計測 ID の末尾 */
  trackSuffix: string;
  /**
   * LINE カードの見出しの比較（lib/cta-experiments.ts の line-heading）の B（悩み型）の文面。
   * A は小見出し「LINEで無料で受け取れます」+ 見出しに特典名
   */
  headingB: { badge: string; heading: string };
}

export const LINE_GIFTS = {
  guide: {
    name: '高校受験の基本のき‖（野球×高校受験 両立ガイド）',
    cover: '/images/nobilva/line-guide-cover.jpg',
    coverAlt: '高校受験の基本のき（野球×高校受験 両立ガイド）表紙',
    label: '友だち追加で冊子がすぐに届きます',
    // PDF (public/docs/nobilva-line.pdf) の実際の見出しから抜粋した3項目。本文に合わせて書き換えない
    items: [
      '3つの入試ルート‖（スポーツ推薦・‖推薦入試・‖一般入試）‖の違い',
      '強豪校の内申点基準の実例‖（桐蔭学園・‖関東第一・‖浦和学院）',
      '学年別スケジュールと‖すきま時間の使い方',
    ],
    trackSuffix: '',
    headingB: {
      badge: '高校受験の基本のき（無料の冊子）',
      heading: '推薦か一般入試か‖決める前に‖入試のしくみを‖1冊で',
    },
  },
  'test-plan': {
    name: 'テスト前の‖計画シート‖（2週間分・‖記入例つき）',
    cover: '/images/nobilva/line-test-plan-cover.jpg',
    coverAlt: 'テスト前の計画シート（2週間分）表紙',
    label: '友だち追加ですぐに届きます',
    // PDF (public/docs/nobilva-test-plan.pdf) の中身
    items: [
      '練習のある日・‖ない日・‖試合の日で‖分けて書ける‖1週間の表',
      '範囲と提出物を‖教科ごとに‖書き出す表',
      '中2の期末テストの‖記入例',
    ],
    keyword: '計画シート',
    trackSuffix: '_testplan',
    headingB: {
      badge: 'テスト前の計画シート（無料）',
      heading: '練習のある日に‖合わせて‖テスト前2週間の‖予定を立てる',
    },
  },
  tokutai: {
    name: '特待の話が出たら‖高校に聞いておく‖4つのこと',
    cover: '/images/nobilva/line-tokutai-cover.jpg',
    coverAlt: '特待の話が出たら高校に聞いておく4つのこと 表紙',
    label: 'LINEで「特待」と送ると届きます',
    // PDF (public/docs/nobilva-tokutai.pdf) の中身。sports-tokutaisei の「学校に聞いておくこと」から作った
    items: [
      '免除される費用と‖給付の額、‖寮費・遠征費',
      '特待を続ける条件と‖ケガ・退部のときの扱い',
      '3校まで並べて‖書き込める‖比べる表',
    ],
    keyword: '特待',
    trackSuffix: '_tokutai',
    headingB: {
      badge: '高校に聞いておく4つのこと（無料）',
      heading: '特待の話が出たら‖費用と条件を‖書面で‖確かめておく',
    },
  },
  mensetsu: {
    name: 'スポーツ推薦の‖面接の質問表',
    cover: '/images/nobilva/line-mensetsu-cover.jpg',
    coverAlt: 'スポーツ推薦の面接の質問表 表紙',
    label: 'LINEで「面接」と送ると届きます',
    // PDF (public/docs/nobilva-mensetsu.pdf) の中身。koukou-sports-suisen-mensetsu の質問の表と練習の進め方から作った
    items: [
      'よく聞かれる質問と‖答えで‖伝えたいこと',
      '答えにくい質問‖（けが・レギュラー・‖ほかの受験校）',
      '答えに使う出来事を‖書き込むメモ欄',
    ],
    keyword: '面接',
    trackSuffix: '_mensetsu',
    headingB: {
      badge: '面接の質問表（無料）',
      heading: '面接で聞かれる質問に‖自分の出来事で‖答える準備を',
    },
  },
} satisfies Record<string, LineGift>;

export type LineGiftKey = keyof typeof LINE_GIFTS;

export function getLineGift(key: string | undefined | null): LineGift {
  if (key && key in LINE_GIFTS) return LINE_GIFTS[key as LineGiftKey];
  return LINE_GIFTS.guide;
}

export function isLineGiftKey(key: unknown): key is LineGiftKey {
  return typeof key === 'string' && key in LINE_GIFTS;
}
