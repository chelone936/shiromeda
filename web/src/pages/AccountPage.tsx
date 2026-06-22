import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Calendar,
  CheckCircle,
  ChevronRight,
  Grid,
  LogOut,
  MessageCircle,
  PlusCircle,
} from 'lucide-react';
import { Button } from '../components/Button';
import { logout } from '../store/authSlice';
import type { RootState } from '../store';

function MenuItem({
  to,
  icon: Icon,
  title,
  subtitle,
  accent,
}: {
  to: string;
  icon: typeof Grid;
  title: string;
  subtitle?: string;
  accent?: boolean;
}) {
  return (
    <Link to={to} className={`menu-item${accent ? ' accent' : ''}`}>
      <div className="menu-icon"><Icon size={22} /></div>
      <div style={{ flex: 1 }}>
        <strong>{title}</strong>
        {subtitle && <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 2 }}>{subtitle}</p>}
      </div>
      <ChevronRight size={20} color="var(--text-secondary)" />
    </Link>
  );
}

export default function AccountPage() {
  const dispatch = useDispatch();
  const user = useSelector((s: RootState) => s.auth.user);

  if (!user) return null;

  const initials = `${user.first_name?.[0] || ''}${user.last_name?.[0] || user.username[0]}`.toUpperCase();

  return (
    <>
      <div className="card profile-card">
        <div className="avatar">{initials}</div>
        <h2 style={{ fontFamily: 'var(--font-heading)', color: 'var(--primary)' }}>
          {user.first_name} {user.last_name}
        </h2>
        <p style={{ color: 'var(--text-secondary)' }}>@{user.username}</p>
        <span className="role-pill">{user.role}</span>

        {user.role === 'seller' && user.seller_profile && (
          <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border)', width: '100%' }}>
            <strong>{user.seller_profile.shop_name}</strong>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{user.seller_profile.stall_location}</p>
            {user.is_verified_seller && (
              <p style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, color: 'var(--success)', marginTop: '0.5rem' }}>
                <CheckCircle size={16} /> Verified Seller
              </p>
            )}
          </div>
        )}
      </div>

      {user.role === 'seller' && (
        <div style={{ marginBottom: '1.5rem' }}>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: '0.5rem' }}>Seller tools</p>
          <div className="menu-list">
            <MenuItem to="/seller/listings" icon={Grid} title="My Listings" />
            <MenuItem to="/seller/offers" icon={MessageCircle} title="Incoming Offers" subtitle="Respond to price negotiations" accent />
            <MenuItem to="/seller/create-product" icon={PlusCircle} title="Add Product" />
          </div>
        </div>
      )}

      {user.role === 'buyer' && (
        <div style={{ marginBottom: '1.5rem' }}>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: '0.5rem' }}>Buyer tools</p>
          <div className="menu-list">
            <MenuItem to="/preorder" icon={Calendar} title="Request Custom Pre-order" subtitle="Custom garments from tailors" accent />
          </div>
        </div>
      )}

      <Button variant="outline" icon={LogOut} onClick={() => dispatch(logout())}>Sign Out</Button>
    </>
  );
}
