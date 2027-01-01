import Image from "next/image";
import Link from "next/link";
import { LINE_ADD_URL_SERVICE, LINE_QR_SRC_SERVICE, NOBILVA_CONTACT_FORM_PATH } from "@/lib/constants";
import { INSTAGRAM_GRADIENT, NOBILVA_INSTAGRAM_CTA, NOBILVA_INSTAGRAM_ENABLED, NOBILVA_INSTAGRAM_URL } from "@/lib/nobilva";
import { DIAGNOSIS_PATH } from "./DiagnosisCTA";

const CTA_BG = `linear-gradient(135deg,
  #38bdf8 0%, #38bdf8 70%,
  #2da8e0 70%, #2da8e0 80%,
  #2595c9 80%, #2595c9 90%,
  #1e82b3 90%, #1e82b3 100%
)`;

const lineStyles = {
  inline: {
    container:
      "flex-1 px-6 py-6 md:px-8 md:pt-10 md:pb-8 flex items-center gap-4 hover:bg-[#05b34c] transition-colors",
    subText: "text-sm text-white/80",
    mainText: "text-xl md:text-2xl text-white",
    noteText: "text-xs md:text-sm text-white/80",
    qrClass: "shrink-0 rounded bg-white p-1",
  },
  final: {
    container:
      "flex-1 px-6 py-6 md:px-8 md:pt-10 md:pb-8 flex items-center gap-4 hover:bg-[#05b34c] transition-colors",
    subText: "text-sm text-white/80",
    mainText: "text-xl md:text-2xl text-white",
    noteText: "text-xs md:text-sm text-white/80",
    qrClass: "shrink-0 rounded bg-white p-1",
  },
} as const;

type CTABannerProps = {
  variant?: "inline" | "final";
  className?: string;
  diagnosisHref?: string;
  onCTAClick?: () => void;
  onLineClick?: () => void;
  hideLine?: boolean;
  /** 友だち追加URLとそのQR。省略時は経路「サービスページ」のもの。チームページでは経路の印のないものを渡す */
  lineHref?: string;
  lineQrSrc?: string;
  monitorTeamBadge?: boolean;
  /** 「毎月20名限定」表示を隠す。チームページなど、限定枠を訴求しない文脈で使用 */
  hideMonthlyLimit?: boolean;
  /**
   * 計測用 ID（data-track-cta）の前半。`<trackId>-diagnosis` / `<trackId>-line` になる。
   * 同じページにバナーを複数置くときは、位置ごとに別の値を渡す
   * （同じ ID だと表示は最初の 1 回しか数えず、クリックも合算される）。
   * 省略時は variant に応じて `cta-banner` / `final-cta`。
   */
  trackId?: string;
  /**
   * フォームを LINE の面の下端の帯ではなく、「フォームで質問する」の白枠のボタンにする。
   * サービスページのヒーロー直下と最後の組だけで使う（チーム・FAQ・仕組みのページは帯のまま）
   */
  formAsSecondaryButton?: boolean;
  /**
   * スマホ・タブレット幅で、LINE の面を面談の面のすぐ下に付く低い帯にする（フォームと Instagram は文字リンク）。
   * ヒーロー直下では、ヒーロー・面談・LINE が同じ強さのカードとして3枚並んで見えるので、LINE を一段弱くする。
   * PC 幅の見た目は変わらない。formAsSecondaryButton と一緒に使う
   */
  compactLineOnMobile?: boolean;
};

