import { Link } from '../router';
import { SiteHeader } from '../components/SiteHeader';
import './home.css';

const CONTACT_EMAIL = 'faultline.audit@gmail.com';

export function Privacy() {
  return (
    <div className="hm hm-privacy">
      <SiteHeader />
      <main>
        <section className="hero">
          <div className="hero-grid">
            <div className="hero-copy">
              <div className="eyebrow"><span className="eyebrow-idx">Privacy</span>Data handling</div>
              <h1>Privacy policy.</h1>
              <p className="page-lede">
                The interactive demo runs in your browser. When you submit the pilot intake form,
                the information you provide is sent to Web3Forms to deliver your request.
              </p>
            </div>
          </div>
        </section>

        <section className="section" style={{ paddingBlock: '40px' }}>
          <div className="wrap">
            <div className="sec-head">
              <div className="sec-num">Pilot form</div>
              <h2 className="sec-title">Information sent to Web3Forms</h2>
            </div>
            <p className="sec-desc">
              The pilot intake sends the company name, work email, selected asset class, languages,
              deployment preference and request subject to Web3Forms using a configured access key.
              Web3Forms processes the submission under its own privacy policy. The site does not
              store submissions in its own database.
            </p>
          </div>
        </section>

        <section className="section" style={{ paddingBlock: '40px' }}>
          <div className="wrap">
            <div className="sec-head">
              <div className="sec-num">Browser storage</div>
              <h2 className="sec-title">Cookies and preferences</h2>
            </div>
            <p className="sec-desc">
              The site stores a local preference for layout direction (LTR/RTL) in your browser.
              The client-side demo uses prepared examples; it does not call a live model.
            </p>
          </div>
        </section>

        <section className="section" style={{ paddingBlock: '40px' }}>
          <div className="wrap">
            <div className="sec-head">
              <div className="sec-num">Requests</div>
              <h2 className="sec-title">Questions or deletion requests</h2>
            </div>
            <p className="sec-desc">
              To request deletion of a pilot form submission or ask about your information, email{' '}
              <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. You can also contact Web3Forms
              about information it processes under its own privacy policy. See the{' '}
              <Link to="/pilot">pilot page</Link> for the intake form.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
