import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Globe, Settings, LogOut, Edit, Image, FileText, Users,
  MessageSquare, ClipboardList, TrendingUp, ExternalLink,
  ChevronRight, UserCheck, Camera, Mail, AlertTriangle, CreditCard,
  CheckCircle, XCircle,
} from 'lucide-react';
import { schoolApi, getSchoolStats } from '../../api';
import { useTenant } from '../../contexts/TenantContext';

const T = '#0096c7';
const DARK = '#012a4a';
const GOLD = '#c8960c';

interface Me { username: string; email: string; is_staff: boolean; school: string | null; tier: string | null; schema: string | null }

interface SubInfo {
  plan: string; tier: string; price_ghs: string; status: string;
  months_subscribed: number; tier_discount_pct: number; special_discount_pct: number;
  paystack_fee_ghs: number; current_period_start: string | null;
  current_period_end: string | null; trial_ends_at: string | null;
  auto_renew: boolean; cancelled_at: string | null;
}

interface Stats {
  admissions: { total: number; pending: number };
  news: { total: number; published: number };
  gallery: { total: number };
  contacts: { total: number };
  subscribers: number;
  recent_admissions: Array<{ id: number; full_name: string; class_applying: string; status: string; created_at: string }>;
  recent_news: Array<{ id: number; title: string; slug: string; published: string; created_at: string }>;
}

const TIER_META: Record<string, { label: string; color: string; bg: string }> = {
  starter: { label: 'Starter', color: '#6b7280', bg: '#f3f4f6' },
  growth: { label: 'Growth', color: T, bg: '#e0f4fc' },
  pro: { label: 'Pro', color: '#7c3aed', bg: '#ede9fe' },
};

const STATUS_COLOR: Record<string, { text: string; bg: string }> = {
  pending: { text: '#92400e', bg: '#fef3c7' },
  accepted: { text: '#065f46', bg: '#d1fae5' },
  rejected: { text: '#991b1b', bg: '#fee2e2' },
  reviewing: { text: '#1e40af', bg: '#dbeafe' },
};

