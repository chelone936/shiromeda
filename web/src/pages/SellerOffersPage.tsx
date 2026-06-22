import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, User } from 'lucide-react';
import { negotiationsApi, unwrapList } from '../api/services';
import { EmptyState } from '../components/EmptyState';
import type { NegotiationThread } from '../types';

export default function SellerOffersPage() {
  const [threads, setThreads] = useState<NegotiationThread[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await negotiationsApi.list();
      setThreads(unwrapList(data));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <>
      <h1 className="page-title">Incoming Offers</h1>
      <p className="page-subtitle">Negotiation requests from buyers</p>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '2rem' }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
      ) : threads.length === 0 ? (
        <EmptyState icon={MessageCircle} title="No incoming offers" message="Negotiation requests from buyers will appear here." />
      ) : (
        threads.map((item) => (
          <Link
            key={item.id}
            to={`/negotiation/${item.product.id}/${item.id}`}
            className="card"
            style={{ display: 'block' }}
          >
            <strong style={{ color: 'var(--primary)' }}>{item.product.title}</strong>
            <p style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              <User size={14} /> {item.buyer_username}
            </p>
            <p style={{ color: 'var(--accent)', fontWeight: 700, fontSize: '0.8rem', marginTop: '0.5rem' }}>{item.status.toUpperCase()}</p>
            {item.offers.length > 0 && (
              <p style={{ marginTop: 4 }}>Latest offer: {item.offers[item.offers.length - 1].amount} ETB</p>
            )}
          </Link>
        ))
      )}
    </>
  );
}
