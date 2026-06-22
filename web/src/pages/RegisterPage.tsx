import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import { authApi } from '../api/services';
import { Button } from '../components/Button';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    password_confirm: '',
    first_name: '',
    last_name: '',
    phone: '',
    role: 'buyer',
    shop_name: '',
    stall_location: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const update = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await authApi.register(form);
      navigate('/login', { state: { registered: true } });
    } catch {
      setError('Registration failed. Please check your details and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="form-card" style={{ maxWidth: 520 }} onSubmit={handleRegister}>
        <h1 className="page-title">Create account</h1>
        <p className="page-subtitle">Join Shiro Meda Connect as a buyer or seller</p>
        {error && <p style={{ color: 'var(--error)', marginBottom: '1rem' }}>{error}</p>}

        <div className="form-group">
          <label>Username</label>
          <input className="input" value={form.username} onChange={(e) => update('username', e.target.value)} />
        </div>
        <div className="form-group">
          <label>Email</label>
          <input type="email" className="input" value={form.email} onChange={(e) => update('email', e.target.value)} />
        </div>
        <div className="form-group">
          <label>First name</label>
          <input className="input" value={form.first_name} onChange={(e) => update('first_name', e.target.value)} />
        </div>
        <div className="form-group">
          <label>Last name</label>
          <input className="input" value={form.last_name} onChange={(e) => update('last_name', e.target.value)} />
        </div>
        <div className="form-group">
          <label>Phone</label>
          <input className="input" value={form.phone} onChange={(e) => update('phone', e.target.value)} />
        </div>
        <div className="form-group">
          <label>Password</label>
          <input type="password" className="input" value={form.password} onChange={(e) => update('password', e.target.value)} />
        </div>
        <div className="form-group">
          <label>Confirm password</label>
          <input type="password" className="input" value={form.password_confirm} onChange={(e) => update('password_confirm', e.target.value)} />
        </div>

        <p style={{ fontWeight: 600, marginBottom: '0.5rem' }}>I am a</p>
        <div className="btn-row" style={{ marginBottom: '1rem' }}>
          <Button type="button" variant={form.role === 'buyer' ? 'primary' : 'outline'} onClick={() => update('role', 'buyer')}>
            Buyer
          </Button>
          <Button type="button" variant={form.role === 'seller' ? 'primary' : 'outline'} onClick={() => update('role', 'seller')}>
            Seller
          </Button>
        </div>

        {form.role === 'seller' && (
          <>
            <div className="form-group">
              <label>Shop name</label>
              <input className="input" value={form.shop_name} onChange={(e) => update('shop_name', e.target.value)} placeholder="Your stall or shop name" />
            </div>
            <div className="form-group">
              <label>Stall location</label>
              <input className="input" value={form.stall_location} onChange={(e) => update('stall_location', e.target.value)} placeholder="e.g. Stall 12, Shiro Meda" />
            </div>
          </>
        )}

        <Button type="submit" icon={UserPlus} loading={loading}>
          Create Account
        </Button>
        <Button type="button" variant="outline" onClick={() => navigate('/login')} style={{ marginTop: '0.75rem' }}>
          Back to Login
        </Button>
      </form>
    </div>
  );
}
