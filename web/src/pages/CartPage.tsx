import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { CheckCircle, Minus, Plus, ShoppingCart } from 'lucide-react';
import { cartApi } from '../api/services';
import { loadCartCache } from '../utils/storage';
import { Button } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import { setCart } from '../store/cartSlice';
import type { RootState } from '../store';

export default function CartPage() {
  const dispatch = useDispatch();
  const cart = useSelector((s: RootState) => s.cart.cart);
  const user = useSelector((s: RootState) => s.auth.user);
  const [loading, setLoading] = useState(false);

  const loadCart = useCallback(async () => {
    if (user?.role !== 'buyer') return;
    try {
      const { data } = await cartApi.get();
      dispatch(setCart(data));
    } catch {
      const cached = loadCartCache<typeof cart>();
      dispatch(setCart(cached));
    }
  }, [dispatch, user]);

  useEffect(() => { loadCart(); }, [loadCart]);

  const updateQty = async (productId: number, quantity: number) => {
    setLoading(true);
    try {
      const { data } = await cartApi.updateItem(productId, quantity);
      dispatch(setCart(data));
    } catch {
      alert('Could not update cart.');
    } finally {
      setLoading(false);
    }
  };

  if (user?.role !== 'buyer') {
    return <EmptyState icon={ShoppingCart} title="Buyer account required" message="Sign in as a buyer to use the cart." />;
  }

  const items = cart?.items ?? [];

  return (
    <>
      <h1 className="page-title">Your Cart</h1>
      <p className="page-subtitle">{items.length} item{items.length !== 1 ? 's' : ''}</p>

      {items.length === 0 ? (
        <EmptyState icon={ShoppingCart} title="Your cart is empty" message="Browse the catalog and add items to get started." />
      ) : (
        <>
          {items.map((item) => (
            <div key={item.id} className="card cart-item">
              <strong>{item.product.title}</strong>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{item.product.seller_name}</p>
              <p style={{ color: 'var(--accent)', fontWeight: 600 }}>{item.unit_price} ETB each</p>
              {item.negotiated_price && (
                <p style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--success)', fontSize: '0.85rem' }}>
                  <CheckCircle size={14} /> Negotiated price applied
                </p>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div className="qty-control">
                  <button type="button" className="qty-btn" onClick={() => updateQty(item.product.id, item.quantity - 1)}>
                    <Minus size={18} />
                  </button>
                  <span style={{ fontWeight: 700, minWidth: 28, textAlign: 'center' }}>{item.quantity}</span>
                  <button type="button" className="qty-btn" onClick={() => updateQty(item.product.id, item.quantity + 1)}>
                    <Plus size={18} />
                  </button>
                </div>
                <strong style={{ fontFamily: 'var(--font-heading)', fontSize: '1.15rem', color: 'var(--primary)' }}>
                  {item.line_total} ETB
                </strong>
              </div>
            </div>
          ))}

          <div className="cart-footer" style={{ borderRadius: 'var(--radius-lg)', marginTop: '1rem' }}>
            <div className="fee-row">
              <span>Subtotal</span>
              <strong style={{ fontFamily: 'var(--font-heading)', fontSize: '1.25rem' }}>{cart?.subtotal} ETB</strong>
            </div>
            <Link to="/checkout">
              <Button icon={ShoppingCart} loading={loading} style={{ marginTop: '0.75rem' }}>
                Proceed to Checkout
              </Button>
            </Link>
          </div>
        </>
      )}
    </>
  );
}
