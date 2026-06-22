import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Send } from 'lucide-react';
import { preordersApi } from '../api/services';
import { Button } from '../components/Button';

export default function PreorderPage() {
  const { productId } = useParams<{ productId?: string }>();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '',
    description: '',
    fabric_preference: '',
    size_preference: '',
  });
  const [loading, setLoading] = useState(false);

  const update = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.description) {
      alert('Please fill in title and description.');
      return;
    }
    setLoading(true);
    try {
      await preordersApi.create({
        ...form,
        product_id: productId ? Number(productId) : undefined,
      });
      alert('Your pre-order request has been sent to the seller.');
      navigate(-1);
    } catch {
      alert('Could not submit pre-order.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit}>
      <h1 className="page-title">Custom pre-order</h1>
      <p className="page-subtitle">Describe your garment requirements for a Shiro Meda tailor</p>

      <div className="form-group">
        <label>Title</label>
        <input className="input" placeholder="e.g. Wedding Kemis" value={form.title} onChange={(e) => update('title', e.target.value)} />
      </div>
      <div className="form-group">
        <label>Description</label>
        <textarea className="textarea" placeholder="Details, occasion, timeline..." value={form.description} onChange={(e) => update('description', e.target.value)} />
      </div>
      <div className="form-group">
        <label>Fabric preference</label>
        <input className="input" value={form.fabric_preference} onChange={(e) => update('fabric_preference', e.target.value)} />
      </div>
      <div className="form-group">
        <label>Size preference</label>
        <input className="input" value={form.size_preference} onChange={(e) => update('size_preference', e.target.value)} />
      </div>
      <Button type="submit" icon={Send} loading={loading}>Submit Pre-order</Button>
    </form>
  );
}
