import { Layout } from 'website/components/Layout';
import { Hero } from 'website/components/Hero';
import { TrustSection } from 'website/components/TrustSection';
import { ProblemSection } from 'website/components/Basic-Features';
import { StatsStrip } from 'website/components/Plaform-Milstones';
import { HowItWork } from 'website/components/How-it-Work';
import { FeatureGrid } from 'website/components/Advance-Features';
import { FieldMapping } from 'website/components/FieldMapping';
import { ProfileSwitcher } from 'website/components/ProfileSwitcher';
import { SecuritySection } from 'website/components/SecuritySection';
import { UseCases } from 'website/components/use-cases';
import { SpeedSection } from 'website/components/SpeedSection';
import { TestimonialsSection } from 'website/components/TestimonialsSection';
import { Pricing } from 'website/components/pricing-section';
import { FAQ } from 'website/components/FAQ';
import { CallTOACtion } from 'website/components/call-to-action';

function Home() {
  return (
    <div className="bg-dc-bg min-h-screen text-dc-text selection:bg-dc-accent-2 selection:text-white">
      <Layout>
        <Hero />
        <TrustSection />
        {/* <ProblemSection /> */}
        {/*<StatsStrip /> */}
        <HowItWork />
        <FeatureGrid />
        <FieldMapping />
        {/*<ProfileSwitcher />*/}
        <SecuritySection />
        {/*<UseCases />*/}
        {/*<SpeedSection />*/}
        {/*<TestimonialsSection />*/}
        <Pricing />
        <FAQ />
        <CallTOACtion />
      </Layout>
    </div>
  );
}

export { Home };
