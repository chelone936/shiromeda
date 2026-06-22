import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlusCircle } from 'lucide-react';
import { productsApi } from '../api/services';
import { Button } from '../components/Button';

export default function CreateProductPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '',
    description: '',
    price: '',
    stock: '5',
    fabric: '',
    negotiable: true,
    is_preorder_only: false,
  });
  const [loading, setLoading] = useState(false);

  const update = (key: string, value: string | boolean) => setForm((f) => ({ ...f, [key]: value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await productsApi.create({
        title: form.title,
        description: form.description,
        price: form.price,
        stock: parseInt(form.stock, 10),
        fabric: form.fabric,
        negotiable: form.negotiable,
        is_preorder_only: form.is_preorder_only,
        sizes: ['S', 'M', 'L'],
      });
      alert('Product listed successfully.');
      navigate('/seller/listings');
    } catch {
      alert('Could not create product.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit}>
      <h1 className="page-title">Add product</h1>
      <p className="page-subtitle">List a new item in your Shiro Meda shop</p>

      <div className="form-group">
        <label>Title</label>
        <input className="input" placeholder="e.g. Classic White Habesha Kemis" value={form.title} onChange={(e) => update('title', e.target.value)} />
      </div>
      <div className="form-group">
        <label>Description</label>
        <textarea className="textarea" placeholder="Describe the garment" value={form.description} onChange={(e) => update('description', e.target.value)} />
      </div>
      <div className="form-group">
        <label>Price (ETB)</label>
        <input className="input" inputMode="numeric" value={form.price} onChange={(e) => update('price', e.target.value)} />
      </div>
      <div className="form-group">
        <label>Stock</label>
        <input className="input" inputMode="numeric" value={form.stock} onChange={(e) => update('stock', e.target.value)} />
      </div>
      <div className="form-group">
        <label>Fabric</label>
        <input className="input" placeholder="Cotton, silk, etc." value={form.fabric} onChange={(e) => update('fabric', e.target.value)} />
      </div>
      <div className="btn-row" style={{ marginBottom: '1rem' }}>
        <Button type="button" variant="outline" onClick={() => update('negotiable', !form.negotiable)}>
          Negotiable: {form.negotiable ? 'ON' : 'OFF'}
        </Button>
        <Button type="button" variant="outline" onClick={() => update('is_preorder_only', !form.is_preorder_only)}>
          Pre-order only: {form.is_preorder_only ? 'ON' : 'OFF'}
        </Button>
      </div>
      <Button type="submit" icon={PlusCircle} loading={loading}>List Product</Button>
    </form>
  );
}
