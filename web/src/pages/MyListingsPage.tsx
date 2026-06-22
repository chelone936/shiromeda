import { useCallback, useEffect, useState } from 'react';
import { Grid } from 'lucide-react';
import { productsApi, unwrapList } from '../api/services';
import { ProductCard } from '../components/ProductCard';
import { EmptyState } from '../components/EmptyState';
import type { Product } from '../types';

export default function MyListingsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await productsApi.list({ mine: 'true' });
      setProducts(unwrapList(data));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <>
      <h1 className="page-title">My Listings</h1>
      <p className="page-subtitle">Products in your shop</p>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '2rem' }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
      ) : products.length === 0 ? (
        <EmptyState icon={Grid} title="No listings yet" message="Add your first product from the Account page." />
      ) : (
        <div className="product-grid">
          {products.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </>
  );
}
