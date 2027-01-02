import { Pricing, Faq } from '../components/Pricing';
import { FinalCta } from '../components/FinalCta';
import { SiteHeader } from '../components/SiteHeader';
import './home.css';

export function PricingPage() {
  return (
    <div className="hm hm-pricing">
      <SiteHeader />
      <main className="pricing-top">
        <Pricing />
        <Faq />
        <FinalCta />
      </main>
    </div>
  );
}
