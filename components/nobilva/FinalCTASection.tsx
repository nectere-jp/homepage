import { Section } from "./Section";
import { CTABanner } from "./CTABanner";

interface FinalCTASectionProps {
  diagnosisHref?: string;
  onCTAClick?: () => void;
  onLineClick?: () => void;
  hideLine?: boolean;
  lineHref?: string;
  lineQrSrc?: string;
  monitorTeamBadge?: boolean;
  hideMonthlyLimit?: boolean;
  /** フォームを白枠のボタンにする（サービスページだけ） */
  formAsSecondaryButton?: boolean;
}

export function FinalCTASection({
  diagnosisHref,
  onCTAClick,
  onLineClick,
  hideLine,
  lineHref,
  lineQrSrc,
  monitorTeamBadge,
  hideMonthlyLimit,
  formAsSecondaryButton,
}: FinalCTASectionProps = {}) {
  return (
    <Section>
      <CTABanner
        variant="final"
        diagnosisHref={diagnosisHref}
        onCTAClick={onCTAClick}
        onLineClick={onLineClick}
        hideLine={hideLine}
        lineHref={lineHref}
        lineQrSrc={lineQrSrc}
        monitorTeamBadge={monitorTeamBadge}
        hideMonthlyLimit={hideMonthlyLimit}
        formAsSecondaryButton={formAsSecondaryButton}
      />
    </Section>
  );
}
