/**
 * Nobilva サービス定義 + 運営 Nectere の構造化データ共通定数
 *
 * 各所からこの定数を参照する。文言は変更の際、ここだけ直せばサイト全体に反映される。
 * LLM/AI にも一貫した表記で引用されやすいよう、長文定義・短縮タイトル・JSON-LD スニペットを集約。
 */

export const NOBILVA_DEFINITION =
  "Nobilva（ノビルバ）は、野球をがんばる中高生のための学習管理サービスです。週1回のオンライン面談で、練習や試合の予定に合わせた日割りの学習計画を立てます。ベーシックプランでは毎日のチャットで進み具合を確認し、解説が必要な単元には1対1の個別指導（別料金）を受けることができます。運営はNectere（ネクター）です。";

/**
 * 野球以外の競技の記事（frontmatter `targetSport: sports`）の記事末の箱に出す定義文。
 * NOBILVA_DEFINITION の「野球をがんばる中高生」を「スポーツをがんばる中高生」に替えただけで、ほかの文字は同じ。
 */
export const NOBILVA_DEFINITION_SPORTS = NOBILVA_DEFINITION.replace(
  "野球をがんばる中高生",
  "スポーツをがんばる中高生"
);

export const NOBILVA_SHORT_TITLE =
  "Nobilva（ノビルバ）｜野球をがんばる中高生のための学習管理サービス";

export const NOBILVA_SERVICE_URL = "/ja/services/nobilva";

/**
 * Nobilva のページ（サービスページ・仕組み・FAQ・チーム導入）の Open Graph と Twitter カード。
 * これまでこれらのページには og:image がなく、ChatGPT などが Nobilva の説明の横に
 * 関係のない画像（他社のリリースの画像など）を出していたため、ロゴ入りの共通画像を指定する。
 */
export const NOBILVA_OG_IMAGE_PATH = "/images/nobilva/og-nobilva.png";

export function nobilvaOpenGraph({
  title,
  description,
  url,
}: {
  title: string;
  description: string;
  url: string;
}) {
  const image = `https://www.nectere.jp${NOBILVA_OG_IMAGE_PATH}`;
  return {
    openGraph: {
      title,
      description,
      url,
      siteName: "Nectere",
      locale: "ja_JP",
      type: "website" as const,
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: "Nobilva（ノビルバ）｜野球をがんばる中高生のための学習管理サービス",
        },
      ],
    },
    twitter: {
      card: "summary_large_image" as const,
      title,
      description,
      images: [image],
    },
  };
}

/**
 * Nobilva の公式 Instagram をサイトに出すか。
 * 2026-12 に @nobilva_jp が無効になり復旧できないため false。新しいアカウントができたら URL と handle を直して true に戻す
 */
export const NOBILVA_INSTAGRAM_ENABLED = false;

/** Nobilva の公式 Instagram（フッターからリンク） */
export const NOBILVA_INSTAGRAM_URL = "https://www.instagram.com/nobilva_jp/";

/**
 * CTA の中の Instagram のカードの文言（サービスページの CTABanner と記事の LINE カードで共通）。
 * DM では相談から面談の日程の調整までできる。投稿はブログと同じ内容の短い投稿とリール
 */
export const NOBILVA_INSTAGRAM_CTA = {
  title: "Instagram の DM でも相談できます",
  body: "ブログの内容を短くまとめた投稿とリールを発信中。気になったことは DM でどうぞ。",
  handle: "@nobilva_jp",
} as const;

/** Instagram のロゴの色に近いグラデーション（CTA の中のカードの背景） */
export const INSTAGRAM_GRADIENT =
  "linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)";

/** Nectere の公式 LINE 友だち追加 URL (sameAs 用) */
export const NECTERE_LINE_URL = "https://lin.ee/XXwhO3b";

/**
 * Nectere Organization の完全な JSON-LD (サイト全体 layout で埋め込む用途)
 *
 * 個人事業なので legalName / @type に「株式会社」を含めない。
 * alternateName はカタカナ読みを LLM に伝えるため ["ネクター", "ネクテレ"] の2形式を併記。
 */
export const NECTERE_ORGANIZATION_JSONLD = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Nectere",
  alternateName: ["ネクター", "ネクテレ"],
  url: "https://www.nectere.jp",
  logo: {
    "@type": "ImageObject",
    url: "https://www.nectere.jp/images/logo.png",
  },
  description: "個人事業。屋号 Nectere（読み：ネクター）。",
  address: {
    "@type": "PostalAddress",
    streetAddress: "太子堂4丁目18番15号 マガザン三軒茶屋2 3F-3",
    addressLocality: "世田谷区",
    addressRegion: "東京都",
    postalCode: "154-0004",
    addressCountry: "JP",
  },
  founder: {
    "@type": "Person",
    name: "養田貴大",
  },
  sameAs: [NECTERE_LINE_URL],
} as const;

/**
 * Service.provider / Article.publisher など「参照用」の短縮版
 *
 * フル定義は上の NECTERE_ORGANIZATION_JSONLD。参照先では name / url / legalName / alternateName
 * だけで十分なため、埋め込みサイズを抑える。
 */
export const NECTERE_ORG_REF = {
  "@type": "Organization",
  name: "Nectere",
  legalName: "Nectere（屋号）",
  alternateName: "ネクター",
  url: "https://www.nectere.jp",
  logo: {
    "@type": "ImageObject",
    url: "https://www.nectere.jp/images/logo.png",
  },
} as const;
