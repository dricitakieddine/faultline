import { Link } from '../router';
import { ArrowRight } from '../components/Icons';

export function NotFound() {
  return (
    <section className="page-head not-found">
      <div className="container">
        <div className="eyebrow">
          <span className="eyebrow-idx">(404)</span>
          Route not found
        </div>
        <h1>That line is not on the schematic.</h1>
        <p className="page-lede">
          The page you asked for does not exist. Open the workbench or return to the home page.
        </p>
        <div className="page-actions">
          <Link to="/workbench" className="btn btn-primary">
            Open the workbench
            <ArrowRight size={16} />
          </Link>
          <Link to="/" className="btn btn-outline">
            Back to home
          </Link>
        </div>
      </div>
    </section>
  );
}
