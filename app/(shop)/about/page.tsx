import { BrandLogo } from "@/components/BrandLogo";

export const metadata = { title: "About — Zapo Store" };

export default function AboutPage() {
  return (
    <div className="page">
      <div className="page-head page-head-branded" data-reveal="fade">
        <BrandLogo className="brand-emblem" alt="Zapo Store logo" size={96} />
        <div>
          <h1><span className="title-accent">About</span> Zapo Store</h1>
          <p>We put together robotics kits that end in a working project, not a box of loose parts.</p>
        </div>
      </div>
      <div className="stack">
        <div className="glass panel" data-reveal="up">
          <h2 className="section-title"><span className="title-accent">Built</span> for the first build</h2>
          <p className="muted" style={{ maxWidth: "62ch", lineHeight: 1.75, fontSize: "0.9rem" }}>
            Each kit is selected around one finished project. The components, guide and difficulty level are listed up front, so you know what you are building before you order.
          </p>
        </div>
        <div className="two-col">
          <div className="glass panel" data-reveal="up">
            <h2 className="section-title"><span className="title-accent">Where</span> we are</h2>
            <div className="info-row"><span>Base</span><strong>Alappuzha, Kerala</strong></div>
            <div className="info-row"><span>Delivery</span><strong>Within Kerala only</strong></div>
          </div>
          <div className="glass panel" data-reveal="right">
            <h2 className="section-title"><span className="title-accent">Reach</span> us</h2>
            <div className="info-row"><span>Email</span><a href="mailto:zapolabs@gmail.com">zapolabs@gmail.com</a></div>
            <div className="info-row"><span>Orders</span><strong>From your profile</strong></div>
          </div>
        </div>
      </div>
    </div>
  );
}
