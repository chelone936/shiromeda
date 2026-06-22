import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Info, LogIn, Shirt } from 'lucide-react';
import { authApi } from '../api/services';
import { tokenStorage } from '../utils/storage';
import { setUser } from '../store/authSlice';
import { Button } from '../components/Button';

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [username, setUsername] = useState('buyer_sara');
  const [password, setPassword] = useState('buyer123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (tokenStorage.getAccessToken()) navigate('/shop', { replace: true });
  }, [navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { data } = await authApi.login(username.trim(), password);
      tokenStorage.setTokens(data.access, data.refresh);
      dispatch(setUser(data.user));
      navigate('/shop', { replace: true });
    } catch {
      setError('Invalid username or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div>
        <div className="auth-brand">
          <div className="auth-logo">
            <Shirt size={40} />
          </div>
          <h1 style={{ fontFamily: 'var(--font-heading)', color: 'var(--primary)' }}>Shiro Meda Connect</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
            Traditional Ethiopian clothing, delivered worldwide
          </p>
        </div>

        <form className="form-card" onSubmit={handleLogin}>
          <h2 style={{ fontFamily: 'var(--font-heading)', color: 'var(--primary)', marginBottom: '1rem' }}>
            Welcome back
          </h2>
          {error && (
            <p style={{ color: 'var(--error)', fontSize: '0.9rem', marginBottom: '0.75rem' }}>{error}</p>
          )}
          <div className="form-group">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              className="input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
            />
          </div>
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
          </div>
          <Button type="submit" icon={LogIn} loading={loading}>
            Sign In
          </Button>
          <Button type="button" variant="outline" onClick={() => navigate('/register')} style={{ marginTop: '0.75rem' }}>
            Create Account
          </Button>
        </form>

        <p className="hint" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem' }}>
          <Info size={16} /> Demo: buyer_sara / buyer123
        </p>
      </div>
    </div>
  );
}
