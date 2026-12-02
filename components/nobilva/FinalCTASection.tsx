import { Section } from "./Section";
import { CTABanner } from "./CTABanner";

interface FinalCTASectionProps {
  diagnosisHref?: string;
  onCTAClick?: () => void;
  onLineClick?: () => void;
  hideLine?: boolean;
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
        monitorTeamBadge={monitorTeamBadge}
        hideMonthlyLimit={hideMonthlyLimit}
        formAsSecondaryButton={formAsSecondaryButton}
      />
    </Section>
  );
}
