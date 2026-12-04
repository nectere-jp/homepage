import type { Metadata } from "next";
import { getCanonicalUrl, getAlternatesLanguages } from "@/lib/seo";
import { nobilvaOpenGraph } from "@/lib/nobilva";

const title = "チーム導入 - Nobilva | Nectere";
const description =
  "リトルシニア・ボーイズ・ポニー・ヤング・高校野球部向けのチーム導入案内。チーム特別価格・紹介手数料制をご用意。監督・運営側の負担はゼロです。";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: getCanonicalUrl("/services/nobilva/for-teams"),
    languages: getAlternatesLanguages("/services/nobilva/for-teams"),
  },
  ...nobilvaOpenGraph({
    title,
    description,
    url: getCanonicalUrl("/services/nobilva/for-teams"),
  }),
};

export default function ForTeamsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
