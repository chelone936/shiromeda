import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ArrowRight, MapPin } from 'lucide-react';
import { ordersApi } from '../api/services';
import { Button } from '../components/Button';
import { OrderTimeline } from '../components/OrderTimeline';
import type { RootState } from '../store';
import type { Order } from '../types';

const NEXT_STATUS: Record<string, string> = {
  placed: 'confirmed',
  confirmed: 'shipped',
  shipped: 'delivered',
  delivered: 'completed',
};

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const orderId = Number(id);
  const user = useSelector((s: RootState) => s.auth.user);
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);

  const load = () => ordersApi.get(orderId).then(({ data }) => setOrder(data));

  useEffect(() => { load(); }, [orderId]);

  const advanceStatus = async () => {
    if (!order) return;
    const next = NEXT_STATUS[order.status];
    if (!next) return;
    setLoading(true);
    try {
      await ordersApi.updateStatus(orderId, next, `Status updated to ${next}`);
      await load();
    } catch {
      alert('Could not update order status.');
    } finally {
      setLoading(false);
    }
  };

  if (!order) {
    return <div style={{ textAlign: 'center', padding: '3rem' }}><div className="spinner" style={{ margin: '0 auto' }} /></div>;
  }

  const canAdvance = (user?.role === 'seller' || user?.role === 'admin') && NEXT_STATUS[order.status];

  return (
    <>
      <h1 className="page-title">Order #{order.id}</h1>
      <p className="page-subtitle">Status: {order.status}</p>

      <OrderTimeline history={order.status_history} currentStatus={order.status} />

      <h3 style={{ fontFamily: 'var(--font-heading)', color: 'var(--primary)', margin: '1.5rem 0 0.75rem' }}>Items</h3>
      {order.items.map((item) => (
        <div key={item.id} className="card">
          <strong>{item.product_title}</strong>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 4 }}>
            {item.quantity} × {item.unit_price} ETB = {item.line_total} ETB
          </p>
        </div>
      ))}

      <h3 style={{ fontFamily: 'var(--font-heading)', color: 'var(--primary)', margin: '1.5rem 0 0.75rem' }}>Delivery</h3>
      <div className="card" style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
        <MapPin size={20} color="var(--accent)" />
        <span>{order.delivery_address}, {order.delivery_city}</span>
      </div>

      <h3 style={{ fontFamily: 'var(--font-heading)', color: 'var(--primary)', margin: '1.5rem 0 0.75rem' }}>Payment summary</h3>
      <div className="card">
        <div className="fee-row"><span>Subtotal</span><span>{order.subtotal} ETB</span></div>
        <div className="fee-row"><span>Commission</span><span>{order.commission} ETB</span></div>
        <div className="fee-row"><span>Delivery</span><span>{order.delivery_fee} ETB</span></div>
        <div className="fee-row fee-total"><span>Total</span><span>{order.total} ETB</span></div>
      </div>

      {canAdvance && (
        <Button icon={ArrowRight} onClick={advanceStatus} loading={loading} style={{ marginTop: '1.5rem' }}>
          Mark as {NEXT_STATUS[order.status]}
        </Button>
      )}
    </>
  );
}
