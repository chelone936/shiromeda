import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { productsApi, unwrapList } from '../api/services';
import { ProductCard } from '../components/ProductCard';
import { EmptyState } from '../components/EmptyState';
import { SearchBar } from '../components/SearchBar';
import type { Product } from '../types';

export default function CatalogPage() {
  const [searchParams] = useSearchParams();
  const initialSearch = searchParams.get('search') || '';
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState(initialSearch);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (query: string) => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (query) params.search = query;
      const { data } = await productsApi.list(params);
      setProducts(unwrapList(data));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(initialSearch); }, [initialSearch, load]);

  return (
    <>
      <h1 className="page-title">Catalog</h1>
      <p className="page-subtitle">Browse traditional Ethiopian clothing from Shiro Meda sellers</p>

      <div style={{ marginBottom: '1.5rem' }}>
        <SearchBar
          placeholder="Search kemis, fabric, seller..."
          value={search}
          onChange={setSearch}
          onSearch={() => load(search)}
        />
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '2rem' }}>
          <div className="spinner" style={{ margin: '0 auto' }} />
        </div>
      ) : products.length === 0 ? (
        <EmptyState icon={Search} title="No products found" message="Try a different search term." />
      ) : (
        <div className="product-grid">
          {products.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </>
  );
}
