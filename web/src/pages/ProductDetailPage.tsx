import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Calendar,
  CheckCircle,
  Layers,
  MessageCircle,
  Ruler,
  ShieldCheck,
  Shirt,
  ShoppingCart,
  Star,
  Store,
  Zap,
} from 'lucide-react';
import { cartApi, productsApi } from '../api/services';
import { Button } from '../components/Button';
import { setCart } from '../store/cartSlice';
import type { RootState } from '../store';
import type { Product } from '../types';

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const productId = Number(id);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((s: RootState) => s.auth.user);
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (productId) productsApi.get(productId).then(({ data }) => setProduct(data));
  }, [productId]);

  const addToCart = async () => {
    if (!user || user.role !== 'buyer') {
      alert('Please sign in as a buyer to add to cart.');
      return;
    }
    setLoading(true);
    try {
      const { data } = await cartApi.updateItem(productId, 1);
      dispatch(setCart(data));
      alert('Item added to cart.');
    } catch {
      alert('Could not add to cart.');
    } finally {
      setLoading(false);
    }
  };

  if (!product) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem' }}>
        <div className="spinner" style={{ margin: '0 auto' }} />
      </div>
    );
  }

  const imageUri = product.primary_image || product.images?.[0]?.image;

  return (
    <div className="product-detail-grid">
      <div>
        {imageUri ? (
          <img src={imageUri} alt={product.title} className="detail-image" />
        ) : (
          <div className="product-placeholder detail-image" style={{ height: 400 }}>
            <Shirt size={64} />
          </div>
        )}
      </div>

      <div>
        <h1 className="page-title">{product.title}</h1>
        <p className="detail-price">{product.price} ETB</p>

        <div className="badges">
          {product.seller_verified && (
            <span className="badge badge-success"><CheckCircle size={12} /> Verified</span>
          )}
          {product.negotiable && (
            <span className="badge badge-accent"><MessageCircle size={12} /> Negotiable</span>
          )}
          {product.is_preorder_only && (
            <span className="badge badge-gold"><Calendar size={12} /> Pre-order</span>
          )}
        </div>

        <div className="card" style={{ marginBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div className="menu-icon"><Store size={20} /></div>
            <div style={{ flex: 1 }}>
              <strong>{product.seller_profile?.shop_name || product.seller_name}</strong>
              {product.seller_profile?.stall_location && (
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  {product.seller_profile.stall_location}
                </p>
              )}
            </div>
            {product.seller_rating && (
              <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <Star size={14} color="#D4A843" />
                <strong>{product.seller_rating}</strong>
              </span>
            )}
          </div>
        </div>

        {(product.fabric || product.sizes?.length) ? (
          <div className="card" style={{ marginBottom: '1rem' }}>
            {product.fabric && (
              <p style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <Layers size={18} color="var(--accent)" /> Fabric: {product.fabric}
              </p>
            )}
            {product.sizes?.length ? (
              <p style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Ruler size={18} color="var(--accent)" /> Sizes: {product.sizes.join(', ')}
              </p>
            ) : null}
          </div>
        ) : null}

        <h3 style={{ fontFamily: 'var(--font-heading)', color: 'var(--primary)', marginBottom: '0.5rem' }}>Description</h3>
        <p style={{ marginBottom: '1rem', lineHeight: 1.6 }}>{product.description}</p>

        <div className="card" style={{ background: 'var(--success-soft)', borderColor: 'var(--success)', marginBottom: '1.5rem' }}>
          <p style={{ display: 'flex', gap: '0.5rem', color: 'var(--success)', fontSize: '0.9rem' }}>
            <ShieldCheck size={18} />
            7-day return policy for damaged or mismatched items.
          </p>
        </div>

        {user?.role === 'buyer' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {product.negotiable && (
              <Link to={`/negotiation/${product.id}`}>
                <Button variant="secondary" icon={MessageCircle}>Negotiate Price</Button>
              </Link>
            )}
            {product.is_preorder_only ? (
              <Link to={`/preorder/${product.id}`}>
                <Button icon={Calendar}>Request Pre-order</Button>
              </Link>
            ) : (
              <>
                <Button icon={ShoppingCart} onClick={addToCart} loading={loading}>Add to Cart</Button>
                <Button
                  variant="accent"
                  icon={Zap}
                  onClick={async () => {
                    await addToCart();
                    navigate('/checkout');
                  }}
                  loading={loading}
                >
                  Buy Now
                </Button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
