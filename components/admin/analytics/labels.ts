// ラベル定義（Nobilva アナリティクスで利用する固定文言のみ）

import type { CtaType } from "@/lib/analytics/cta-types";

export const PAGE_LABELS: Record<string, string> = {
  "/ja/services/nobilva": "LP",
  "/ja/services/nobilva/diagnosis": "診断",
  "/ja/services/nobilva/for-teams": "チーム導入",
  "/ja/services/nobilva/how-it-works": "使い方",
  "/ja/services/nobilva/faq": "FAQ",
};

export const SECTION_LABELS: Record<string, string> = {
  hero: "ヒーロー",
  empathy: "共感",
  concerns: "6つの悩み",
  "solution-intro": "Nobilva の紹介",
  "why-nobilva": "選ばれる理由",
  testimonials: "利用者様の声",
  "three-pillars": "三本柱",
  "day-flow": "1日の流れ",
  results: "実績",
  "year-roadmap": "年間ロードマップ",
  pricing: "料金",
  comparison: "競合比較",
  "coach-message": "コーチメッセージ",
  "career-path": "進路ガイド",
  "team-referral": "チーム導入",
  faq: "FAQ",
  articles: "お役立ち記事",
  "final-cta": "最終CTA",
};

/** CTA の位置。ID から種類の接尾辞（-diagnosis / -line）を除いた部分で引く */
export const CTA_POSITION_LABELS: Record<string, string> = {
  "cta-banner": "ページ途中のバナー",
  // LP のバナー 3 か所。2026-11 までは 3 つとも cta-banner で、位置を区別できない
  "hero-banner": "ヒーロー直下のバナー",
  "why-banner": "「選ばれる理由」の下のバナー",
  "voices-banner": "「利用者様の声」の下のバナー",
  "final-cta": "ページ末尾",
  "diagnosis-fixed": "右下の固定ボタン（PCのみ）",
  // チーム導入ページ
  "forteams-direct": "「直接ご相談」の欄",
  "forteams-direct-tel": "「直接ご相談」の欄の電話番号",
  "forteams-direct-mail": "「直接ご相談」の欄のメール",
  "forteams-contact": "お問い合わせの QR カード",
  "forteams-contact-tel": "お問い合わせの電話番号",
  "forteams-contact-mail": "お問い合わせのメール",
  "forteams-form-submit": "問い合わせフォームの送信ボタン",
};

export const CTA_TYPE_LABELS: Record<CtaType, string> = {
  consult: "面談",
  line: "LINE",
  form: "フォーム",
  instagram: "Instagram",
  kindle: "Kindle",
  other: "その他",
};

export const FUNNEL_LABELS: Record<string, string> = {
  start: "開始",
  basics: "基本情報",
  student: "生徒情報",
  concerns: "お悩み",
  career: "進路",
  source: "きっかけ",
  schedule: "日程選択",
  confirm: "確認",
  complete: "完了",
};

export const PAGE_FUNNEL_LABELS: Record<string, string> = {
  site_visit: "サイト訪問",
  lp_view: "LP 閲覧",
  blog_view: "ブログ閲覧",
  subpage_view: "サブページ閲覧",
  cta_click: "CTA クリック",
  diagnosis_page: "診断ページ到達",
  diagnosis_start: "診断開始",
  diagnosis_step: "ステップ",
  diagnosis_complete: "診断完了",
};

export const TARGET_PATH_OPTIONS = [
  { value: "/ja/services/nobilva", label: "Nobilva LP" },
  { value: "/ja/services/nobilva/diagnosis", label: "診断フォーム直行" },
  { value: "/ja/services/nobilva/for-teams", label: "チーム導入ページ" },
];
