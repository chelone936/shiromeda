import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { MessageCircle, Send } from 'lucide-react';
import { negotiationsApi, productsApi } from '../api/services';
import { Button } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import type { RootState } from '../store';
import type { NegotiationThread, Product } from '../types';

export default function NegotiationPage() {
  const { productId, threadId } = useParams<{ productId: string; threadId?: string }>();
  const pid = Number(productId);
  const tid = threadId ? Number(threadId) : undefined;
  const user = useSelector((s: RootState) => s.auth.user);
  const [product, setProduct] = useState<Product | null>(null);
  const [thread, setThread] = useState<NegotiationThread | null>(null);
  const [offerAmount, setOfferAmount] = useState('');
  const [message, setMessage] = useState('');
  const [counterAmount, setCounterAmount] = useState('');
  const [loading, setLoading] = useState(false);

  const load = async () => {
    const prodRes = await productsApi.get(pid);
    setProduct(prodRes.data);
    const negRes = await negotiationsApi.list();
    const threads = Array.isArray(negRes.data) ? negRes.data : negRes.data.results ?? [];
    const existing = tid
      ? threads.find((t) => t.id === tid)
      : threads.find((t) => t.product.id === pid);
    if (existing) setThread(existing);
  };

  useEffect(() => { load(); }, [pid, tid]);

  const submitOffer = async () => {
    if (!offerAmount) return;
    setLoading(true);
    try {
      const { data } = await negotiationsApi.create(pid, offerAmount, message);
      setThread(data);
      setOfferAmount('');
      setMessage('');
    } catch {
      alert('Could not submit offer.');
    } finally {
      setLoading(false);
    }
  };

  const respond = async (action: string, amount?: string) => {
    if (!thread) return;
    setLoading(true);
    try {
      const { data } = await negotiationsApi.respond(thread.id, action, amount, message);
      setThread(data);
      if (action === 'accept') alert('Price agreed! Item added to buyer cart.');
    } catch {
      alert('Could not respond to offer.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="card" style={{ marginBottom: '1rem' }}>
        <h1 className="page-title" style={{ fontSize: '1.25rem' }}>{product?.title || 'Negotiation'}</h1>
        <div className="fee-row">
          <span style={{ color: 'var(--text-secondary)' }}>List price</span>
          <strong style={{ color: 'var(--accent)' }}>{product?.price} ETB</strong>
        </div>
        <p style={{ marginTop: '0.5rem', textTransform: 'capitalize', color: 'var(--text-secondary)' }}>
          Status: {thread?.status || 'new'}
        </p>
      </div>

      <div className="chat-thread">
        {(thread?.offers ?? []).length === 0 ? (
          <EmptyState icon={MessageCircle} title="No offers yet" message="Start the negotiation with your first offer." />
        ) : (
          thread?.offers.map((item) => (
            <div key={item.id} className={`bubble ${item.is_buyer ? 'bubble-buyer' : 'bubble-seller'}`}>
              <p className="bubble-user">{item.offered_by_username}</p>
              <p className="bubble-amount">{item.amount} ETB</p>
              {item.message && <p style={{ marginTop: 4, fontSize: '0.9rem' }}>{item.message}</p>}
            </div>
          ))
        )}
      </div>

      {user?.role === 'buyer' && thread?.status !== 'accepted' && thread?.status !== 'rejected' && (
        <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem', marginTop: '1rem' }}>
          <div className="form-group">
            <label>Your offer (ETB)</label>
            <input className="input" placeholder="e.g. 4000" value={offerAmount} onChange={(e) => setOfferAmount(e.target.value)} />
          </div>
          <div className="form-group">
            <label>Message</label>
            <input className="input" placeholder="Optional message to seller" value={message} onChange={(e) => setMessage(e.target.value)} />
          </div>
          <Button icon={Send} onClick={submitOffer} loading={loading}>Submit Offer</Button>
        </div>
      )}

      {user?.role === 'seller' && thread && !['accepted', 'rejected'].includes(thread.status) && (
        <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem', marginTop: '1rem' }}>
          <div className="form-group">
            <label>Counter amount (ETB)</label>
            <input className="input" placeholder="Your counter offer" value={counterAmount} onChange={(e) => setCounterAmount(e.target.value)} />
          </div>
          <div className="btn-row">
            <Button variant="accent" onClick={() => respond('accept')} loading={loading}>Accept</Button>
            <Button onClick={() => respond('counter', counterAmount)} loading={loading}>Counter</Button>
            <Button variant="outline" onClick={() => respond('reject')} loading={loading}>Reject</Button>
          </div>
        </div>
      )}
    </>
  );
}
