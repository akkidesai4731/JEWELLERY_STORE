import { Instagram, Facebook, Mail } from "lucide-react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer" id="contact">
      <div className="container footer-grid">
        <div>
          <Link to="/" className="brand footer-brand">
            <span className="brand-mark">✺</span><span className="brand-name">D'Tarang</span>
            <span className="brand-subtitle">FINE JEWELLERY</span>
          </Link>
          <p className="footer-copy">Jewellery that celebrates your story, crafted for the moments you treasure.</p>
        </div>
        <div><h4>Explore</h4><Link to="/collections">All Collections</Link><a href="#about">Our Story</a><a href="#offers">Offers</a></div>
        <div><h4>Customer Care</h4><a href="#shipping">Shipping & Returns</a><a href="#care">Jewellery Care</a><a href="#help">Contact Us</a></div>
        <div><h4>Stay Connected</h4><p>Receive collection updates and special offers.</p><div className="socials"><a href="#instagram" aria-label="Instagram"><Instagram size={18}/></a><a href="#facebook" aria-label="Facebook"><Facebook size={18}/></a><a href="mailto:hello@dtarang.example" aria-label="Email"><Mail size={18}/></a></div></div>
      </div>
      <div className="container footer-bottom"><span>© 2026 D'Tarang Fine Jewellery. Demo storefront.</span><span>Privacy · Terms</span></div>
    </footer>
  );
}
