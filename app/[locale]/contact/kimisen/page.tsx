import { Container } from "@/components/layout/Container";
import { KimisenApplyForm } from "@/components/forms/KimisenApplyForm";
import { getCanonicalUrl } from "@/lib/seo";
import type { Metadata } from "next";

/**
 * キミセン先行導入の面談お申し込み（郵送DMの申し込み用紙のQRコードの行き先）。
 * DMを受け取った塾だけが来るページなので、検索には出さない。
 * QRコードは ?ref=dm を付けて、お問い合わせ一覧で経路がわかるようにしている。
 */
export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "キミセン 面談のお申し込み | Nectere",
    description: "AI学習サービス「キミセン」の先行導入について、30分のオンライン面談をお申し込みいただけます。",
    alternates: { canonical: getCanonicalUrl("/contact/kimisen") },
    robots: { index: false, follow: false },
  };
}

export default async function KimisenApplyPage(props: {
  searchParams: Promise<{ ref?: string | string[] }>;
}) {
  const { ref } = await props.searchParams;
  const refCode = typeof ref === "string" ? ref.slice(0, 40) : undefined;

  return (
    <div className="pt-32 md:pt-48 pb-16 md:pb-24 bg-white min-h-screen">
      <Container>
        <div className="max-w-2xl mx-auto">
          <p className="text-sm font-bold text-pink text-center mb-3">AI学習サービス キミセン</p>
          <h1 className="text-3xl md:text-4xl font-bold text-blue mb-6 text-center">
            面談のお申し込み
          </h1>
          <p className="text-text leading-relaxed mb-12">
            30分ほどのオンライン面談で、画面を共有しながら生徒が実際に使う様子をお見せします。料金はかかりません。お申し込みのあと、面談の候補の日時を弊社からご連絡します。先行導入のお申し込みは2027年1月末までです。
          </p>
          <KimisenApplyForm refCode={refCode} />
          <p className="mt-12 text-sm text-gray-500 text-center">
            お電話でも受け付けています　03-6820-9037（担当 養田）
          </p>
        </div>
      </Container>
    </div>
  );
}
