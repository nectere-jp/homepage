/**
 * アプリケーション全体で使用する定数
 */

/**
 * LINE公式アカウントの追加URL
 */
export const LINE_ADD_URL = "https://lin.ee/XXwhO3b";

/**
 * Nobilva 専用の質問フォーム（app/[locale]/services/nobilva/contact）。
 * LINE を使わない人の受け皿として、LINE の CTA の隣に並べる。
 * 記事から開くリンクには `?from=<スラッグ>` を付ける。
 * Nectere 全体のお問い合わせ（/ja/contact）はそのまま残している
 */
export const NOBILVA_CONTACT_FORM_PATH = "/ja/services/nobilva/contact";
