import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Nobilvaへの質問フォーム | Nectere",
  description:
    "勉強や進路、Nobilvaのサービスについての質問を受け付けるフォームです。保護者の方からでも、生徒本人からでも送れます。",
  robots: {
    index: false,
    follow: true,
  },
};

export default function NobilvaContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