export default function SchoolDashboard() {
  const { schoolApiBase, schema } = useTenant();
  const navigate = useNavigate();
  const [me, setMe] = useState<Me | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'admissions' | 'content'>('overview');
  const [sub, setSub] = useState<SubInfo | null>(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [cancelDone, setCancelDone] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('school_access_token');
    if (!token) { navigate('/school-admin/login'); return; }
    const api = schoolApi(schoolApiBase);
    api.get('auth/me/').then(r => setMe(r.data)).catch(() => navigate('/school-admin/login'));
    getSchoolStats(schoolApiBase).then(r => setStats(r.data)).catch(() => {});
    api.get('billing/subscription/').then(r => setSub(r.data.subscription)).catch(() => {});
  }, [schoolApiBase, navigate]);

  const handleCancelSub = async () => {
    setCancelling(true);
    try {
      await schoolApi(schoolApiBase).post('billing/cancel/', {});
      setSub(prev => prev ? { ...prev, status: 'cancelled', auto_renew: false, cancelled_at: new Date().toISOString() } : prev);
      setCancelDone(true);
    } catch {
      alert('Unable to cancel subscription. Please try again.');
    } finally {
      setCancelling(false);
      setShowCancelModal(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('school_access_token');
    localStorage.removeItem('school_refresh_token');
    localStorage.removeItem('school_schema');
    sessionStorage.removeItem('school_admin_schema');
    navigate('/school-admin/login');
  };

  if (!me) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f3f4f6' }}>
      <div style={{ width: 36, height: 36, border: `3px solid ${T}`, borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
    </div>
  );

  const tier = me.tier || 'starter';
  const tierMeta = TIER_META[tier] || TIER_META.starter;

  const STAT_CARDS = [
    { icon: ClipboardList, label: 'Total Admissions', value: stats?.admissions.total ?? '—', sub: `${stats?.admissions.pending ?? 0} pending`, color: '#f59e0b', bg: '#fffbeb' },
    { icon: FileText, label: 'Published News', value: stats?.news.published ?? '—', sub: `${stats?.news.total ?? 0} total`, color: T, bg: '#e0f4fc' },
    { icon: Camera, label: 'Gallery Photos', value: stats?.gallery.total ?? '—', sub: 'uploaded images', color: '#10b981', bg: '#d1fae5' },
    { icon: MessageSquare, label: 'Contact Messages', value: stats?.contacts.total ?? '—', sub: 'from website visitors', color: '#8b5cf6', bg: '#ede9fe' },
    { icon: Mail, label: 'Newsletter Subs', value: stats?.subscribers ?? '—', sub: 'email subscribers', color: '#ec4899', bg: '#fce7f3' },
    { icon: UserCheck, label: 'Pending Admission', value: stats?.admissions.pending ?? '—', sub: 'awaiting review', color: '#ef4444', bg: '#fee2e2' },
  ];

  const cmsRoute = (section: string) => `/school-admin/content?section=${section}&school=${schema || ''}`;

  const MODULES = [
    { icon: FileText, label: 'News & Articles', desc: 'Publish news and announcements', href: cmsRoute('news'), color: '#f59e0b', internal: true },
    { icon: Image, label: 'Hero Slides', desc: 'Edit homepage banner slides', href: cmsRoute('hero'), color: '#6366f1', internal: true },
    { icon: Camera, label: 'Photo Gallery', desc: 'Upload and organise school photos', href: cmsRoute('gallery'), color: '#10b981', internal: true },
    { icon: Edit, label: 'Events', desc: 'Manage upcoming school events', href: cmsRoute('events'), color: '#8b5cf6', internal: true },
    { icon: Users, label: 'Admissions', desc: 'Review admission applications', href: cmsRoute('events'), color: '#ec4899', internal: true },
    { icon: MessageSquare, label: 'Contact Messages', desc: 'Messages from website visitors', href: cmsRoute('settings'), color: '#06b6d4', internal: true },
    { icon: Settings, label: 'School Settings', desc: 'Footer, contact details & social', href: cmsRoute('settings'), color: '#374151', internal: true },
  ];

  const TAB = (id: typeof activeTab, label: string) => (
    <button
      onClick={() => setActiveTab(id)}
      style={{
        padding: '8px 18px', borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 700,
        background: activeTab === id ? T : 'transparent',
        color: activeTab === id ? '#fff' : '#6b7280',
        transition: 'all 0.15s',
      }}
    >{label}</button>
  );

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f3f4f6', fontFamily: 'Inter, system-ui, sans-serif' }}>

      {/* Top Bar */}
      <header style={{ backgroundColor: DARK, padding: '0 2rem', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 30, boxShadow: '0 2px 12px rgba(0,0,0,0.2)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <img src="/logo.png" alt="" style={{ width: 34, height: 34, borderRadius: 8, objectFit: 'contain' }} />
          <div>
            <div style={{ color: '#fff', fontWeight: 800, fontSize: 15, lineHeight: 1.2 }}>{me.school || 'School Admin'}</div>
            <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: 11 }}>{me.email}</div>
          </div>
          <span style={{ fontSize: 11, fontWeight: 800, color: tierMeta.color, backgroundColor: tierMeta.bg, borderRadius: 999, padding: '3px 11px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            {tierMeta.label}
          </span>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <a
            href={`/?school=${me.schema || schema}`}
            target="_blank"
            rel="noreferrer"
            style={{ color: 'rgba(255,255,255,0.6)', fontSize: 13, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 5, padding: '6px 12px', borderRadius: 7, background: 'rgba(255,255,255,0.07)' }}
          >
            <Globe style={{ width: 14, height: 14 }} />School Site
          </a>
          <button onClick={logout} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.45)', cursor: 'pointer', fontSize: 13, display: 'flex', alignItems: 'center', gap: 5, padding: '6px 12px' }}>
            <LogOut style={{ width: 14, height: 14 }} />Logout
          </button>
        </div>
      </header>

      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '2rem 1.5rem' }}>

        {/* Page header */}
        <div style={{ marginBottom: '1.75rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: DARK }}>School Admin Panel</h1>
            <p style={{ color: '#6b7280', fontSize: 14, marginTop: 3 }}>Manage your school's website and content.</p>
          </div>
          <Link to={`/school-admin/content?school=${schema || ''}`} style={{ backgroundColor: T, color: '#fff', padding: '10px 20px', borderRadius: 9, fontWeight: 700, fontSize: 13, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 7 }}>
            <Edit style={{ width: 14, height: 14 }} />Content Manager
          </Link>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 4, marginBottom: '1.5rem', background: '#fff', borderRadius: 10, padding: 4, width: 'fit-content', boxShadow: '0 1px 3px rgba(0,0,0,0.07)' }}>
          {TAB('overview', 'Overview')}
          {TAB('admissions', 'Admissions')}
          {TAB('content', 'Content')}
        </div>

        {/* === OVERVIEW TAB === */}
        {activeTab === 'overview' && (
          <>
            {/* Stats Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14, marginBottom: '1.75rem' }}>
              {STAT_CARDS.map(({ icon: Icon, label, value, sub, color, bg }) => (
                <div key={label} style={{ background: '#fff', borderRadius: 12, padding: '1.2rem', boxShadow: '0 1px 3px rgba(0,0,0,0.07)', borderTop: `3px solid ${color}` }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                    <span style={{ fontSize: 12, color: '#6b7280', fontWeight: 600 }}>{label}</span>
                    <div style={{ width: 32, height: 32, borderRadius: 8, backgroundColor: bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Icon style={{ width: 16, height: 16, color }} />
                    </div>
                  </div>
                  <div style={{ fontSize: '1.8rem', fontWeight: 900, color: DARK, lineHeight: 1 }}>{value}</div>
                  <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 5 }}>{sub}</div>
                </div>
              ))}
            </div>

            {/* Recent Activity — two columns */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 18, marginBottom: '1.75rem' }}>

              {/* Recent Admissions */}
              <div style={{ background: '#fff', borderRadius: 14, padding: '1.4rem', boxShadow: '0 1px 3px rgba(0,0,0,0.07)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <h2 style={{ fontSize: '0.95rem', fontWeight: 700, color: DARK }}>Recent Admissions</h2>
                  <Link to={`/school-admin/content?section=settings&school=${schema || ''}`} style={{ color: T, fontSize: 12, fontWeight: 700, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 3 }}>
                    View all <ChevronRight style={{ width: 12, height: 12 }} />
                  </Link>
                </div>
                {!stats || stats.recent_admissions.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '2rem', color: '#9ca3af', fontSize: 13 }}>
                    <ClipboardList style={{ width: 28, height: 28, margin: '0 auto 8px', opacity: 0.4 }} />
                    No admissions yet
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {stats.recent_admissions.map(a => {
                      const sc = STATUS_COLOR[a.status] || { text: '#374151', bg: '#f3f4f6' };
                      return (
                        <div key={a.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', background: '#f9fafb', borderRadius: 8, border: '1px solid #f3f4f6' }}>
                          <div>
                            <div style={{ fontWeight: 700, color: DARK, fontSize: 13 }}>{a.full_name}</div>
                            <div style={{ color: '#9ca3af', fontSize: 11, marginTop: 1 }}>{a.class_applying} · {a.created_at}</div>
                          </div>
                          <span style={{ fontSize: 11, fontWeight: 700, color: sc.text, background: sc.bg, borderRadius: 999, padding: '3px 10px', textTransform: 'capitalize', whiteSpace: 'nowrap' }}>
                            {a.status}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Recent News */}
              <div style={{ background: '#fff', borderRadius: 14, padding: '1.4rem', boxShadow: '0 1px 3px rgba(0,0,0,0.07)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <h2 style={{ fontSize: '0.95rem', fontWeight: 700, color: DARK }}>Recent News</h2>
                  <Link to={`/school-admin/content?section=news&school=${schema || ''}`} style={{ color: T, fontSize: 12, fontWeight: 700, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 3 }}>
                    View all <ChevronRight style={{ width: 12, height: 12 }} />
                  </Link>
                </div>
                {!stats || stats.recent_news.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '2rem', color: '#9ca3af', fontSize: 13 }}>
                    <FileText style={{ width: 28, height: 28, margin: '0 auto 8px', opacity: 0.4 }} />
                    No news articles yet
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {stats.recent_news.map(n => (
                      <div key={n.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', background: '#f9fafb', borderRadius: 8, border: '1px solid #f3f4f6' }}>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontWeight: 700, color: DARK, fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{n.title}</div>
                          <div style={{ color: '#9ca3af', fontSize: 11, marginTop: 1 }}>{n.created_at}</div>
                        </div>
                        <span style={{ fontSize: 11, fontWeight: 700, marginLeft: 8, whiteSpace: 'nowrap', color: n.published ? '#065f46' : '#92400e', background: n.published ? '#d1fae5' : '#fef3c7', borderRadius: 999, padding: '3px 10px' }}>
                          {n.published ? 'Published' : 'Draft'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Subscription Status Card */}
            {sub && (
              <div style={{ background: '#fff', borderRadius: 14, padding: '1.25rem 1.5rem', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', border: `1px solid ${sub.status === 'cancelled' ? '#fca5a5' : sub.status === 'trial' ? `${GOLD}44` : `${T}30`}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <CreditCard style={{ width: 20, height: 20, color: T, flexShrink: 0 }} />
                    <div>
                      <div style={{ fontWeight: 700, color: DARK, fontSize: '0.9rem' }}>
                        {sub.plan} Plan
                        <span style={{
                          marginLeft: 8, fontSize: 11, fontWeight: 700, borderRadius: 999, padding: '2px 8px',
                          background: sub.status === 'active' ? '#d1fae5' : sub.status === 'trial' ? '#fef3c7' : sub.status === 'cancelled' ? '#fee2e2' : '#e0f4fc',
                          color: sub.status === 'active' ? '#065f46' : sub.status === 'trial' ? '#92400e' : sub.status === 'cancelled' ? '#991b1b' : T,
                        }}>
                          {sub.status.charAt(0).toUpperCase() + sub.status.slice(1)}
                        </span>
                      </div>
                      <div style={{ fontSize: 12, color: '#6b7280', marginTop: 3 }}>
                        {sub.status === 'trial' && sub.trial_ends_at && (
                          <>Trial ends {new Date(sub.trial_ends_at).toLocaleDateString('en-GH', { day: 'numeric', month: 'short', year: 'numeric' })}</>
                        )}
                        {sub.status === 'active' && sub.current_period_end && (
                          <>Active · renews {new Date(sub.current_period_end).toLocaleDateString('en-GH', { day: 'numeric', month: 'short', year: 'numeric' })}</>
                        )}
                        {sub.status === 'cancelled' && sub.cancelled_at && (
                          <>Cancelled {new Date(sub.cancelled_at).toLocaleDateString('en-GH', { day: 'numeric', month: 'short', year: 'numeric' })}</>
                        )}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    {sub.status !== 'cancelled' && !cancelDone && (
                      <button
                        onClick={() => setShowCancelModal(true)}
                        style={{ background: 'none', border: '1px solid #fca5a5', color: '#dc2626', borderRadius: 8, padding: '6px 14px', fontSize: 12, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5 }}
                      >
                        <XCircle style={{ width: 13, height: 13 }} /> Cancel Subscription
                      </button>
                    )}
                    {(sub.status === 'cancelled' || cancelDone) && (
                      <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: '#6b7280' }}>
                        <CheckCircle style={{ width: 13, height: 13, color: '#10b981' }} />Auto-renewal off
                      </span>
                    )}
                  </div>
                </div>
                {sub.auto_renew && sub.status !== 'cancelled' && (
                  <div style={{ marginTop: 10, fontSize: 11, color: '#6b7280', display: 'flex', gap: 5, alignItems: 'center' }}>
                    <CheckCircle style={{ width: 11, height: 11, color: '#10b981' }} />
                    Auto-renewal is on · GHS {sub.price_ghs}/mo
                    {sub.tier_discount_pct > 0 && <span style={{ color: GOLD }}>({sub.tier_discount_pct}% bulk discount applied)</span>}
                    {sub.special_discount_pct > 0 && <span style={{ color: GOLD }}>+ {sub.special_discount_pct}% special</span>}
                  </div>
                )}
              </div>
            )}

            {/* Upgrade Banner (starter/growth) */}
            {tier !== 'pro' && (
              <div style={{ background: `linear-gradient(135deg, ${DARK}, #013a63)`, borderRadius: 14, padding: '1.4rem 2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <TrendingUp style={{ width: 28, height: 28, color: GOLD, flexShrink: 0 }} />
                  <div>
                    <div style={{ color: '#fff', fontWeight: 700, fontSize: '0.95rem' }}>
                      {tier === 'starter' ? 'Upgrade to Growth or Pro' : 'Upgrade to Pro'}
                    </div>
                    <div style={{ color: 'rgba(255,255,255,0.55)', fontSize: 13, marginTop: 2 }}>
                      Unlock student records, attendance, fee collection, timetable and more.
                    </div>
                  </div>
                </div>
                <Link to="/pricing" style={{ backgroundColor: GOLD, color: '#fff', padding: '10px 22px', borderRadius: 9, fontWeight: 800, fontSize: 13, textDecoration: 'none', whiteSpace: 'nowrap' }}>
                  Upgrade Plan →
                </Link>
              </div>
            )}

            {/* Cancel Subscription Modal */}
            {showCancelModal && (
              <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
                <div style={{ background: '#fff', borderRadius: 16, padding: '2rem', maxWidth: 440, width: '100%', boxShadow: '0 20px 60px rgba(0,0,0,0.25)' }}>
                  <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
                    <AlertTriangle style={{ width: 28, height: 28, color: '#ef4444', flexShrink: 0, marginTop: 2 }} />
                    <div>
                      <h3 style={{ fontWeight: 800, color: DARK, fontSize: '1.05rem', marginBottom: 8 }}>Cancel Subscription?</h3>
                      <p style={{ color: '#4b5563', fontSize: 14, lineHeight: 1.5 }}>
                        Your subscription will be cancelled but you will continue to have access until <strong>{sub?.current_period_end ? new Date(sub.current_period_end).toLocaleDateString('en-GH', { day: 'numeric', month: 'long', year: 'numeric' }) : 'the end of your current period'}</strong>. Auto-renewal will be turned off.
                      </p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                    <button onClick={() => setShowCancelModal(false)} style={{ padding: '9px 20px', borderRadius: 8, border: '1px solid #d1d5db', background: '#fff', color: '#374151', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>
                      Keep Subscription
                    </button>
                    <button
                      onClick={handleCancelSub}
                      disabled={cancelling}
                      style={{ padding: '9px 20px', borderRadius: 8, border: 'none', background: '#ef4444', color: '#fff', fontWeight: 700, fontSize: 13, cursor: cancelling ? 'not-allowed' : 'pointer', opacity: cancelling ? 0.7 : 1, display: 'flex', alignItems: 'center', gap: 6 }}
                    >
                      {cancelling ? 'Cancelling…' : 'Yes, Cancel Subscription'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* === ADMISSIONS TAB === */}
        {activeTab === 'admissions' && (
          <div style={{ background: '#fff', borderRadius: 14, padding: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.07)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: 10 }}>
              <h2 style={{ fontSize: '1rem', fontWeight: 700, color: DARK }}>Admission Applications</h2>
              <Link to={`/school-admin/content?section=settings&school=${schema || ''}`} style={{ backgroundColor: T, color: '#fff', padding: '8px 18px', borderRadius: 8, fontWeight: 700, fontSize: 13, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 6 }}>
                <ExternalLink style={{ width: 13, height: 13 }} />Open Content Manager
              </Link>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12, marginBottom: '1.5rem' }}>
              {[
                { label: 'Total', value: stats?.admissions.total ?? 0, color: DARK },
                { label: 'Pending', value: stats?.admissions.pending ?? 0, color: '#f59e0b' },
                { label: 'Reviewed', value: (stats?.admissions.total ?? 0) - (stats?.admissions.pending ?? 0), color: T },
              ].map(s => (
                <div key={s.label} style={{ background: '#f9fafb', borderRadius: 10, padding: '1rem', textAlign: 'center' }}>
                  <div style={{ fontSize: '1.8rem', fontWeight: 900, color: s.color }}>{s.value}</div>
                  <div style={{ fontSize: 12, color: '#6b7280', fontWeight: 600, marginTop: 3 }}>{s.label}</div>
                </div>
              ))}
            </div>

            {!stats || stats.recent_admissions.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem', color: '#9ca3af', fontSize: 14 }}>
                <ClipboardList style={{ width: 36, height: 36, margin: '0 auto 10px', opacity: 0.3 }} />
                No admission applications yet. Share your school's admission form!
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {stats.recent_admissions.map(a => {
                  const sc = STATUS_COLOR[a.status] || { text: '#374151', bg: '#f3f4f6' };
                  return (
                    <div key={a.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', background: '#f9fafb', borderRadius: 10, border: '1px solid #f3f4f6', flexWrap: 'wrap', gap: 8 }}>
                      <div>
                        <div style={{ fontWeight: 700, color: DARK }}>{a.full_name}</div>
                        <div style={{ color: '#9ca3af', fontSize: 12, marginTop: 2 }}>Applying for {a.class_applying} · {a.created_at}</div>
                      </div>
                      <span style={{ fontSize: 12, fontWeight: 700, color: sc.text, background: sc.bg, borderRadius: 999, padding: '4px 12px', textTransform: 'capitalize' }}>
                        {a.status}
                      </span>
                    </div>
                  );
                })}
                <div style={{ textAlign: 'center', marginTop: 6 }}>
                  <Link to={`/school-admin/content?section=settings&school=${schema || ''}`} style={{ color: T, fontSize: 13, fontWeight: 700, textDecoration: 'none' }}>
                    View all in Content Manager →
                  </Link>
                </div>
              </div>
            )}
          </div>
        )}

        {/* === CONTENT TAB === */}
        {activeTab === 'content' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 14 }}>
            {MODULES.map(({ icon: Icon, label, desc, href, color }) => (
              <Link key={label} to={href} style={{ background: '#fff', borderRadius: 14, padding: '1.4rem', boxShadow: '0 1px 3px rgba(0,0,0,0.07)', display: 'flex', gap: 14, alignItems: 'flex-start', textDecoration: 'none', border: '1px solid #f3f4f6', transition: 'box-shadow 0.15s' }}>
                <div style={{ width: 42, height: 42, borderRadius: 10, backgroundColor: `${color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Icon style={{ width: 20, height: 20, color }} />
                </div>
                <div>
                  <div style={{ fontWeight: 700, color: DARK, fontSize: 14, marginBottom: 3 }}>{label}</div>
                  <div style={{ color: '#9ca3af', fontSize: 12, lineHeight: 1.5 }}>{desc}</div>
                </div>
              </Link>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
