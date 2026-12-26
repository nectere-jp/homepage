/**
 * アプリケーション全体で使用する定数
 */

/**
 * LINE公式アカウントの友だち追加URL（経路の印なし）。
 * チーム向けページ・チームページと、印刷物・Kindle など外に出したものが使う。
 */
export const LINE_ADD_URL = "https://lin.ee/XXwhO3b";

/**
 * 友だちがどこから増えたかを分けて数えるための、経路つきの友だち追加URL（2026-12-26 作成）。
 * LINE公式アカウントの管理画面の［分析］→［友だち］→［追加経路］に、経路の名前で数が出る。
 * 行き先のアカウントとあいさつメッセージは LINE_ADD_URL と同じ。
 *
 * - BLOG: 経路「ブログ記事」。記事のカード・固定CTA・QR。Markdown の `link:` は LINE_ADD_URL のままでよく、
 *   lib/rehype-cta-plugin.ts が表示のときに BLOG に替える
 * - SERVICE: 経路「サービスページ」。サービスページと、その下の仕組み・FAQ のページ
 *
 * ほかに、サイトの外で使う経路が2つある（ジュクサガス https://lin.ee/rPrwq9g 、Instagram広告 https://lin.ee/RSbKpze ）
 */
export const LINE_ADD_URL_BLOG = "https://lin.ee/XJSyAJD";
export const LINE_ADD_URL_SERVICE = "https://lin.ee/OHAVYAx";

/** それぞれの友だち追加URLのQRコードの画像。URLを替えるときは画像も作り直す */
export const LINE_QR_SRC = "/images/nobilva/line-qr.png";
export const LINE_QR_SRC_BLOG = "/images/nobilva/line-qr-blog.png";
export const LINE_QR_SRC_SERVICE = "/images/nobilva/line-qr-service.png";

/**
 * Nobilva 専用の質問フォーム（app/[locale]/services/nobilva/contact）。
 * LINE を使わない人の受け皿として、LINE の CTA の隣に並べる。
 * 記事から開くリンクには `?from=<スラッグ>` を付ける。
 * Nectere 全体のお問い合わせ（/ja/contact）はそのまま残している
 */
export const NOBILVA_CONTACT_FORM_PATH = "/ja/services/nobilva/contact";
