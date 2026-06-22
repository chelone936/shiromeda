import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  CheckCircle,
  Clock,
  MessageCircle,
  Package,
  Plane,
  XCircle,
} from 'lucide-react';
import { ordersApi, unwrapList } from '../api/services';
import { EmptyState } from '../components/EmptyState';
import type { RootState } from '../store';
import type { Order } from '../types';

const STATUS_CONFIG: Record<string, { color: string; bg: string; icon: typeof Clock }> = {
  placed: { color: '#D4A843', bg: '#fff8e7', icon: Clock },
  confirmed: { color: '#C4622D', bg: '#fdeee6', icon: CheckCircle },
  shipped: { color: '#1B2A4A', bg: '#f3ede6', icon: Plane },
  delivered: { color: '#16a34a', bg: '#dcfce7', icon: Package },
  completed: { color: '#16a34a', bg: '#dcfce7', icon: CheckCircle },
  cancelled: { color: '#dc2626', bg: '#fee2e2', icon: XCircle },
};

export default function OrdersPage() {
  const user = useSelector((s: RootState) => s.auth.user);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await ordersApi.list();
      setOrders(unwrapList(data));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <>
      <h1 className="page-title">Orders</h1>
      <p className="page-subtitle">Your order history</p>

      {user?.role === 'seller' && (
        <Link
          to="/seller/offers"
          className="card"
          style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'var(--gold-soft)', marginBottom: '1rem' }}
        >
          <MessageCircle size={20} color="var(--primary)" />
          <strong style={{ flex: 1 }}>View incoming offers</strong>
        </Link>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '2rem' }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
      ) : orders.length === 0 ? (
        <EmptyState icon={Package} title="No orders yet" message="Your order history will appear here." />
      ) : (
        orders.map((item) => {
          const cfg = STATUS_CONFIG[item.status] || STATUS_CONFIG.placed;
          const Icon = cfg.icon;
          return (
            <Link key={item.id} to={`/orders/${item.id}`} className="card" style={{ display: 'block' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <strong style={{ fontFamily: 'var(--font-heading)', color: 'var(--primary)' }}>Order #{item.id}</strong>
                <span className="status-pill" style={{ background: cfg.bg, color: cfg.color }}>
                  <Icon size={12} /> {item.status.toUpperCase()}
                </span>
              </div>
              <p style={{ fontFamily: 'var(--font-heading)', fontSize: '1.15rem', color: 'var(--accent)', fontWeight: 700 }}>{item.total} ETB</p>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{new Date(item.created_at).toLocaleDateString()}</p>
              <p style={{ marginTop: '0.5rem', fontSize: '0.9rem' }}>{item.items.map((i) => i.product_title).join(', ')}</p>
            </Link>
          );
        })
      )}
    </>
  );
}
