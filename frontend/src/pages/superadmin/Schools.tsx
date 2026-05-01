import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search, Download, CalendarDays, Tag, SquarePen, KeyRound,
  LockOpen, Lock, ToggleRight, ToggleLeft, Trash2, X, ChevronDown, BadgePercent,
} from 'lucide-react';
import {
  getPlatformSchools, suspendSchool, activateSchool,
  changeSchoolTier, deleteSchool, setSpecialDiscount,
} from '../../api';

const GOLD = '#c8960c';

const T = '#0096c7';
const DARK = '#012a4a';
const STATUS_COLOR: Record<string, string> = { active: '#10b981', trial: '#f59e0b', suspended: '#ef4444' };
const STATUS_BG: Record<string, string> = { active: '#d1fae5', trial: '#fef3c7', suspended: '#fee2e2' };
const TIER_COLOR: Record<string, string> = { starter: '#6b7280', growth: T, pro: '#6366f1' };
const TIER_BG: Record<string, string> = { starter: '#f3f4f6', growth: '#e0f4fc', pro: '#ede9fe' };

interface School {
  id: number; school_name: string; email: string; phone: string;
  tier: string; status: string; domain: string; created_at: string;
  schema_name?: string;
}

function exportCSV(schools: School[]) {
  const headers = ['ID', 'School Name', 'Email', 'Phone', 'Tier', 'Status', 'Domain', 'Registered'];
  const rows = schools.map(s => [
    s.id, `"${s.school_name}"`, s.email, s.phone || '',
    s.tier, s.status, s.domain || '',
    new Date(s.created_at).toLocaleDateString('en-GB'),
  ]);
  const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `schools-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function Tooltip({ label, children }: { label: string; children: React.ReactNode }) {
  const [show, setShow] = useState(false);
  return (
    <div
      style={{ position: 'relative', display: 'inline-flex' }}
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
    >
      {children}
      {show && (
        <div style={{
          position: 'absolute', bottom: '110%', left: '50%', transform: 'translateX(-50%)',
          background: '#1f2937', color: '#fff', fontSize: 11, fontWeight: 600,
          padding: '4px 9px', borderRadius: 6, whiteSpace: 'nowrap', pointerEvents: 'none',
          zIndex: 50,
        }}>
          {label}
          <div style={{ position: 'absolute', top: '100%', left: '50%', transform: 'translateX(-50%)', borderWidth: 4, borderStyle: 'solid', borderColor: '#1f2937 transparent transparent transparent' }} />
        </div>
      )}
    </div>
  );
}

function IconBtn({
  icon, color, label, onClick, disabled,
}: { icon: React.ReactNode; color: string; label: string; onClick: () => void; disabled?: boolean }) {
  const [hover, setHover] = useState(false);
  return (
    <Tooltip label={label}>
      <button
        onClick={onClick}
        disabled={disabled}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        style={{
          background: hover ? `${color}18` : 'transparent',
          border: 'none', cursor: disabled ? 'not-allowed' : 'pointer',
          borderRadius: 7, padding: '6px', display: 'flex',
          alignItems: 'center', justifyContent: 'center',
          color, transition: 'background 0.12s', opacity: disabled ? 0.4 : 1,
        }}
      >
        {icon}
      </button>
    </Tooltip>
  );
}

function TierDropdown({ school, onDone }: { school: School; onDone: (updated: School) => void }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const pick = async (tier: string) => {
    if (tier === school.tier || busy) return;
    setBusy(true);
    try {
      await changeSchoolTier(school.id, tier);
      onDone({ ...school, tier });
    } finally { setBusy(false); setOpen(false); }
  };

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <Tooltip label="Change tier">
        <button
          onClick={() => setOpen(o => !o)}
          style={{
            background: open ? '#8b5cf618' : 'transparent',
            border: 'none', cursor: 'pointer', borderRadius: 7,
            padding: '6px', display: 'flex', alignItems: 'center',
            gap: 2, color: '#8b5cf6', transition: 'background 0.12s',
          }}
        >
          <Tag style={{ width: 16, height: 16 }} />
          <ChevronDown style={{ width: 11, height: 11, opacity: 0.6 }} />
        </button>
      </Tooltip>
      {open && (
        <div style={{
          position: 'absolute', top: '110%', left: 0, zIndex: 100,
          background: '#fff', borderRadius: 10, boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
          minWidth: 130, overflow: 'hidden', border: '1px solid #e5e7eb',
        }}>
          {(['starter', 'growth', 'pro'] as const).map(t => (
            <button
              key={t} onClick={() => pick(t)} disabled={busy}
              style={{
                display: 'block', width: '100%', padding: '9px 14px',
                textAlign: 'left', border: 'none',
                background: school.tier === t ? TIER_BG[t] : '#fff',
                cursor: busy ? 'not-allowed' : 'pointer',
                fontSize: 13, fontWeight: school.tier === t ? 800 : 500,
                color: school.tier === t ? TIER_COLOR[t] : '#374151',
              }}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
              {school.tier === t && ' ✓'}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function DeleteConfirm({ school, onCancel, onDeleted }: { school: School; onCancel: () => void; onDeleted: () => void }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const confirm = async () => {
    setBusy(true);
    try {
      await deleteSchool(school.id);
      onDeleted();
    } catch {
      setErr('Delete failed. Please try again.');
      setBusy(false);
    }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
      <div style={{ background: '#fff', borderRadius: 16, padding: '1.75rem', maxWidth: 400, width: '100%', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
          <h3 style={{ margin: 0, color: '#dc2626', fontWeight: 800, fontSize: '1rem' }}>Delete School</h3>
          <button onClick={onCancel} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af' }}><X style={{ width: 16, height: 16 }} /></button>
        </div>
        <p style={{ color: '#374151', fontSize: 14, lineHeight: 1.5, margin: '0 0 18px' }}>
          Are you sure you want to permanently delete <strong>{school.school_name}</strong>? This will remove all tenant data and cannot be undone.
        </p>
        {err && <p style={{ color: '#dc2626', fontSize: 13, marginBottom: 12 }}>{err}</p>}
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button onClick={onCancel} style={{ padding: '9px 18px', borderRadius: 8, border: '1px solid #e5e7eb', background: '#fff', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>Cancel</button>
          <button
            onClick={confirm} disabled={busy}
            style={{ padding: '9px 18px', borderRadius: 8, border: 'none', background: '#dc2626', color: '#fff', fontWeight: 700, fontSize: 13, cursor: busy ? 'not-allowed' : 'pointer', opacity: busy ? 0.7 : 1 }}
          >
            {busy ? 'Deleting…' : 'Yes, Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}

function DiscountModal({ school, onClose, onDone }: { school: School; onClose: () => void; onDone: (msg: string) => void }) {
  const [pct, setPct] = useState('0');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  const handleSave = async () => {
    const val = parseFloat(pct);
    if (isNaN(val) || val < 0 || val > 100) { setErr('Discount must be between 0 and 100.'); return; }
    setSaving(true);
    setErr('');
    try {
      await setSpecialDiscount(school.id, val, note);
      onDone(`Special discount of ${val}% set for ${school.school_name}.`);
    } catch {
      setErr('Failed to save discount. Please try again.');
      setSaving(false);
    }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
      <div style={{ background: '#fff', borderRadius: 16, padding: '1.75rem', maxWidth: 420, width: '100%', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ background: `${GOLD}18`, borderRadius: 8, padding: 7, display: 'flex' }}>
              <BadgePercent style={{ width: 18, height: 18, color: GOLD }} />
            </div>
            <h3 style={{ margin: 0, color: DARK, fontWeight: 800, fontSize: '1rem' }}>Set Special Discount</h3>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af' }}>
            <X style={{ width: 16, height: 16 }} />
          </button>
        </div>

        <p style={{ color: '#6b7280', fontSize: 13, margin: '0 0 20px', lineHeight: 1.5 }}>
          Set a special discount for <strong style={{ color: DARK }}>{school.school_name}</strong>. This applies on top of any bulk-duration discount.
        </p>

        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: 12, fontWeight: 700, color: '#374151', display: 'block', marginBottom: 6 }}>
            Discount Percentage (0–100)
          </label>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <input
              type="range" min={0} max={100} step={1}
              value={pct}
              onChange={e => setPct(e.target.value)}
              style={{ flex: 1, accentColor: GOLD }}
            />
            <span style={{ fontWeight: 800, fontSize: 18, color: GOLD, minWidth: 44, textAlign: 'right' }}>{pct}%</span>
          </div>
          <input
            type="number" min={0} max={100} step={1}
            value={pct}
            onChange={e => setPct(e.target.value)}
            style={{ marginTop: 8, width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid #e5e7eb', fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
          />
        </div>

        <div style={{ marginBottom: 20 }}>
          <label style={{ fontSize: 12, fontWeight: 700, color: '#374151', display: 'block', marginBottom: 6 }}>
            Note (optional)
          </label>
          <input
            type="text"
            placeholder="e.g. Loyalty discount, Partnership"
            value={note}
            onChange={e => setNote(e.target.value)}
            style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid #e5e7eb', fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
          />
        </div>

        {err && <p style={{ color: '#dc2626', fontSize: 13, marginBottom: 12 }}>{err}</p>}

        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button onClick={onClose} style={{ padding: '9px 18px', borderRadius: 8, border: '1px solid #e5e7eb', background: '#fff', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>
            Cancel
          </button>
          <button
            onClick={handleSave} disabled={saving}
            style={{ padding: '9px 18px', borderRadius: 8, border: 'none', background: GOLD, color: '#fff', fontWeight: 700, fontSize: 13, cursor: saving ? 'not-allowed' : 'pointer', opacity: saving ? 0.7 : 1 }}
          >
            {saving ? 'Saving…' : 'Set Discount'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Schools() {
  const navigate = useNavigate();
  const [schools, setSchools] = useState<School[]>([]);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<Record<number, boolean>>({});
  const [toDelete, setToDelete] = useState<School | null>(null);
  const [toDiscount, setToDiscount] = useState<School | null>(null);
  const [flash, setFlash] = useState('');

  const load = () => {
    getPlatformSchools()
      .then(r => { setSchools(r.data); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const showFlash = (msg: string) => {
    setFlash(msg);
    setTimeout(() => setFlash(''), 3500);
  };

  const setBusyFor = (id: number, val: boolean) =>
    setBusy(b => ({ ...b, [id]: val }));

  const handleSuspend = async (s: School) => {
    setBusyFor(s.id, true);
    try {
      await suspendSchool(s.id);
      setSchools(prev => prev.map(x => x.id === s.id ? { ...x, status: 'suspended' } : x));
      showFlash(`${s.school_name} suspended.`);
    } finally { setBusyFor(s.id, false); }
  };

  const handleActivate = async (s: School) => {
    setBusyFor(s.id, true);
    try {
      await activateSchool(s.id);
      setSchools(prev => prev.map(x => x.id === s.id ? { ...x, status: 'active' } : x));
      showFlash(`${s.school_name} activated.`);
    } finally { setBusyFor(s.id, false); }
  };

  const handleTierDone = (updated: School) => {
    setSchools(prev => prev.map(x => x.id === updated.id ? updated : x));
    showFlash(`${updated.school_name} moved to ${updated.tier}.`);
  };

  const handleImpersonate = (s: School) => {
    const schema = s.schema_name || s.email.split('@')[0];
    // Pass schema in URL so TenantContext picks it up without relying on shared localStorage.
    window.open(`/school-admin?schema=${schema}`, '_blank');
  };

  const filtered = schools.filter(s => {
    const q = query.toLowerCase();
    const matchQ = !q || s.school_name.toLowerCase().includes(q) || s.email.toLowerCase().includes(q);
    const matchF = filter === 'all' || s.status === filter || s.tier === filter;
    return matchQ && matchF;
  });

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
      <div style={{ width: 36, height: 36, border: `3px solid ${T}`, borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
    </div>
  );

  return (
    <div style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
      {flash && (
        <div style={{ position: 'fixed', top: 20, right: 20, zIndex: 300, background: '#065f46', color: '#fff', padding: '11px 20px', borderRadius: 10, fontWeight: 600, fontSize: 13, boxShadow: '0 4px 20px rgba(0,0,0,0.2)' }}>
          {flash}
        </div>
      )}

      {toDelete && (
        <DeleteConfirm
          school={toDelete}
          onCancel={() => setToDelete(null)}
          onDeleted={() => {
            setSchools(prev => prev.filter(x => x.id !== toDelete.id));
            setToDelete(null);
            showFlash(`${toDelete.school_name} deleted.`);
          }}
        />
      )}

      {toDiscount && (
        <DiscountModal
          school={toDiscount}
          onClose={() => setToDiscount(null)}
          onDone={(msg) => { setToDiscount(null); showFlash(msg); }}
        />
      )}

      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '2rem', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: DARK, margin: 0 }}>All Schools</h1>
          <p style={{ color: '#6b7280', fontSize: 14, marginTop: 4, marginBottom: 0 }}>
            {schools.length} school{schools.length !== 1 ? 's' : ''} registered
          </p>
        </div>
        <button
          onClick={() => exportCSV(filtered)}
          style={{ display: 'flex', alignItems: 'center', gap: 7, background: DARK, color: '#fff', border: 'none', padding: '10px 18px', borderRadius: 9, fontWeight: 700, fontSize: 13, cursor: 'pointer' }}
        >
          <Download style={{ width: 14, height: 14 }} />Export CSV ({filtered.length})
        </button>
      </div>

      <div style={{ background: '#fff', borderRadius: 14, padding: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.07)' }}>
        <div style={{ display: 'flex', gap: 12, marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 200, position: 'relative' }}>
            <Search style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', width: 16, height: 16, color: '#9ca3af' }} />
            <input
              value={query} onChange={e => setQuery(e.target.value)}
              placeholder="Search by name or email…"
              style={{ width: '100%', paddingLeft: 38, paddingRight: 14, paddingTop: 10, paddingBottom: 10, borderRadius: 9, border: '1px solid #e5e7eb', fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
            />
          </div>
          <select
            value={filter} onChange={e => setFilter(e.target.value)}
            style={{ padding: '10px 14px', borderRadius: 9, border: '1px solid #e5e7eb', fontSize: 14, outline: 'none', color: '#374151' }}
          >
            <option value="all">All</option>
            <option value="active">Active</option>
            <option value="trial">Trial</option>
            <option value="suspended">Suspended</option>
            <option value="starter">Starter</option>
            <option value="growth">Growth</option>
            <option value="pro">Pro</option>
          </select>
        </div>

        {filtered.length === 0 ? (
          <p style={{ color: '#9ca3af', textAlign: 'center', padding: '3rem 0', fontSize: 14 }}>No schools match your search.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {filtered.map(s => (
              <div
                key={s.id}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '12px 16px', background: '#f9fafb', borderRadius: 11,
                  border: '1px solid #f3f4f6', flexWrap: 'wrap', gap: 10,
                  transition: 'box-shadow 0.15s',
                }}
              >
                {/* Info */}
                <div style={{ flex: 1, minWidth: 180 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 700, color: DARK, fontSize: 14 }}>{s.school_name}</span>
                    <span style={{ fontSize: 11, fontWeight: 700, color: TIER_COLOR[s.tier] || '#333', background: TIER_BG[s.tier] || '#f3f4f6', borderRadius: 999, padding: '2px 9px' }}>
                      {s.tier}
                    </span>
                    <span style={{ fontSize: 11, fontWeight: 700, color: STATUS_COLOR[s.status] || '#9ca3af', background: STATUS_BG[s.status] || '#f3f4f6', borderRadius: 999, padding: '2px 9px' }}>
                      {s.status}
                    </span>
                  </div>
                  <div style={{ color: '#9ca3af', fontSize: 12, marginTop: 3 }}>
                    {s.email}
                    {s.domain ? ` · ${s.domain}` : ''}
                    {' · '}
                    {new Date(s.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </div>
                </div>

                {/* 7 Action Icons */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  {/* 1. Calendar — view billing */}
                  <IconBtn
                    label="View billing history"
                    color="#3b82f6"
                    icon={<CalendarDays style={{ width: 16, height: 16 }} />}
                    onClick={() => navigate(`/superadmin/schools/${s.id}`)}
                  />

                  {/* 2. Tag — change tier */}
                  <TierDropdown school={s} onDone={handleTierDone} />

                  {/* 3. Set special discount */}
                  <IconBtn
                    label="Set special discount"
                    color={GOLD}
                    icon={<BadgePercent style={{ width: 16, height: 16 }} />}
                    onClick={() => setToDiscount(s)}
                  />

                  {/* 4. Edit — school detail */}
                  <IconBtn
                    label="Edit school"
                    color="#374151"
                    icon={<SquarePen style={{ width: 16, height: 16 }} />}
                    onClick={() => navigate(`/superadmin/schools/${s.id}`)}
                  />

                  {/* 4. Key — login as school */}
                  <IconBtn
                    label="Login as school"
                    color="#374151"
                    icon={<KeyRound style={{ width: 16, height: 16 }} />}
                    onClick={() => handleImpersonate(s)}
                  />

                  {/* 5. Lock — suspend / unsuspend */}
                  <IconBtn
                    label={s.status === 'suspended' ? 'Unsuspend school' : 'Suspend school'}
                    color="#f97316"
                    disabled={busy[s.id]}
                    icon={s.status === 'suspended'
                      ? <LockOpen style={{ width: 16, height: 16 }} />
                      : <Lock style={{ width: 16, height: 16 }} />
                    }
                    onClick={() => s.status === 'suspended' ? handleActivate(s) : handleSuspend(s)}
                  />

                  {/* 6. Toggle — activate */}
                  <IconBtn
                    label={s.status === 'active' ? 'Active' : 'Activate school'}
                    color={s.status === 'active' ? '#14b8a6' : '#9ca3af'}
                    disabled={busy[s.id] || s.status === 'active'}
                    icon={s.status === 'active'
                      ? <ToggleRight style={{ width: 18, height: 18 }} />
                      : <ToggleLeft style={{ width: 18, height: 18 }} />
                    }
                    onClick={() => handleActivate(s)}
                  />

                  {/* 7. Trash — delete */}
                  <IconBtn
                    label="Delete school"
                    color="#ef4444"
                    icon={<Trash2 style={{ width: 16, height: 16 }} />}
                    onClick={() => setToDelete(s)}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
