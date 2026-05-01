import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft, CheckCircle, XCircle, TrendingUp, CreditCard, Shield,
  Plus, LogIn, X, Loader2,
} from 'lucide-react';
import {
  getPlatformSchoolDetail, suspendSchool, activateSchool,
  changeSchoolTier, recordManualPayment, setSpecialDiscount,
} from '../../api';

const T = '#0096c7';
const DARK = '#012a4a';
const GOLD = '#c8960c';

interface SchoolDetail {
  id: number; school_name: string; email: string; phone: string;
  address: string; tier: string; status: string; domain: string;
  created_at: string; schema_name?: string;
  payments: Array<{ amount: number; status: string; paid_at: string; reference?: string }>;
}

const STATUS_COLOR: Record<string, string> = { active: '#10b981', trial: '#f59e0b', suspended: '#ef4444', cancelled: '#9ca3af' };
const STATUS_BG: Record<string, string> = { active: '#d1fae5', trial: '#fef3c7', suspended: '#fee2e2', cancelled: '#f3f4f6' };
const TIER_COLOR: Record<string, string> = { starter: '#6b7280', growth: T, pro: '#7c3aed' };
const TIER_BG: Record<string, string> = { starter: '#f3f4f6', growth: '#e0f4fc', pro: '#ede9fe' };

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
      <div style={{ background: '#fff', borderRadius: 16, padding: '1.75rem', width: '100%', maxWidth: 440, boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
          <h3 style={{ margin: 0, fontWeight: 800, color: DARK, fontSize: '1rem' }}>{title}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af' }}><X style={{ width: 18, height: 18 }} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

export default function SchoolDetail() {
  const { id } = useParams<{ id: string }>();
  const [school, setSchool] = useState<SchoolDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [msgErr, setMsgErr] = useState(false);
  const [tierPending, setTierPending] = useState(false);
  const [actionPending, setActionPending] = useState(false);
  const [payModal, setPayModal] = useState(false);
  const [payForm, setPayForm] = useState({ amount_ghs: '', reference: '', note: '', tier: '' });
  const [paySaving, setPaySaving] = useState(false);
  const [discountModal, setDiscountModal] = useState(false);
  const [discountPct, setDiscountPct] = useState('0');
  const [discountNote, setDiscountNote] = useState('');
  const [discountSaving, setDiscountSaving] = useState(false);

  const load = () => {
    if (!id) return;
    setLoading(true);
    getPlatformSchoolDetail(Number(id))
      .then(r => { setSchool(r.data); setLoading(false); })
      .catch(() => setLoading(false));
  };
  useEffect(() => { load(); }, [id]);

  const flash = (text: string, err = false) => {
    setMsg(text); setMsgErr(err);
    setTimeout(() => setMsg(''), 4000);
  };

  const handleSuspend = async () => {
    if (!school || actionPending) return;
    setActionPending(true);
    try { await suspendSchool(school.id); flash(`${school.school_name} suspended.`); load(); }
    catch { flash('Action failed.', true); }
    finally { setActionPending(false); }
  };

  const handleActivate = async () => {
    if (!school || actionPending) return;
    setActionPending(true);
    try { await activateSchool(school.id); flash(`${school.school_name} activated.`); load(); }
    catch { flash('Action failed.', true); }
    finally { setActionPending(false); }
  };

  const handleTierChange = async (newTier: string) => {
    if (!school || tierPending || newTier === school.tier) return;
    setTierPending(true);
    try { await changeSchoolTier(school.id, newTier); flash(`Moved to ${newTier} tier.`); load(); }
    catch { flash('Tier change failed.', true); }
    finally { setTierPending(false); }
  };

  const openPayModal = () => {
    setPayForm({ amount_ghs: '', reference: `MANUAL-${Date.now()}`, note: '', tier: school?.tier || 'starter' });
    setPayModal(true);
  };

  const submitPayment = async () => {
    if (!school || !payForm.amount_ghs || !payForm.reference) return;
    setPaySaving(true);
    try {
      await recordManualPayment(school.id, payForm);
      setPayModal(false);
      flash('Payment recorded and school activated.');
      load();
    } catch (e: unknown) {
      const ae = e as { response?: { data?: { error?: string } } };
      flash(ae.response?.data?.error || 'Failed to record payment.', true);
    } finally { setPaySaving(false); }
  };

  const handleSetDiscount = async () => {
    if (!school) return;
    const pct = parseFloat(discountPct);
    if (isNaN(pct) || pct < 0 || pct > 100) { flash('Discount must be 0–100.', true); return; }
    setDiscountSaving(true);
    try {
      await setSpecialDiscount(school.id, pct, discountNote);
      setDiscountModal(false);
      flash(`Special discount of ${pct}% set for ${school.school_name}.`);
    } catch { flash('Failed to set discount.', true); }
    finally { setDiscountSaving(false); }
  };

  const handleImpersonate = (schema: string) => {
    // Pass schema in URL so TenantContext picks it up without relying on shared localStorage.
    window.open(`/school-admin?schema=${schema}`, '_blank');
  };

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
      <div style={{ width: 36, height: 36, border: `3px solid ${T}`, borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
    </div>
  );
  if (!school) return <div style={{ color: '#dc2626', padding: '2rem' }}>School not found.</div>;

  const totalPaid = school.payments.filter(p => p.status === 'success').reduce((s, p) => s + p.amount, 0);
  const INPUT: React.CSSProperties = { width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid #d1d5db', fontSize: 14, boxSizing: 'border-box', outline: 'none' };

  return (
    <div style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
        <Link to="/superadmin/schools" style={{ color: '#9ca3af', fontSize: 13, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
          <ArrowLeft style={{ width: 14, height: 14 }} />Back to Schools
        </Link>
        <button
          onClick={() => handleImpersonate(school.schema_name || school.email.split('@')[0])}
          style={{ display: 'flex', alignItems: 'center', gap: 6, background: DARK, color: '#fff', border: 'none', padding: '9px 16px', borderRadius: 8, fontWeight: 700, fontSize: 13, cursor: 'pointer' }}
        >
          <LogIn style={{ width: 14, height: 14 }} /> Open School Admin
        </button>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: '1.75rem', flexWrap: 'wrap' }}>
        <div style={{ width: 52, height: 52, borderRadius: 13, backgroundColor: DARK, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <span style={{ color: '#fff', fontWeight: 900, fontSize: 20 }}>{school.school_name[0]}</span>
        </div>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: DARK, marginBottom: 5 }}>{school.school_name}</h1>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 12, fontWeight: 800, color: STATUS_COLOR[school.status] || '#9ca3af', backgroundColor: STATUS_BG[school.status] || '#f3f4f6', borderRadius: 999, padding: '4px 12px' }}>
              {school.status.toUpperCase()}
            </span>
            <span style={{ fontSize: 12, fontWeight: 700, color: TIER_COLOR[school.tier] || '#333', background: TIER_BG[school.tier] || '#f3f4f6', borderRadius: 999, padding: '4px 12px' }}>
              {school.tier.toUpperCase()}
            </span>
          </div>
        </div>
      </div>

      {msg && (
        <div style={{ background: msgErr ? '#fee2e2' : '#d1fae5', color: msgErr ? '#991b1b' : '#065f46', borderRadius: 9, padding: '10px 16px', marginBottom: 18, fontSize: 13, fontWeight: 600 }}>
          {msg}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 18 }}>
        {/* School Info */}
        <div style={{ background: '#fff', borderRadius: 14, padding: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.07)' }}>
          <h2 style={{ fontWeight: 700, fontSize: '0.85rem', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#6b7280' }}>School Info</h2>
          {[
            ['Email', school.email],
            ['Phone', school.phone || '—'],
            ['Address', school.address || '—'],
            ['Domain', school.domain || '—'],
            ['Registered', new Date(school.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })],
          ].map(([k, v]) => (
            <div key={k} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f3f4f6', padding: '9px 0', fontSize: 14 }}>
              <span style={{ color: '#9ca3af', fontWeight: 500 }}>{k}</span>
              <span style={{ color: DARK, fontWeight: 600, textAlign: 'right', maxWidth: '60%', wordBreak: 'break-all' }}>{v}</span>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Tier */}
          <div style={{ background: '#fff', borderRadius: 14, padding: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.07)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: '1rem' }}>
              <TrendingUp style={{ width: 16, height: 16, color: GOLD }} />
              <h2 style={{ fontWeight: 700, color: '#6b7280', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Subscription Tier</h2>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
              {(['starter', 'growth', 'pro'] as const).map(t => (
                <button
                  key={t} onClick={() => handleTierChange(t)} disabled={tierPending}
                  style={{
                    padding: '10px 6px', borderRadius: 9,
                    border: `2px solid ${school.tier === t ? TIER_COLOR[t] : '#e5e7eb'}`,
                    background: school.tier === t ? TIER_BG[t] : '#fff',
                    cursor: tierPending ? 'not-allowed' : 'pointer', textAlign: 'center',
                    opacity: tierPending ? 0.6 : 1, transition: 'all 0.15s',
                  }}
                >
                  <div style={{ fontSize: 12, fontWeight: 800, color: school.tier === t ? TIER_COLOR[t] : '#6b7280', textTransform: 'uppercase' }}>{t}</div>
                </button>
              ))}
            </div>
            <p style={{ fontSize: 11, color: '#9ca3af', marginTop: 10, marginBottom: 0 }}>Click a tier to reassign this school's plan.</p>
          </div>

          {/* Status */}
          <div style={{ background: '#fff', borderRadius: 14, padding: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.07)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: '1rem' }}>
              <Shield style={{ width: 16, height: 16, color: '#6b7280' }} />
              <h2 style={{ fontWeight: 700, color: '#6b7280', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Account Status</h2>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {school.status !== 'active' && (
                <button onClick={handleActivate} disabled={actionPending} style={{ display: 'flex', alignItems: 'center', gap: 6, backgroundColor: '#10b981', color: '#fff', border: 'none', padding: '10px 18px', borderRadius: 8, fontWeight: 700, fontSize: 13, cursor: actionPending ? 'not-allowed' : 'pointer', opacity: actionPending ? 0.6 : 1 }}>
                  <CheckCircle style={{ width: 15, height: 15 }} />Activate
                </button>
              )}
              {school.status !== 'suspended' && (
                <button onClick={handleSuspend} disabled={actionPending} style={{ display: 'flex', alignItems: 'center', gap: 6, backgroundColor: '#ef4444', color: '#fff', border: 'none', padding: '10px 18px', borderRadius: 8, fontWeight: 700, fontSize: 13, cursor: actionPending ? 'not-allowed' : 'pointer', opacity: actionPending ? 0.6 : 1 }}>
                  <XCircle style={{ width: 15, height: 15 }} />Suspend
                </button>
              )}
            </div>
          </div>

          {/* Payment History */}
          <div style={{ background: '#fff', borderRadius: 14, padding: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.07)', flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <CreditCard style={{ width: 16, height: 16, color: T }} />
                <h2 style={{ fontWeight: 700, color: '#6b7280', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em', margin: 0 }}>Payment History</h2>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  onClick={() => { setDiscountPct('0'); setDiscountNote(''); setDiscountModal(true); }}
                  style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, fontWeight: 700, color: GOLD, background: `${GOLD}18`, border: 'none', borderRadius: 7, padding: '6px 12px', cursor: 'pointer' }}
                >
                  <TrendingUp style={{ width: 12, height: 12 }} /> Set Discount
                </button>
                <button
                  onClick={openPayModal}
                  style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, fontWeight: 700, color: T, background: `${T}12`, border: 'none', borderRadius: 7, padding: '6px 12px', cursor: 'pointer' }}
                >
                  <Plus style={{ width: 12, height: 12 }} /> Record Payment
                </button>
              </div>
            </div>

            {school.payments.length === 0 ? (
              <p style={{ color: '#9ca3af', fontSize: 13, margin: 0 }}>No payments recorded.</p>
            ) : (
              <>
                <div style={{ fontSize: '1.4rem', fontWeight: 900, color: DARK, marginBottom: 12 }}>
                  GHS {totalPaid.toFixed(2)} <span style={{ fontSize: 13, fontWeight: 500, color: '#9ca3af' }}>total paid</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                  {school.payments.map((p, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13, padding: '7px 0', borderBottom: '1px solid #f3f4f6' }}>
                      <span style={{ color: '#374151', fontWeight: 600 }}>GHS {p.amount.toFixed(2)}</span>
                      <span style={{ color: p.status === 'success' ? '#10b981' : '#9ca3af', fontWeight: 700, textTransform: 'capitalize', fontSize: 11 }}>{p.status}</span>
                      <span style={{ color: '#9ca3af', fontSize: 11 }}>{p.paid_at ? new Date(p.paid_at).toLocaleDateString('en-GB') : '—'}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Manual Payment Modal */}
      {payModal && (
        <Modal title="Record Manual Payment" onClose={() => setPayModal(false)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700, color: '#374151', display: 'block', marginBottom: 5 }}>Amount (GHS) *</label>
              <input style={INPUT} type="number" min="1" step="0.01" placeholder="e.g. 150.00"
                value={payForm.amount_ghs} onChange={e => setPayForm(f => ({ ...f, amount_ghs: e.target.value }))} />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700, color: '#374151', display: 'block', marginBottom: 5 }}>Reference / Receipt No. *</label>
              <input style={INPUT} placeholder="e.g. BANK-TXN-12345"
                value={payForm.reference} onChange={e => setPayForm(f => ({ ...f, reference: e.target.value }))} />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700, color: '#374151', display: 'block', marginBottom: 5 }}>Tier to Activate</label>
              <select style={INPUT} value={payForm.tier} onChange={e => setPayForm(f => ({ ...f, tier: e.target.value }))}>
                {['starter', 'growth', 'pro'].map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700, color: '#374151', display: 'block', marginBottom: 5 }}>Note (optional)</label>
              <input style={INPUT} placeholder="e.g. Cash payment at office"
                value={payForm.note} onChange={e => setPayForm(f => ({ ...f, note: e.target.value }))} />
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 4 }}>
              <button onClick={() => setPayModal(false)} style={{ padding: '9px 18px', borderRadius: 8, border: '1px solid #e5e7eb', background: '#fff', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>Cancel</button>
              <button
                onClick={submitPayment} disabled={paySaving || !payForm.amount_ghs || !payForm.reference}
                style={{ padding: '9px 18px', borderRadius: 8, border: 'none', background: T, color: '#fff', fontWeight: 700, fontSize: 13, cursor: paySaving ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: 6, opacity: paySaving ? 0.7 : 1 }}
              >
                {paySaving ? <><Loader2 style={{ width: 13, height: 13 }} /> Saving…</> : 'Record Payment'}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Set Special Discount Modal */}
      {discountModal && (
        <Modal title="Set Special Discount" onClose={() => setDiscountModal(false)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <p style={{ fontSize: 13, color: '#6b7280', margin: 0 }}>
              Set a special discount for <strong>{school?.school_name}</strong>. This is applied on top of any bulk-duration discount.
            </p>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700, color: '#374151', display: 'block', marginBottom: 5 }}>Discount Percentage (0–100)</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <input
                  type="range" min={0} max={100} step={1}
                  value={discountPct}
                  onChange={e => setDiscountPct(e.target.value)}
                  style={{ flex: 1, accentColor: GOLD }}
                />
                <div style={{ minWidth: 56, textAlign: 'center', background: `${GOLD}18`, border: `1px solid ${GOLD}44`, borderRadius: 8, padding: '5px 10px', fontWeight: 800, color: GOLD, fontSize: 15 }}>
                  {discountPct}%
                </div>
              </div>
              <input
                type="number" min={0} max={100} step={0.5}
                value={discountPct}
                onChange={e => setDiscountPct(e.target.value)}
                style={{ ...INPUT, marginTop: 8 }}
                placeholder="Or type a value (0–100)"
              />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700, color: '#374151', display: 'block', marginBottom: 5 }}>Reason / Note (optional)</label>
              <input style={INPUT} placeholder="e.g. Loyalty discount, Partnership" value={discountNote} onChange={e => setDiscountNote(e.target.value)} />
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 4 }}>
              <button onClick={() => setDiscountModal(false)} style={{ padding: '9px 18px', borderRadius: 8, border: '1px solid #e5e7eb', background: '#fff', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>Cancel</button>
              <button
                onClick={handleSetDiscount} disabled={discountSaving}
                style={{ padding: '9px 18px', borderRadius: 8, border: 'none', background: GOLD, color: '#fff', fontWeight: 700, fontSize: 13, cursor: discountSaving ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: 6, opacity: discountSaving ? 0.7 : 1 }}
              >
                {discountSaving ? <><Loader2 style={{ width: 13, height: 13 }} /> Saving…</> : 'Set Discount'}
              </button>
            </div>
          </div>
        </Modal>
      )}

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
