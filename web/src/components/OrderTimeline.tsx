import { Check } from 'lucide-react';
import type { OrderStatusHistory } from '../types';

const STEPS = ['placed', 'confirmed', 'shipped', 'delivered', 'completed'];

interface OrderTimelineProps {
  history: OrderStatusHistory[];
  currentStatus: string;
}

export function OrderTimeline({ history, currentStatus }: OrderTimelineProps) {
  const currentIdx = STEPS.indexOf(currentStatus);

  return (
    <div className="card timeline">
      {STEPS.map((step, idx) => {
        const done = idx <= currentIdx;
        const entry = history.find((h) => h.status === step);
        return (
          <div key={step} className="timeline-step">
            <div className={`timeline-dot ${done ? 'done' : ''}`}>
              {done ? <Check size={14} /> : null}
            </div>
            <div>
              <strong style={{ textTransform: 'capitalize' }}>{step}</strong>
              {entry?.note && <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{entry.note}</p>}
              {entry?.created_at && (
                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                  {new Date(entry.created_at).toLocaleString()}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
