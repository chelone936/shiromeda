import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MessageCircle, Plane, ShieldCheck, Shirt } from 'lucide-react';
import { productsApi, unwrapList } from '../api/services';
import { ProductCard } from '../components/ProductCard';
import { EmptyState } from '../components/EmptyState';
import { SearchBar } from '../components/SearchBar';
import type { Product } from '../types';

export default function HomePage() {
  const navigate = useNavigate();
  const [featured, setFeatured] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const { data } = await productsApi.list({ featured: 'true' });
      setFeatured(unwrapList(data));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const trustItems = [
    { icon: ShieldCheck, label: 'Verified sellers' },
    { icon: MessageCircle, label: 'Negotiate prices' },
    { icon: Plane, label: 'Diaspora delivery' },
  ];

  return (
    <>
      <section className="hero" style={{ margin: '0 -1rem 1.5rem', padding: '2.5rem 1rem 2rem' }}>
        <h1>Shiro Meda Connect</h1>
        <p>Authentic Habesha Kemis from Addis Ababa</p>
        <SearchBar
          placeholder="Search kemis, fabric, sellers..."
          value={search}
          onChange={setSearch}
          onSearch={() => navigate(`/catalog?search=${encodeURIComponent(search)}`)}
        />
        <div className="trust-chips">
          {trustItems.map(({ icon: Icon, label }) => (
            <span key={label} className="chip">
              <Icon size={16} color="#D4A843" />
              {label}
            </span>
          ))}
        </div>
      </section>

      <div className="section-header">
        <h2>Featured Collection</h2>
        <Link to="/catalog" className="link-accent">See all</Link>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '2rem' }}>
          <div className="spinner" style={{ margin: '0 auto' }} />
        </div>
      ) : featured.length === 0 ? (
        <EmptyState icon={Shirt} title="No featured products" message="Browse the catalog to discover items." />
      ) : (
        <div className="product-grid">
          {featured.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </>
  );
}
