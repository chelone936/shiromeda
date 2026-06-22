import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Home,
  LayoutGrid,
  ShoppingCart,
  Package,
  User,
  Menu,
  X,
} from 'lucide-react';
import type { RootState } from '../store';

export function MainLayout() {
  const user = useSelector((s: RootState) => s.auth.user);
  const cart = useSelector((s: RootState) => s.cart.cart);
  const [menuOpen, setMenuOpen] = useState(false);

  const cartCount = cart?.items?.reduce((sum, i) => sum + i.quantity, 0) ?? 0;

  const links = [
    { to: '/shop', icon: Home, label: 'Home' },
    { to: '/catalog', icon: LayoutGrid, label: 'Catalog' },
    ...(user?.role === 'buyer'
      ? [{ to: '/cart', icon: ShoppingCart, label: cartCount ? `Cart (${cartCount})` : 'Cart' }]
      : []),
    { to: '/orders', icon: Package, label: 'Orders' },
    { to: '/account', icon: User, label: 'Account' },
  ];

  return (
    <>
      <nav className="navbar">
        <div className="navbar-inner">
          <NavLink to="/shop" className="brand">
            Shiro Meda Connect
          </NavLink>
          <button
            className="btn btn-sm"
            style={{ background: 'transparent', color: 'white', width: 'auto', display: 'none' }}
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          />
          <div className={`nav-links ${menuOpen ? 'open' : ''}`}>
            {links.map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
                onClick={() => setMenuOpen(false)}
              >
                <Icon size={18} />
                {label}
              </NavLink>
            ))}
          </div>
          <button
            className="nav-link"
            style={{ display: 'none' }}
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Menu"
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      <main className="page">
        <div className="container">
          <Outlet />
        </div>
      </main>

      <footer className="footer">
        Shiro Meda Connect — Authentic Habesha Kemis from Addis Ababa
      </footer>
    </>
  );
}