export function CTABanner({
  variant = "inline",
  className = "",
  diagnosisHref,
  onCTAClick,
  onLineClick,
  hideLine = false,
  lineHref = LINE_ADD_URL_SERVICE,
  lineQrSrc = LINE_QR_SRC_SERVICE,
  monitorTeamBadge = false,
  hideMonthlyLimit = false,
  trackId,
  formAsSecondaryButton = false,
  compactLineOnMobile = false,
}: CTABannerProps) {
  const c = compactLineOnMobile;
  const trackPrefix = trackId ?? (variant === "final" ? "final-cta" : "cta-banner");
  const line = lineStyles[variant];
  const resolvedHref = diagnosisHref ?? DIAGNOSIS_PATH;

  return (
    <div
      // 画面に固定する CTA（StickyCta）は、このバナーが画面に入っている間は隠れる
      data-sticky-hide=""
      // 面談と LINE を横に並べるのは PC 幅から（タブレット幅で並べると面談の面が狭く、見出しと写真が窮屈になる）
      className={`grid grid-cols-1 ${hideLine ? "" : "lg:grid-cols-[1fr_auto]"} ${c ? "gap-0 lg:gap-6" : "gap-4 md:gap-6"} ${className}`}
    >
      {/* 左: 無料学習面談 */}
      <div
        className="px-6 py-6 md:pl-10 md:pr-0 md:py-0 flex items-center gap-6 relative overflow-hidden"
        style={{ background: CTA_BG }}
      >
        {/* ポリゴンあしらい */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          preserveAspectRatio="none"
          viewBox="0 0 600 200"
          aria-hidden="true"
        >
          {/* 大きな三角形 */}
          <polygon points="0,0 180,0 60,200" fill="white" opacity="0.07" />
          <polygon points="120,0 300,0 200,140" fill="white" opacity="0.05" />
          <polygon points="350,0 500,0 420,180" fill="white" opacity="0.04" />
          <polygon points="450,30 600,0 600,120" fill="white" opacity="0.06" />
          {/* 小さなアクセント三角形 */}
          <polygon points="60,200 180,80 140,200" fill="white" opacity="0.08" />
          <polygon points="200,140 300,40 340,200" fill="white" opacity="0.03" />
          <polygon points="480,0 550,0 520,80" fill="white" opacity="0.07" />
          <polygon points="0,100 80,40 40,200" fill="white" opacity="0.04" />
          {/* 線（ノード間接続風） */}
          <line x1="60" y1="200" x2="200" y2="140" stroke="white" strokeWidth="0.5" opacity="0.1" />
          <line x1="200" y1="140" x2="420" y2="180" stroke="white" strokeWidth="0.5" opacity="0.08" />
          <line x1="180" y1="80" x2="300" y2="40" stroke="white" strokeWidth="0.5" opacity="0.07" />
          <line x1="420" y1="180" x2="520" y2="80" stroke="white" strokeWidth="0.5" opacity="0.08" />
          {/* 小さなドット（ノード） */}
          <circle cx="200" cy="140" r="2" fill="white" opacity="0.12" />
          <circle cx="420" cy="180" r="2" fill="white" opacity="0.1" />
          <circle cx="520" cy="80" r="2" fill="white" opacity="0.12" />
          <circle cx="180" cy="80" r="1.5" fill="white" opacity="0.1" />
        </svg>
        <Image
          src="/images/yoda_transparent.webp"
          alt="養田"
          width={240}
          height={240}
          className="absolute right-0 bottom-0 w-36 h-36 md:w-60 md:h-60 object-contain pointer-events-none"
        />
        {/* 右下の写真（顔）に文字が重ならないよう、写真の幅の分だけ右を空ける */}
        <div className="relative flex-1 flex flex-col items-start justify-center gap-4 pr-20 sm:pr-28 md:py-10 md:pr-[230px] lg:pr-[190px]">
          {monitorTeamBadge ? (
            <>
              <div>
                <p className="text-base md:text-lg font-bold text-yellow-300 mb-1">
                  モニターチーム様限定
                </p>
                <p className="text-3xl md:text-4xl lg:text-5xl font-black leading-tight">
                  <span className="text-white">全員</span>
                  <span className="text-yellow-300">初月無料</span>
                </p>
                <p className="text-base md:text-lg font-bold text-white mt-3 leading-snug">
                  さらに翌学期末まで、
                  <br className="md:hidden" />
                  チーム特別価格から
                  <span className="text-yellow-300 font-black whitespace-nowrap">
                    さらに月3,000円引き
                  </span>
                </p>
              </div>
              <p className="text-sm md:text-base text-white/85 leading-relaxed">
                <span className="block font-bold text-white text-base md:text-lg mb-1">
                  チームメイトと一緒に、まずは1ヶ月だけ試してみませんか？
                </span>
                30日全額返金保証・違約金なし。
                <wbr />
                合わなければすぐやめられるので、気軽に始められます。
                今こそ、<span className="font-bold text-white">チーム全体で学力を上げるタイミング</span>です。
              </p>
            </>
          ) : (
            <>
              <div>
                {!hideMonthlyLimit && (
                  <p className="text-base md:text-lg text-white/70 leading-none mb-1">
                    毎月20名限定
                  </p>
                )}
                {/* 「無料学習面談」「実施中！」のかたまりの間だけで折り返す（「実施／中！」のように折れないように） */}
                <p className="text-3xl md:text-4xl font-black leading-tight">
                  <span className="inline-block text-white">無料学習面談</span>
                  <wbr />
                  <span className="inline-block text-white">実施中！</span>
                </p>
              </div>
              <p className="text-sm md:text-base text-white/80 leading-relaxed break-keep">
                練習スケジュール、<wbr />得意・苦手、<wbr />志望進路を<wbr />伺った<wbr />うえで、<wbr />
                ご家庭に<wbr />合わせた<wbr />学習プランを<wbr />具体的に<wbr />お見せします。
                <br />
                <span className="font-bold text-white">
                  判断材料として、<wbr />お持ち帰り<wbr />ください。
                </span>
              </p>
            </>
          )}
          <Link
            href={resolvedHref}
            onClick={onCTAClick}
            data-track-cta={`${trackPrefix}-diagnosis`}
            className="inline-block bg-orange-500 text-white font-bold text-base md:text-lg px-8 py-3.5 hover:bg-orange-600 transition-colors"
          >
            {/* 狭い幅では「無料の学習面談を／予約する →」のかたまりで折る */}
            <span className="inline-block">無料の学習面談を</span>
            <wbr />
            <span className="inline-block">予約する →</span>
          </Link>
          {/* 面談のボタンが入会の申込みと読まれないように */}
          <p className="-mt-2 text-xs md:text-sm text-white/85">
            <span className="inline-block">30分のオンライン面談です。</span>
            <wbr />
            <span className="inline-block">その場で申し込む必要はありません</span>
          </p>
        </div>
      </div>

      {/* 右: LINE相談。同じ緑の面の下端に、LINE を使わない人向けのフォームへの帯を置く */}
      {!hideLine && (
      <div className="bg-[#06C755] flex flex-col">
      <a
        href={lineHref}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onLineClick}
        data-track-cta={`${trackPrefix}-line`}
        className={
          c
            ? "px-6 pt-5 pb-3 lg:flex-1 lg:px-8 lg:pt-10 lg:pb-8 flex items-center gap-4 hover:bg-[#05b34c] transition-colors"
            : line.container
        }
      >
        {/* QR を出さない幅では右側が空くので、中身をまとめて中央に寄せる */}
        <div className={`flex-1 flex flex-col items-center ${c ? "gap-2 lg:gap-3" : "gap-3"} text-center lg:items-start lg:text-left`}>
          <div>
            <p className="text-sm md:text-base text-white/80 font-normal">
              <span className="text-white/60">または</span> まずは気楽に
            </p>
            <p className={`${c ? "text-xl lg:text-3xl" : "text-2xl md:text-3xl"} font-black text-white leading-tight`}>LINEで質問/相談</p>
          </div>
          {/* 帯にするときは、特典を1行にまとめる */}
          <div className={c ? "flex flex-wrap items-baseline justify-center gap-x-1.5 lg:block" : undefined}>
            <p className="text-xs md:text-sm text-white/70">特典として</p>
            <p className={`${c ? "text-sm lg:text-xl" : "text-lg md:text-xl"} font-black text-yellow-300 leading-tight`}>
              野球×受験の基本
            </p>
            <p className={`${c ? "text-sm lg:text-lg" : "text-base md:text-lg"} font-bold text-white`}>
              資料をプレゼント！
            </p>
          </div>
          {/* スマホ・タブレットでは QR を読めないので、代わりにボタンの形を見せる（面全体が LINE へのリンク） */}
          <span className={`lg:hidden mt-1 inline-flex w-full max-w-[320px] items-center justify-center gap-2 rounded-full bg-white px-6 ${c ? "py-2.5 text-sm" : "py-3 text-base"} font-black text-[#06C755] shadow-md`}>
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-5 w-5 shrink-0">
              <path d="M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314" />
            </svg>
            LINEで相談する
          </span>
        </div>
        <Image
          src={lineQrSrc}
          alt="LINE QRコード"
          width={100}
          height={100}
          className={`hidden lg:block ${line.qrClass}`}
        />
      </a>
      {formAsSecondaryButton ? (
        // LINE が主で、フォームは LINE のハードルが高い人の控え。塗りの LINE ボタンより一段弱い白枠のボタンにする
        <div
          className={
            c
              ? "flex flex-wrap items-center justify-center gap-x-5 px-6 pb-3 lg:flex-col lg:items-start lg:gap-x-0 lg:px-8 lg:pb-6 lg:-mt-1"
              : "flex flex-col items-center px-6 md:px-8 pb-6 -mt-1 lg:items-start"
          }
        >
          <Link
            href={NOBILVA_CONTACT_FORM_PATH}
            data-track-cta={`${trackPrefix}-form`}
            className={
              c
                ? "py-2.5 text-sm font-bold text-white underline underline-offset-4 transition-colors lg:inline-flex lg:w-full lg:max-w-[320px] lg:items-center lg:justify-center lg:rounded-full lg:border-2 lg:border-white lg:px-6 lg:text-base lg:no-underline lg:hover:bg-white/10"
                : "inline-flex w-full max-w-[320px] items-center justify-center rounded-full border-2 border-white px-6 py-2.5 text-base font-bold text-white transition-colors hover:bg-white/10"
            }
          >
            フォームで質問する
          </Link>
          {/* Instagram の DM でも相談から面談の日程の調整までできる。LINE の面の中に、Instagram の色の小さなカードで添える */}
          {NOBILVA_INSTAGRAM_ENABLED && (
          <a
            href={NOBILVA_INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            data-track-cta={`${trackPrefix}-instagram`}
            style={
              c
                ? ({ "--ig-bg": INSTAGRAM_GRADIENT } as React.CSSProperties)
                : { background: INSTAGRAM_GRADIENT }
            }
            className={
              c
                ? "py-2.5 text-sm font-bold text-white underline underline-offset-4 transition-opacity hover:opacity-90 lg:mt-4 lg:flex lg:w-full lg:max-w-[320px] lg:items-center lg:gap-3 lg:rounded-xl lg:px-4 lg:py-3 lg:font-normal lg:no-underline lg:shadow-md lg:[background:var(--ig-bg)]"
                : "mt-4 flex w-full max-w-[320px] items-center gap-3 rounded-xl px-4 py-3 text-white shadow-md transition-opacity hover:opacity-90"
            }
          >
            {c && <span className="lg:hidden">Instagram の DM で相談する</span>}
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              aria-hidden="true"
              className={`h-7 w-7 shrink-0 ${c ? "hidden lg:block" : ""}`}
            >
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
            </svg>
            <span className={`${c ? "hidden lg:flex" : "flex"} min-w-0 flex-1 flex-col gap-0.5 text-left`}>
              <span className="text-sm md:text-base font-black leading-snug [word-break:auto-phrase]">{NOBILVA_INSTAGRAM_CTA.title}</span>
              <span className="text-xs leading-relaxed text-white/90 [word-break:auto-phrase]">{NOBILVA_INSTAGRAM_CTA.body}</span>
              <span className="mt-0.5 text-xs font-bold">
                {NOBILVA_INSTAGRAM_CTA.handle} <span aria-hidden="true">→</span>
              </span>
            </span>
          </a>
          )}
        </div>
      ) : (
      <Link
        href={NOBILVA_CONTACT_FORM_PATH}
        data-track-cta={`${trackPrefix}-form`}
        className="flex items-center justify-between gap-3 border-t border-white/30 px-6 md:px-8 py-3.5 text-sm md:text-base font-bold text-white hover:bg-[#05b34c] transition-colors"
      >
        フォームで質問する
        <span aria-hidden="true">→</span>
      </Link>
      )}
      </div>
      )}
    </div>
  );
}
