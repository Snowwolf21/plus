import Link from "next/link";
import { PlusLogo } from "@/components/plus-logo";

export default function Home() {
  return (
    <main className="landing">
      <header className="landing-header">
        <Link aria-label="Plus home" className="brand-link" href="/">
          <PlusLogo />
        </Link>
        <Link className="text-link" href="/workspace">
          Open workspace <span aria-hidden="true">↗</span>
        </Link>
      </header>

      <section className="landing-hero">
        <div className="landing-copy">
          <h1>From first brief to final print.</h1>
          <p className="landing-description">
            Plus keeps customer orders, design work and print production moving
            in one clear line.
          </p>
          <div className="landing-actions">
            <Link className="button button--primary button--large" href="/workspace">
              Preview the workspace
              <span aria-hidden="true">↗</span>
            </Link>
            <p>Explore the CEO, manager, designer and operator views.</p>
          </div>
        </div>

        <div aria-label="A print job moving through the workflow" className="landing-art">
          <div className="art-topline">
            <span>Production flow</span>
            <span className="art-live"><span /> Live view</span>
          </div>
          <div className="art-ticket">
            <div className="ticket-heading">
              <div>
                <span className="ticket-reference">TASK PLS-2084</span>
                <h2>Northline Coffee</h2>
              </div>
              <span className="ticket-symbol" aria-hidden="true">+</span>
            </div>
            <div className="ticket-specs">
              <span>Flyers</span>
              <span>5 × 7 in</span>
              <span>2,500 copies</span>
            </div>
            <div className="ticket-progress">
              <span className="progress-step progress-step--done"><i /></span>
              <span className="progress-line progress-line--done" />
              <span className="progress-step progress-step--current"><i /></span>
              <span className="progress-line" />
              <span className="progress-step"><i /></span>
            </div>
            <div className="ticket-stages">
              <span>Order received</span>
              <span className="ticket-current">Design in progress</span>
              <span>Print queue</span>
            </div>
          </div>
          <div className="art-footer">
            <span className="avatar-stack" aria-hidden="true">
              <i>JL</i><i>MC</i><i>AR</i>
            </span>
            <span>One shared job record. Clear handoffs.</span>
          </div>
          <span aria-hidden="true" className="registration-mark registration-mark--one" />
          <span aria-hidden="true" className="registration-mark registration-mark--two" />
        </div>
      </section>

      <section aria-label="How Plus supports print production" className="landing-flow">
        <div>
          <h2>Capture the brief</h2>
          <p>Record the customer, format, quantity and due date once.</p>
        </div>
        <div>
          <h2>Move through design</h2>
          <p>Give designers a queue with the details they need to prepare artwork.</p>
        </div>
        <div>
          <h2>Send it to print</h2>
          <p>Operators receive print-ready jobs and close the loop when work is done.</p>
        </div>
      </section>

      <footer className="landing-footer">
        <PlusLogo compact />
        <span>Built for the people who make print happen.</span>
      </footer>
    </main>
  );
}
