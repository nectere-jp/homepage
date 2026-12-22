import { notFound } from "next/navigation";
import { Container } from "@/components/layout/Container";
import { KimisenApplyForm } from "@/components/forms/KimisenApplyForm";
import type { Metadata } from "next";

/**
 * キミセン先行導入の面談お申し込み（郵送DMの申し込み用紙のQRコードの行き先）。
 * QRコードは https://www.nectere.jp/ja/contact/kimisen?ref=dm に固定で印刷済みなので、URLは変えない。
 * DMを受け取った塾だけが来るページなので、検索には出さず、サイトマップにも載せない。日本語ページだけ。
 */
export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "キミセン 面談・お問い合わせ | Nectere",
    description: "キミセンの先行導入について、オンラインの面談のお申し込みやご質問を受け付けています。",
    robots: { index: false, follow: false },
  };
}

export default async function KimisenApplyPage(props: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ ref?: string | string[] }>;
}) {
  const { locale } = await props.params;
  if (locale !== "ja") notFound();

  const { ref } = await props.searchParams;
  const refCode = typeof ref === "string" ? ref.slice(0, 40) : "";

  return (
    <div className="pt-32 md:pt-48 pb-16 md:pb-24 bg-white min-h-screen">
      <Container>
        <div className="max-w-2xl mx-auto">
          {/* スマホでは「キミセン」と後ろの言葉の間で改行させ、言葉の途中で折り返さない */}
          <h1 className="text-3xl md:text-4xl font-bold text-blue mb-6 text-center">
            <span className="inline-block">キミセン</span>{" "}
            <span className="inline-block">面談・お問い合わせ</span>
          </h1>
          <p className="text-text leading-relaxed">
            面談のお申し込みのほか、ご質問だけのお問い合わせも受け付けています。面談はオンラインで30分ほど、料金はかかりません。面談をご希望の場合は、候補の日時を弊社からご連絡します。
          </p>
          <p className="mt-3 mb-12 text-sm text-gray-500">※ 先行導入のお申し込みは2027年1月末までです。</p>
          <KimisenApplyForm refCode={refCode} />
        </div>
      </Container>
    </div>
  );
}
