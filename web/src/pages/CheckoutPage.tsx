import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { CheckCircle, Lock, Wallet } from 'lucide-react';
import { authApi, ordersApi } from '../api/services';
import { Button } from '../components/Button';
import { clearCart } from '../store/cartSlice';
import type { RootState } from '../store';
import type { Address } from '../types';

const COMMISSION_RATE = 0.08;
const DELIVERY_FEE = 150;

export default function CheckoutPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const cart = useSelector((s: RootState) => s.cart.cart);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    authApi.addresses().then(({ data }) => {
      const list = Array.isArray(data) ? data : [];
      setAddresses(list);
      const defaultAddr = list.find((a) => a.is_default) || list[0];
      if (defaultAddr) setSelectedAddressId(defaultAddr.id);
    }).catch(() => {});
  }, []);

  const subtotal = parseFloat(cart?.subtotal || '0');
  const commission = Math.round(subtotal * COMMISSION_RATE * 100) / 100;
  const total = subtotal + commission + DELIVERY_FEE;

  const placeOrder = async () => {
    if (!selectedAddressId) {
      alert('Please add a delivery address in your account.');
      return;
    }
    setLoading(true);
    try {
      const { data } = await ordersApi.create({ address_id: selectedAddressId, notes });
      dispatch(clearCart());
      navigate(`/orders/${data.id}`, { replace: true });
    } catch {
      alert('Could not place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <h1 className="page-title">Checkout</h1>
      <p className="page-subtitle">Review your order and delivery details</p>

      <h3 style={{ fontFamily: 'var(--font-heading)', color: 'var(--primary)', marginBottom: '0.75rem' }}>Delivery address</h3>
      {addresses.length === 0 ? (
        <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>No saved addresses. Add one via the API or seed data.</p>
      ) : (
        addresses.map((addr) => (
          <button
            key={addr.id}
            type="button"
            className={`btn ${selectedAddressId === addr.id ? 'btn-primary' : 'btn-outline'}`}
            style={{ marginBottom: '0.5rem', textAlign: 'left', justifyContent: 'flex-start' }}
            onClick={() => setSelectedAddressId(addr.id)}
          >
            {addr.label}: {addr.street}, {addr.city}
          </button>
        ))
      )}

      <div className="form-group" style={{ marginTop: '1rem' }}>
        <label>Order notes</label>
        <textarea className="textarea" placeholder="Optional delivery instructions" value={notes} onChange={(e) => setNotes(e.target.value)} />
      </div>

      <h3 style={{ fontFamily: 'var(--font-heading)', color: 'var(--primary)', margin: '1.5rem 0 0.75rem' }}>Fee breakdown</h3>
      <div className="card">
        <div className="fee-row"><span>Items subtotal</span><span>{subtotal.toFixed(2)} ETB</span></div>
        <div className="fee-row"><span>Commission ({COMMISSION_RATE * 100}%)</span><span>{commission.toFixed(2)} ETB</span></div>
        <div className="fee-row"><span>Delivery fee</span><span>{DELIVERY_FEE.toFixed(2)} ETB</span></div>
        <div className="fee-row fee-total"><span>Total</span><span>{total.toFixed(2)} ETB</span></div>
      </div>

      <div className="card" style={{ marginTop: '1rem', display: 'flex', gap: '0.75rem', alignItems: 'center', background: 'var(--surface-muted)' }}>
        <Wallet size={20} color="var(--text-secondary)" />
        <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          Pay on delivery — Chapa payments coming in Phase 2
        </span>
      </div>

      <p style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, margin: '1rem 0', color: 'var(--success)' }}>
        <Lock size={16} /> Secure checkout
      </p>

      <Button icon={CheckCircle} onClick={placeOrder} loading={loading}>Place Order</Button>
    </>
  );
}
