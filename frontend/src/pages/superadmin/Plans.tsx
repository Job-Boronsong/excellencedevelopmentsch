import { useState, useEffect } from 'react';
import { Pencil, Check, X, Loader2, RefreshCw, ToggleLeft, ToggleRight } from 'lucide-react';
import { getAdminPlans, updateAdminPlan } from '../../api';

const T = '#0096c7';
const DARK = '#012a4a';
const GOLD = '#c8960c';

const TIER_COLOR: Record<string, string> = { starter: '#6b7280', growth: T, pro: '#6366f1' };
const TIER_BG: Record<string, string> = { starter: '#f3f4f6', growth: '#e0f4fc', pro: '#ede9fe' };
const TIER_BORDER: Record<string, string> = { starter: '#d1d5db', growth: T, pro: '#a5b4fc' };

interface Plan {
  id: number;
  name: string;
  tier: string;
  price_ghs: string;
  features: string[];
  is_active: boolean;
}

interface EditState {
  name: string;
  price_ghs: string;
  features: string;
  is_active: boolean;
}

function PlanCard({ plan, onSaved }: { plan: Plan; onSaved: (updated: Plan) => void }) {
  const [editing, setEditing] = useState(false);
  const [edit, setEdit] = useState<EditState>({
    name: plan.name,
    price_ghs: plan.price_ghs,
    features: plan.features.join('\n'),
    is_active: plan.is_active,
  });
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  const startEdit = () => {
    setEdit({
      name: plan.name,
      price_ghs: plan.price_ghs,
      features: plan.features.join('\n'),
      is_active: plan.is_active,
    });
    setErr('');
    setEditing(true);
  };

  const handleSave = async () => {
    const price = parseFloat(edit.price_ghs);
    if (isNaN(price) || price < 0) { setErr('Enter a valid price (GHS).'); return; }
    if (!edit.name.trim()) { setErr('Plan name cannot be empty.'); return; }
    setSaving(true);
    setErr('');
    try {
      const features = edit.features
        .split('\n')
        .map(f => f.trim())
        .filter(Boolean);
      const res = await updateAdminPlan(plan.id, {
        name: edit.name.trim(),
        price_ghs: price,
        is_active: edit.is_active,
        features,
      });
      onSaved(res.data);
      setEditing(false);
    } catch {
      setErr('Failed to save. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const tier = plan.tier;

  return (
    <div style={{
      background: '#fff',
      borderRadius: 16,
      border: `2px solid ${editing ? TIER_BORDER[tier] || '#e5e7eb' : '#f3f4f6'}`,
      padding: '1.75rem',
      boxShadow: editing ? `0 0 0 3px ${TIER_COLOR[tier]}22` : '0 1px 4px rgba(0,0,0,0.07)',
      transition: 'all 0.2s',
      display: 'flex',
      flexDirection: 'column',
      gap: 0,
    }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{
            fontSize: 11, fontWeight: 800, letterSpacing: '0.06em', textTransform: 'uppercase',
            color: TIER_COLOR[tier] || '#374151', background: TIER_BG[tier] || '#f3f4f6',
            borderRadius: 999, padding: '3px 11px',
          }}>
            {tier}
          </span>
          {!plan.is_active && (
            <span style={{ fontSize: 11, fontWeight: 700, color: '#9ca3af', background: '#f3f4f6', borderRadius: 999, padding: '3px 10px' }}>
              Inactive
            </span>
          )}
        </div>
        {!editing && (
          <button
            onClick={startEdit}
            style={{
              display: 'flex', alignItems: 'center', gap: 5, padding: '6px 12px',
              borderRadius: 8, border: `1px solid ${T}22`, background: `${T}0d`,
              color: T, fontWeight: 700, fontSize: 12, cursor: 'pointer',
            }}
          >
            <Pencil style={{ width: 13, height: 13 }} /> Edit
          </button>
        )}
      </div>

      {/* Plan Name */}
      {editing ? (
        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: 11, fontWeight: 700, color: '#6b7280', display: 'block', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Plan Name</label>
          <input
            value={edit.name}
            onChange={e => setEdit(s => ({ ...s, name: e.target.value }))}
            style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid #e5e7eb', fontSize: 15, fontWeight: 700, color: DARK, outline: 'none', boxSizing: 'border-box' }}
          />
        </div>
      ) : (
        <div style={{ fontSize: 20, fontWeight: 800, color: DARK, marginBottom: 4 }}>{plan.name}</div>
      )}

      {/* Price */}
      {editing ? (
        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: 11, fontWeight: 700, color: '#6b7280', display: 'block', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Monthly Price (GHS)</label>
          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontWeight: 800, color: GOLD, fontSize: 16 }}>GHS</span>
            <input
              type="number"
              min={0}
              step={0.01}
              value={edit.price_ghs}
              onChange={e => setEdit(s => ({ ...s, price_ghs: e.target.value }))}
              style={{ width: '100%', paddingLeft: 52, paddingRight: 12, paddingTop: 10, paddingBottom: 10, borderRadius: 8, border: `2px solid ${GOLD}`, fontSize: 20, fontWeight: 800, color: DARK, outline: 'none', boxSizing: 'border-box' }}
            />
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: 20 }}>
          <span style={{ fontSize: 14, fontWeight: 700, color: GOLD }}>GHS</span>
          <span style={{ fontSize: 36, fontWeight: 900, color: DARK, lineHeight: 1 }}>
            {parseFloat(plan.price_ghs).toLocaleString('en-GH', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
          </span>
          <span style={{ fontSize: 13, color: '#9ca3af', fontWeight: 500 }}>/month</span>
        </div>
      )}

      {/* Features */}
      {editing ? (
        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: 11, fontWeight: 700, color: '#6b7280', display: 'block', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Features (one per line)</label>
          <textarea
            value={edit.features}
            onChange={e => setEdit(s => ({ ...s, features: e.target.value }))}
            rows={5}
            style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid #e5e7eb', fontSize: 13, color: '#374151', outline: 'none', resize: 'vertical', boxSizing: 'border-box', fontFamily: 'inherit', lineHeight: 1.6 }}
          />
        </div>
      ) : (
        <ul style={{ margin: '0 0 20px', padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 7 }}>
          {plan.features.length > 0 ? plan.features.map((f, i) => (
            <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 13, color: '#374151' }}>
              <span style={{ color: TIER_COLOR[tier] || T, fontWeight: 900, marginTop: 1, flexShrink: 0 }}>✓</span>
              {f}
            </li>
          )) : (
            <li style={{ fontSize: 13, color: '#9ca3af', fontStyle: 'italic' }}>No features listed.</li>
          )}
        </ul>
      )}

      {/* Active toggle (editing only) */}
      {editing && (
        <div style={{ marginBottom: 20 }}>
          <label style={{ fontSize: 11, fontWeight: 700, color: '#6b7280', display: 'block', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Plan Status</label>
          <button
            onClick={() => setEdit(s => ({ ...s, is_active: !s.is_active }))}
            style={{
              display: 'flex', alignItems: 'center', gap: 8, padding: '8px 14px',
              borderRadius: 9, border: `1px solid ${edit.is_active ? '#10b981' : '#e5e7eb'}`,
              background: edit.is_active ? '#d1fae5' : '#f9fafb',
              color: edit.is_active ? '#065f46' : '#6b7280',
              fontWeight: 700, fontSize: 13, cursor: 'pointer',
            }}
          >
            {edit.is_active
              ? <><ToggleRight style={{ width: 18, height: 18, color: '#10b981' }} /> Active — visible to schools</>
              : <><ToggleLeft style={{ width: 18, height: 18 }} /> Inactive — hidden from registration</>
            }
          </button>
        </div>
      )}

      {/* Error */}
      {err && <p style={{ color: '#dc2626', fontSize: 13, margin: '0 0 12px' }}>{err}</p>}

      {/* Edit actions */}
      {editing && (
        <div style={{ display: 'flex', gap: 10, marginTop: 'auto' }}>
          <button
            onClick={() => setEditing(false)}
            style={{ flex: 1, padding: '9px 0', borderRadius: 9, border: '1px solid #e5e7eb', background: '#fff', fontWeight: 600, fontSize: 13, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
          >
            <X style={{ width: 14, height: 14 }} /> Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            style={{ flex: 1, padding: '9px 0', borderRadius: 9, border: 'none', background: TIER_COLOR[tier] || T, color: '#fff', fontWeight: 700, fontSize: 13, cursor: saving ? 'not-allowed' : 'pointer', opacity: saving ? 0.7 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
          >
            {saving ? <><Loader2 style={{ width: 14, height: 14 }} /> Saving…</> : <><Check style={{ width: 14, height: 14 }} /> Save Changes</>}
          </button>
        </div>
      )}
    </div>
  );
}

export default function Plans() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [flash, setFlash] = useState('');

  const load = () => {
    setLoading(true);
    setError('');
    getAdminPlans()
      .then(r => { setPlans(r.data); setLoading(false); })
      .catch(() => { setError('Failed to load plans.'); setLoading(false); });
  };

  useEffect(() => { load(); }, []);

  const showFlash = (msg: string) => {
    setFlash(msg);
    setTimeout(() => setFlash(''), 3500);
  };

  const handleSaved = (updated: Plan) => {
    setPlans(prev => prev.map(p => p.id === updated.id ? updated : p));
    showFlash(`${updated.name} updated successfully.`);
  };

  return (
    <div style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
      {flash && (
        <div style={{ position: 'fixed', top: 20, right: 20, zIndex: 300, background: '#065f46', color: '#fff', padding: '11px 20px', borderRadius: 10, fontWeight: 600, fontSize: 13, boxShadow: '0 4px 20px rgba(0,0,0,0.2)' }}>
          {flash}
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '2rem', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: DARK, margin: 0 }}>Pricing Plans</h1>
          <p style={{ color: '#6b7280', fontSize: 14, marginTop: 4, marginBottom: 0 }}>
            Set and manage the monthly subscription prices for each tier.
          </p>
        </div>
        <button
          onClick={load}
          style={{ display: 'flex', alignItems: 'center', gap: 7, background: DARK, color: '#fff', border: 'none', padding: '10px 18px', borderRadius: 9, fontWeight: 700, fontSize: 13, cursor: 'pointer' }}
        >
          <RefreshCw style={{ width: 14, height: 14 }} /> Refresh
        </button>
      </div>

      {/* Info banner */}
      <div style={{ background: `${GOLD}12`, border: `1px solid ${GOLD}44`, borderRadius: 10, padding: '12px 16px', marginBottom: '2rem', fontSize: 13, color: '#78350f', display: 'flex', alignItems: 'flex-start', gap: 10 }}>
        <span style={{ fontSize: 16, lineHeight: 1 }}>ℹ️</span>
        <span>
          Price changes take effect for <strong>new subscriptions only</strong>. Existing active subscriptions keep their current rate until renewal.
          Bulk-duration discounts (5% for 4–6 months, 10% for 7+ months) are applied automatically on top of these base prices.
        </span>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
          <div style={{ width: 36, height: 36, border: `3px solid ${T}`, borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        </div>
      ) : error ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: '#dc2626', fontSize: 14 }}>
          {error}
          <button onClick={load} style={{ display: 'block', margin: '12px auto 0', padding: '8px 18px', borderRadius: 8, border: 'none', background: DARK, color: '#fff', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>
            Retry
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
          {plans.map(plan => (
            <PlanCard key={plan.id} plan={plan} onSaved={handleSaved} />
          ))}
        </div>
      )}

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
