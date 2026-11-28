import { ContactForm } from "@/components/ContactForm";
import { Icon } from "@/components/Icons";

export const metadata = { title: "Contact — Zapo Store" };

export default function ContactPage() {
  return (
    <div className="page">
      <div className="page-head" data-reveal="fade">
        <h1><span className="title-accent">Contact</span></h1>
        <p>Questions about a kit or an order? Send us a note.</p>
      </div>
      <div className="stack">
        <div className="glass panel" data-reveal="up">
          <div className="info-row">
            <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              <Icon name="mail" size={16} /> Email
            </span>
            <a href="mailto:zapolabs@gmail.com">zapolabs@gmail.com</a>
          </div>
        </div>
        <div data-reveal="up">
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
