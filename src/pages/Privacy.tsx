export function Privacy() {
  return (
    <div className="workbench-page">
      <header className="page-head workbench-head">
        <div className="container">
          <div className="eyebrow">
            <span className="eyebrow-idx">Privacy</span>
            Data handling
          </div>
          <h1>Privacy policy.</h1>
          <p className="page-lede">
            The public demo runs entirely in your browser. No audit data, case inputs or model
            outputs are sent to a server by this site.
          </p>
        </div>
      </header>

      <div className="container wb-panel-inner">
        <section className="section" style={{ paddingBlock: '40px' }}>
          <h2>What we collect</h2>
          <p>
            The public demo collects no personal data during normal browsing. If you submit the
            audit intake form on the pilot page and a Web3Forms access key is configured, the
            submitted fields (company, email, asset class, languages, deployment preference) are
            delivered to Web3Forms under their own privacy policy. Without a configured key, the
            form stays in local demo mode and nothing is sent or stored.
          </p>
        </section>

        <section className="section" style={{ paddingBlock: '40px' }}>
          <h2>Cookies and storage</h2>
          <p>
            Only a local preference for layout direction (LTR/RTL) is stored in your browser. No
            tracking cookies are set by this site.
          </p>
        </section>

        <section className="section" style={{ paddingBlock: '40px' }}>
          <h2>Contact</h2>
          <p>Questions about data handling: use the audit intake form on the pilot page.</p>
        </section>
      </div>
    </div>
  );
}
