import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  Globe,
  Handshake,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Shirt,
  Sparkles,
  Star,
  Store,
} from 'lucide-react';
import { productsApi, unwrapList } from '../api/services';
import { ProductCard } from '../components/ProductCard';
import type { Product } from '../types';
import '../styles/landing.css';

const FEATURES = [
  {
    icon: ShieldCheck,
    title: 'Verified Shiro Meda Sellers',
    desc: 'Shop from trusted tailors and stalls at Addis Ababa\'s famous traditional clothing market.',
  },
  {
    icon: MessageCircle,
    title: 'Negotiate Fair Prices',
    desc: 'Offer, counter-offer, and agree on a price — just like shopping in person at the market.',
  },
  {
    icon: Globe,
    title: 'Diaspora Delivery',
    desc: 'Order authentic Habesha Kemis from anywhere in the world with tracked delivery.',
  },
  {
    icon: Calendar,
    title: 'Custom Pre-orders',
    desc: 'Request bespoke garments tailored to your fabric, size, and occasion preferences.',
  },
];

const STEPS = [
  { num: '01', title: 'Browse & Discover', desc: 'Explore kemis, fabrics, and verified sellers from Shiro Meda Market.' },
  { num: '02', title: 'Negotiate or Order', desc: 'Make an offer, add to cart, or request a custom pre-order from tailors.' },
  { num: '03', title: 'Receive with Confidence', desc: 'Track your order from stall to doorstep with secure checkout.' },
];

export default function LandingPage() {
  const [featured, setFeatured] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const { data } = await productsApi.list({ featured: 'true' });
      setFeatured(unwrapList(data).slice(0, 4));
    } catch {
      setFeatured([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="landing">
      <header className="landing-header">
        <div className="landing-header-inner">
          <Link to="/" className="landing-logo">
            <span className="landing-logo-icon"><Shirt size={22} /></span>
            Shiro Meda Connect
          </Link>
          <nav className="landing-nav">
            <a href="#features">Features</a>
            <a href="#how-it-works">How it works</a>
            <a href="#collection">Collection</a>
          </nav>
          <div className="landing-header-actions">
            <Link to="/login" className="landing-btn-ghost">Sign In</Link>
            <Link to="/register" className="landing-btn-primary">Get Started</Link>
          </div>
        </div>
      </header>

      <section className="landing-hero">
        <div className="landing-hero-bg" aria-hidden />
        <div className="landing-container landing-hero-grid">
          <div className="landing-hero-content">
            <span className="landing-eyebrow">
              <Sparkles size={16} />
              Shiro Meda Market · Addis Ababa
            </span>
            <h1>
              Authentic Ethiopian clothing,
              <span className="landing-hero-accent"> delivered worldwide</span>
            </h1>
            <p className="landing-hero-lead">
              Connect with verified tailors at Shiro Meda. Browse Habesha Kemis, negotiate prices,
              and order traditional garments — whether you shop locally or from the diaspora.
            </p>
            <div className="landing-hero-cta">
              <Link to="/register" className="landing-btn-primary landing-btn-lg">
                Start Shopping <ArrowRight size={20} />
              </Link>
              <Link to="/login" className="landing-btn-outline landing-btn-lg">
                Sign In
              </Link>
            </div>
            <div className="landing-stats">
              <div className="landing-stat">
                <strong>50+</strong>
                <span>Verified sellers</span>
              </div>
              <div className="landing-stat">
                <strong>1000+</strong>
                <span>Garments listed</span>
              </div>
              <div className="landing-stat">
                <strong>15+</strong>
                <span>Countries served</span>
              </div>
            </div>
          </div>

          <div className="landing-hero-visual">
            <div className="landing-hero-card landing-hero-card-main">
              <div className="landing-hero-card-pattern" aria-hidden />
              <Shirt size={80} strokeWidth={1.2} className="landing-hero-shirt" />
              <p className="landing-hero-card-label">Classic Habesha Kemis</p>
              <p className="landing-hero-card-price">From 3,500 ETB</p>
            </div>
            <div className="landing-hero-float landing-hero-float-1">
              <ShieldCheck size={18} color="#16a34a" />
              <span>Verified seller</span>
            </div>
            <div className="landing-hero-float landing-hero-float-2">
              <Handshake size={18} color="#C4622D" />
              <span>Price negotiated</span>
            </div>
            <div className="landing-hero-float landing-hero-float-3">
              <Star size={18} color="#D4A843" fill="#D4A843" />
              <span>4.9 rating</span>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="landing-section">
        <div className="landing-container">
          <div className="landing-section-head">
            <span className="landing-eyebrow landing-eyebrow-dark">Why Shiro Meda Connect</span>
            <h2>Marketplace built for tradition & trust</h2>
            <p>Everything you need to shop Ethiopian clothing with confidence — online or abroad.</p>
          </div>
          <div className="landing-features">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <article key={title} className="landing-feature-card">
                <div className="landing-feature-icon"><Icon size={24} /></div>
                <h3>{title}</h3>
                <p>{desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="landing-section landing-section-muted">
        <div className="landing-container">
          <div className="landing-section-head">
            <span className="landing-eyebrow landing-eyebrow-dark">Simple process</span>
            <h2>How it works</h2>
            <p>From browsing to delivery in three easy steps.</p>
          </div>
          <div className="landing-steps">
            {STEPS.map((step) => (
              <div key={step.num} className="landing-step">
                <span className="landing-step-num">{step.num}</span>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="collection" className="landing-section">
        <div className="landing-container">
          <div className="landing-section-head landing-section-head-row">
            <div>
              <span className="landing-eyebrow landing-eyebrow-dark">Featured</span>
              <h2>From the market floor</h2>
              <p>Handpicked kemis and traditional garments from top Shiro Meda sellers.</p>
            </div>
            <Link to="/login" className="landing-link">
              View all <ArrowRight size={18} />
            </Link>
          </div>

          {loading ? (
            <div className="landing-loading"><div className="spinner" /></div>
          ) : featured.length > 0 ? (
            <div className="product-grid">
              {featured.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          ) : (
            <div className="landing-empty">
              <Shirt size={48} color="var(--accent)" />
              <p>Sign in to explore the full catalog</p>
              <Link to="/login" className="landing-btn-primary">Browse Catalog</Link>
            </div>
          )}
        </div>
      </section>

      <section className="landing-cta">
        <div className="landing-container landing-cta-inner">
          <div className="landing-cta-content">
            <Store size={32} color="var(--gold)" />
            <h2>Are you a Shiro Meda seller?</h2>
            <p>List your products, respond to negotiations, and reach customers across Ethiopia and the diaspora.</p>
            <Link to="/register" className="landing-btn-accent landing-btn-lg">
              Open Your Shop <ArrowRight size={20} />
            </Link>
          </div>
          <div className="landing-cta-map">
            <MapPin size={20} color="var(--gold)" />
            <span>Shiro Meda Market, Addis Ababa, Ethiopia</span>
          </div>
        </div>
      </section>

      <footer className="landing-footer">
        <div className="landing-container landing-footer-inner">
          <div className="landing-footer-brand">
            <Shirt size={20} />
            <span>Shiro Meda Connect</span>
          </div>
          <p>© {new Date().getFullYear()} Shiro Meda Connect. Authentic Habesha Kemis from Addis Ababa.</p>
          <div className="landing-footer-links">
            <Link to="/login">Sign In</Link>
            <Link to="/register">Register</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
