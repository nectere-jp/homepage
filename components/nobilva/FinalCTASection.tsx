import { Section } from "./Section";
import { CTABanner } from "./CTABanner";

interface FinalCTASectionProps {
  diagnosisHref?: string;
  onCTAClick?: () => void;
  onLineClick?: () => void;
  hideLine?: boolean;
  monitorTeamBadge?: boolean;
  hideMonthlyLimit?: boolean;
  /** フォームを文字リンクにする（サービスページだけ） */
  formAsTextLink?: boolean;
}

export function FinalCTASection({
  diagnosisHref,
  onCTAClick,
  onLineClick,
  hideLine,
  monitorTeamBadge,
  hideMonthlyLimit,
  formAsTextLink,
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
        formAsTextLink={formAsTextLink}
      />
    </Section>
  );
}
